import { ensureSchema, getSql } from './_lib/db.js';
import { getSessionUser } from './_lib/auth.js';
import { readBody, sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  try {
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
        featureFlags: body.featureFlags && typeof body.featureFlags === 'object' ? body.featureFlags : {}
      };

      const inserted = await sql`
        INSERT INTO submissions (
          tool_name, website_url, tagline, logo_url, primary_category, tasks,
          short_desc, key_features, best_for, not_ideal_for, pricing_model,
          starting_price, free_trial, screenshot_url, video_url,
          founder_name, founder_email, selected_plan
        )
        VALUES (
          ${toolName}, ${websiteUrl}, ${tagline}, ${logoUrl}, ${primaryCategory}, ${JSON.stringify(submissionPayload)}::jsonb,
          ${shortDesc}, ${keyFeatures}, ${bestFor}, ${notIdealFor}, ${pricingModel},
          ${startingPrice}, ${freeTrial}, ${screenshotUrl}, ${videoUrl},
          ${founderName}, ${founderEmail}, ${selectedPlan}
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
