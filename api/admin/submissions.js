import { ensureSchema, getSql } from '../_lib/db.js';
import { getSessionUser } from '../_lib/auth.js';
import { readBody, sendJson } from '../_lib/http.js';

const allowedStatuses = new Set(['Pending review', 'Changes requested', 'Approved', 'Rejected']);

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'submitted-tool';
}

function splitLines(text) {
  return String(text || '')
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default async function handler(req, res) {
  if (req.method !== 'PATCH') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const body = await readBody(req);
    const id = Number(body.id);
    const status = String(body.status || '');
    if (!id || !allowedStatuses.has(status)) {
      return sendJson(res, 400, { error: 'Valid submission id and status are required.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    const updated = await sql`
      UPDATE submissions
      SET status = ${status}
      WHERE id = ${id}
      RETURNING *
    `;
    if (updated.length === 0) {
      return sendJson(res, 404, { error: 'Submission not found.' });
    }

    const sub = updated[0];
    const toolId = slugify(sub.tool_name);
    let toolOverride = null;
    let toolFlag = null;

    if (status === 'Approved') {
      const payloadObj = sub.tasks && !Array.isArray(sub.tasks) && typeof sub.tasks === 'object' ? sub.tasks : {};
      const useCasesList = Array.isArray(sub.tasks)
        ? sub.tasks
        : splitLines(payloadObj.commonUseCases);
      const featuresList = splitLines(sub.key_features);
      const prosList = splitLines(payloadObj.pros);
      const consList = splitLines(payloadObj.cons);
      const seo = payloadObj.seo && typeof payloadObj.seo === 'object' ? payloadObj.seo : {};
      const socialLinks = payloadObj.socialLinks && typeof payloadObj.socialLinks === 'object' ? payloadObj.socialLinks : {};
      const featureFlags = payloadObj.featureFlags && typeof payloadObj.featureFlags === 'object' ? payloadObj.featureFlags : {};

      const fullDescription = payloadObj.toolDescription || sub.short_desc || '';
      const metaTitle = seo.metaTitle || `${sub.tool_name} - Features, Pricing & Alternatives`;
      const metaDescription = seo.metaDescription || sub.short_desc || '';
      const extraJson = JSON.stringify({
        slug: toolId,
        websiteUrl: sub.website_url || '',
        logo: sub.logo_url || '',
        screenshot: sub.screenshot_url || '',
        videoUrl: sub.video_url || '',
        categorySlug: sub.primary_category || 'productivity-search',
        category: sub.primary_category || 'Productivity & Search',
        relatedCategory: payloadObj.relatedCategory || '',
        industry: payloadObj.industry || '',
        pricing: sub.pricing_model || 'Freemium',
        startingPrice: sub.starting_price || (sub.pricing_model === 'Free' ? 'Free' : 'Freemium'),
        features: featuresList,
        tasks: useCasesList,
        pros: prosList,
        cons: consList,
        bestFor: sub.best_for || '',
        notIdealFor: sub.not_ideal_for || '',
        faqs: Array.isArray(payloadObj.faqs) ? payloadObj.faqs : [],
        socialLinks,
        featureFlags,
        metaKeywords: seo.metaKeywords || ''
      });

      const overrideRows = await sql`
        INSERT INTO tool_overrides (
          tool_id, name, tagline, short_description, full_description, meta_title, meta_description, extra_json, updated_at
        )
        VALUES (
          ${toolId}, ${sub.tool_name}, ${sub.tagline || sub.short_desc || ''}, ${sub.short_desc || ''},
          ${fullDescription}, ${metaTitle}, ${metaDescription}, ${extraJson}::jsonb, NOW()
        )
        ON CONFLICT (tool_id) DO UPDATE SET
          name = EXCLUDED.name,
          tagline = EXCLUDED.tagline,
          short_description = EXCLUDED.short_description,
          full_description = EXCLUDED.full_description,
          meta_title = EXCLUDED.meta_title,
          meta_description = EXCLUDED.meta_description,
          extra_json = EXCLUDED.extra_json,
          updated_at = NOW()
        RETURNING tool_id, name, tagline, short_description, full_description, meta_title, meta_description, extra_json, updated_at
      `;
      toolOverride = overrideRows[0] || null;

      const flagRows = await sql`
        INSERT INTO tool_flags (tool_id, published, verified, sponsored, featured, updated_at)
        VALUES (${toolId}, TRUE, FALSE, FALSE, FALSE, NOW())
        ON CONFLICT (tool_id) DO UPDATE SET
          published = TRUE,
          updated_at = NOW()
        RETURNING tool_id, published, verified, sponsored, featured
      `;
      toolFlag = flagRows[0] || null;
    } else {
      const flagRows = await sql`
        UPDATE tool_flags
        SET published = FALSE, updated_at = NOW()
        WHERE tool_id = ${toolId}
        RETURNING tool_id, published, verified, sponsored, featured
      `;
      if (flagRows.length > 0) {
        toolFlag = flagRows[0];
      }
    }

    return sendJson(res, 200, { submission: sub, toolOverride, toolFlag });
  } catch (error) {
    return sendJson(res, 500, { error: error.message || 'Failed to update submission.' });
  }
}
