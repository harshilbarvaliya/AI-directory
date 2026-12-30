import { ensureSchema, getSql } from './_lib/db.js';
import { getSessionUser } from './_lib/auth.js';
import { readBody, sendJson } from './_lib/http.js';
import { capturePayPalOrder, createPayPalOrder, getPayPalConfig, resolvePlanPricing } from './_lib/paypal.js';

export default async function handler(req, res) {
  try {
    if (req.method === 'GET' && String(req.query?.paypal_config || '') === '1') {
      const cfg = getPayPalConfig();
      return sendJson(res, 200, {
        configured: cfg.configured,
        clientId: cfg.configured ? cfg.clientId : '',
        env: cfg.env
      });
    }

    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === 'GET') {
      const user = await getSessionUser(req);
      if (!user) {
        return sendJson(res, 401, { error: 'Login required.' });
      }
      if (String(req.query?.mine || '') === '1') {
        const rows = await sql`
          SELECT id, tool_name, website_url, logo_url, primary_category, pricing_model, starting_price,
                 short_desc, selected_plan, status, created_at
          FROM submissions
          WHERE LOWER(founder_email) = LOWER(${user.email})
          ORDER BY created_at DESC
          LIMIT 100
        `;
        return sendJson(res, 200, { submissions: rows });
      }
      if (user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Admin access required.' });
      }
      const rows = await sql`
        SELECT id, tool_name, website_url, primary_category, pricing_model, starting_price,
               founder_name, founder_email, selected_plan, status, created_at
        FROM submissions
        ORDER BY created_at DESC
        LIMIT 100
      `;
      return sendJson(res, 200, { submissions: rows });
    }

    if (req.method === 'POST') {
      const user = await getSessionUser(req);
      if (!user) {
        return sendJson(res, 401, { error: 'Please log in to submit a tool.' });
      }
      const body = await readBody(req);
      const action = String(body.action || '').trim();

      if (action === 'paypal_create') {
        const planId = String(body.planId || '').trim();
        const plan = await resolvePlanPricing(sql, planId);
        if (!plan) {
          return sendJson(res, 400, { error: 'Invalid or non-payable plan selected.' });
        }
        const order = await createPayPalOrder({
          planId: plan.planId,
          planName: plan.name,
          amount: plan.amount,
          currency: plan.currency,
          userEmail: user.email
        });
        await sql`
          INSERT INTO payment_logs (
            order_id, user_id, user_name, user_email, plan_id, plan_name,
            plan_price, amount, currency, status, provider
          )
          VALUES (
            ${order.id},
            ${user.id || null},
            ${user.name || ''},
            ${user.email || ''},
            ${plan.planId},
            ${plan.name},
            ${Number(plan.amount) || 0},
            ${Number(plan.amount) || 0},
            ${plan.currency || 'USD'},
            'Pending',
            'paypal'
          )
          ON CONFLICT (order_id) DO NOTHING
        `;
        return sendJson(res, 200, {
          orderId: order.id,
          amount: plan.amount,
          currency: plan.currency,
          planName: plan.name
        });
      }

      if (action === 'paypal_capture') {
        const orderId = String(body.orderId || '').trim();
        try {
          const receipt = await capturePayPalOrder(orderId);
          await sql`
            UPDATE payment_logs
            SET
              status = 'Success',
              amount = ${Number(receipt.amount) || 0},
              currency = ${receipt.currency || 'USD'},
              updated_at = NOW()
            WHERE order_id = ${orderId}
          `;
          return sendJson(res, 200, { payment: receipt });
        } catch (err) {
          await sql`
            UPDATE payment_logs
            SET
              status = 'Failed',
              error_message = ${String(err.message || 'Capture failed').slice(0, 400)},
              updated_at = NOW()
            WHERE order_id = ${orderId} AND status = 'Pending'
          `;
          throw err;
        }
      }

      if (action === 'paypal_status') {
        const orderId = String(body.orderId || '').trim();
        const rawStatus = String(body.status || '').trim();
        const nextStatus = rawStatus === 'Cancelled' ? 'Cancelled' : 'Failed';
        const errorMsg = String(body.errorMessage || '').trim().slice(0, 400);
        if (orderId) {
          await sql`
            UPDATE payment_logs
            SET
              status = ${nextStatus},
              error_message = ${errorMsg},
              updated_at = NOW()
            WHERE order_id = ${orderId}
              AND user_id = ${user.id || 0}
              AND status = 'Pending'
          `;
        }
        return sendJson(res, 200, { ok: true });
      }

      const toolName = String(body.toolName || '').trim();
      const websiteUrl = String(body.websiteUrl || '').trim();
      const logoUrl = String(body.logoUrl || '').trim();
      const primaryCategory = String(body.primaryCategory || '').trim();
      const shortDesc = String(body.shortDesc || '').trim();
      const toolDescription = String(body.toolDescription || '').trim();
      const tagline = String(body.tagline || shortDesc).trim().slice(0, 180);
      const keyFeatures = String(body.keyFeatures || '').trim();
      const bestFor = String(body.bestFor || '').trim();
      const notIdealFor = String(body.notIdealFor || '').trim();
      const pricingModel = String(body.pricingModel || 'Freemium').trim();
      const startingPrice = String(body.startingPrice || '').trim();
      const freeTrial = Boolean(body.freeTrial || pricingModel === 'Free Trial');
      const screenshotUrl = String(body.screenshotUrl || '').trim();
      const videoUrl = String(body.videoUrl || body.youtubeUrl || '').trim();
      const founderName = String(body.founderName || '').trim();
      const founderEmail = String(body.founderEmail || '').trim().toLowerCase();
      const rawPlan = String(body.selectedPlan || 'fast-track').trim();
      const selectedPlan = rawPlan === 'free-listing' ? 'fast-track' : rawPlan;

      if (!toolName || !websiteUrl || !logoUrl || !primaryCategory || !shortDesc || !toolDescription || !pricingModel || !founderName || !founderEmail) {
        return sendJson(res, 400, { error: 'Missing required submission fields.' });
      }

      const payment = body.payment && typeof body.payment === 'object' ? body.payment : null;
      const isPaidCompleted = Boolean(payment && payment.status === 'COMPLETED' && payment.orderId);
      const initialStatus = isPaidCompleted ? 'Paid - Pending review' : 'Pending review';
      if (isPaidCompleted) {
        await sql`
          UPDATE payment_logs
          SET tool_name = ${toolName}, updated_at = NOW()
          WHERE order_id = ${String(payment.orderId)}
        `;
      }

      const submissionPayload = {
        relatedCategory: String(body.relatedCategory || '').trim(),
        industry: String(body.industry || '').trim(),
        toolDescription,
        pros: String(body.pros || '').trim(),
        cons: String(body.cons || '').trim(),
        commonUseCases: String(body.commonUseCases || '').trim(),
        faqs: Array.isArray(body.faqs) ? body.faqs : [],
        socialLinks: {
          youtube: String(body.youtubeUrl || '').trim(),
          instagram: String(body.instagramUrl || '').trim(),
          facebook: String(body.facebookUrl || '').trim(),
          twitter: String(body.twitterUrl || '').trim(),
          linkedin: String(body.linkedinUrl || '').trim()
        },
        seo: {
          metaTitle: String(body.metaTitle || '').trim(),
          metaDescription: String(body.metaDescription || '').trim(),
          metaKeywords: String(body.metaKeywords || '').trim()
        },
        featureFlags: body.featureFlags && typeof body.featureFlags === 'object' ? body.featureFlags : {},
        payment: isPaidCompleted ? payment : null
      };

      const inserted = await sql`
        INSERT INTO submissions (
          tool_name, website_url, tagline, logo_url, primary_category, tasks,
          short_desc, key_features, best_for, not_ideal_for, pricing_model,
          starting_price, free_trial, screenshot_url, video_url,
          founder_name, founder_email, selected_plan, status
        )
        VALUES (
          ${toolName}, ${websiteUrl}, ${tagline}, ${logoUrl}, ${primaryCategory}, ${JSON.stringify(submissionPayload)}::jsonb,
          ${shortDesc}, ${keyFeatures}, ${bestFor}, ${notIdealFor}, ${pricingModel},
          ${startingPrice}, ${freeTrial}, ${screenshotUrl}, ${videoUrl},
          ${founderName}, ${founderEmail}, ${selectedPlan}, ${initialStatus}
        )
        RETURNING id, tool_name, status, created_at
      `;
      return sendJson(res, 201, { submission: inserted[0] });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Submission request failed.' });
  }
}
