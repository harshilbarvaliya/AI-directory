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
  if (req.method !== 'PATCH' && req.method !== 'DELETE') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const user = await getSessionUser(req);
    if (!user || user.role !== 'admin') {
      return sendJson(res, 403, { error: 'Admin access required.' });
    }

    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === 'DELETE') {
      const body = await readBody(req);
      const id = Number(body.id || req.query?.id);
      if (!id) {
        return sendJson(res, 400, { error: 'Valid submission id is required.' });
      }
      const deleted = await sql`DELETE FROM submissions WHERE id = ${id} RETURNING id, tool_name`;
      if (deleted.length === 0) {
        return sendJson(res, 404, { error: 'Submission not found.' });
      }
      const deletedToolId = slugify(deleted[0].tool_name);
      await Promise.all([
        sql`DELETE FROM tool_overrides WHERE tool_id = ${deletedToolId}`,
        sql`DELETE FROM tool_flags WHERE tool_id = ${deletedToolId}`
      ]);
      return sendJson(res, 200, { deletedId: id, deletedToolId });
    }

    const body = await readBody(req);
    const id = Number(body.id);
    const status = String(body.status || '');
    if (!id || !allowedStatuses.has(status)) {
      return sendJson(res, 400, { error: 'Valid submission id and status are required.' });
    }

    const existingRows = await sql`SELECT * FROM submissions WHERE id = ${id}`;
    if (existingRows.length === 0) {
      return sendJson(res, 404, { error: 'Submission not found.' });
    }
    const cur = existingRows[0];
    const curPayload = cur.tasks && !Array.isArray(cur.tasks) && typeof cur.tasks === 'object' ? cur.tasks : {};
    const hasDetailsUpdate = Boolean(body.details && typeof body.details === 'object');
    const d = hasDetailsUpdate ? body.details : {};
    const dx = d.extra && typeof d.extra === 'object' ? d.extra : null;

    const nextToolName = hasDetailsUpdate ? String(d.name ?? d.toolName ?? cur.tool_name).trim() : cur.tool_name;
    const nextWebsiteUrl = hasDetailsUpdate ? String(dx?.websiteUrl ?? d.websiteUrl ?? cur.website_url).trim() : cur.website_url;
    const nextLogoUrl = hasDetailsUpdate ? String(dx?.logo ?? d.logoUrl ?? cur.logo_url).trim() : cur.logo_url;
    const nextScreenshotUrl = hasDetailsUpdate ? String(dx?.screenshot ?? d.screenshotUrl ?? cur.screenshot_url).trim() : cur.screenshot_url;
    const nextPrimaryCategory = hasDetailsUpdate ? String(dx?.categorySlug ?? d.primaryCategory ?? cur.primary_category).trim() : cur.primary_category;
    const nextShortDesc = hasDetailsUpdate ? String(d.shortDescription ?? d.shortDesc ?? cur.short_desc).trim() : cur.short_desc;
    const nextTagline = hasDetailsUpdate ? String(d.tagline ?? nextShortDesc ?? cur.tagline).trim().slice(0, 180) : cur.tagline;
    const nextKeyFeatures = hasDetailsUpdate
      ? (Array.isArray(dx?.features) ? dx.features.join('\n') : String(d.keyFeatures ?? cur.key_features).trim())
      : cur.key_features;
    const nextBestFor = hasDetailsUpdate ? String(dx?.bestFor ?? d.bestFor ?? cur.best_for).trim() : cur.best_for;
    const nextNotIdealFor = hasDetailsUpdate ? String(dx?.notIdealFor ?? d.notIdealFor ?? cur.not_ideal_for).trim() : cur.not_ideal_for;
    const nextPricingModel = hasDetailsUpdate ? String(dx?.pricing ?? d.pricingModel ?? cur.pricing_model).trim() : cur.pricing_model;
    const nextStartingPrice = hasDetailsUpdate ? String(dx?.startingPrice ?? d.startingPrice ?? cur.starting_price).trim() : cur.starting_price;
    const nextFreeTrial = nextPricingModel === 'Free Trial' ? true : cur.free_trial;
    const nextFounderName = hasDetailsUpdate ? String(d.founderName ?? cur.founder_name).trim() : cur.founder_name;
    const nextFounderEmail = hasDetailsUpdate ? String(d.founderEmail ?? cur.founder_email).trim().toLowerCase() : cur.founder_email;
    const nextVideoUrl = hasDetailsUpdate ? String(dx?.socialLinks?.youtube ?? d.youtubeUrl ?? d.videoUrl ?? cur.video_url).trim() : cur.video_url;

    const nextTasksPayload = hasDetailsUpdate
      ? {
          ...curPayload,
          ...(dx || {}),
          relatedCategory: String(dx?.relatedCategory ?? d.relatedCategory ?? curPayload.relatedCategory ?? '').trim(),
          industry: String(dx?.industrySlug ?? d.industry ?? curPayload.industry ?? '').trim(),
          toolDescription: String(d.fullDescription ?? d.toolDescription ?? curPayload.toolDescription ?? nextShortDesc).trim(),
          pros: Array.isArray(dx?.pros) ? dx.pros.join('\n') : String(d.pros ?? curPayload.pros ?? '').trim(),
          cons: Array.isArray(dx?.cons) ? dx.cons.join('\n') : String(d.cons ?? curPayload.cons ?? '').trim(),
          commonUseCases: Array.isArray(dx?.tasks)
            ? dx.tasks.join('\n')
            : String(d.commonUseCases ?? (Array.isArray(cur.tasks) ? cur.tasks.join('\n') : curPayload.commonUseCases ?? '')).trim(),
          faqs: Array.isArray(dx?.faqs) ? dx.faqs : (Array.isArray(d.faqs) ? d.faqs : (Array.isArray(curPayload.faqs) ? curPayload.faqs : [])),
          socialLinks: dx?.socialLinks || (d.socialLinks && typeof d.socialLinks === 'object' ? d.socialLinks : (curPayload.socialLinks || {})),
          seo: dx
            ? { metaTitle: d.metaTitle || '', metaDescription: d.metaDescription || '', metaKeywords: dx.metaKeywords || '' }
            : (d.seo && typeof d.seo === 'object' ? d.seo : (curPayload.seo || {})),
          featureFlags: d.featureFlags && typeof d.featureFlags === 'object' ? d.featureFlags : (curPayload.featureFlags || {}),
          editorFlags: d.flags || curPayload.editorFlags || null
        }
      : cur.tasks;

    const updated = await sql`
      UPDATE submissions
      SET status = ${status},
          tool_name = ${nextToolName},
          website_url = ${nextWebsiteUrl},
          tagline = ${nextTagline},
          logo_url = ${nextLogoUrl},
          screenshot_url = ${nextScreenshotUrl},
          video_url = ${nextVideoUrl},
          primary_category = ${nextPrimaryCategory},
          tasks = ${JSON.stringify(nextTasksPayload)}::jsonb,
          short_desc = ${nextShortDesc},
          key_features = ${nextKeyFeatures},
          best_for = ${nextBestFor},
          not_ideal_for = ${nextNotIdealFor},
          pricing_model = ${nextPricingModel},
          starting_price = ${nextStartingPrice},
          free_trial = ${nextFreeTrial},
          founder_name = ${nextFounderName},
          founder_email = ${nextFounderEmail}
      WHERE id = ${id}
      RETURNING *
    `;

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
        ...payloadObj,
        slug: payloadObj.slug || toolId,
        websiteUrl: sub.website_url || '',
        logo: sub.logo_url || '',
        screenshot: sub.screenshot_url || '',
        videoUrl: sub.video_url || '',
        categorySlug: sub.primary_category || 'productivity-search',
        category: payloadObj.category || sub.primary_category || 'Productivity & Search',
        relatedCategory: payloadObj.relatedCategory || '',
        industry: payloadObj.industry || payloadObj.industrySlug || '',
        industrySlug: payloadObj.industrySlug || payloadObj.industry || '',
        pricing: sub.pricing_model || 'Freemium',
        startingPrice: sub.starting_price || (sub.pricing_model === 'Free' ? 'Free' : 'Freemium'),
        features: featuresList,
        keyFeatures: Array.isArray(payloadObj.keyFeatures) ? payloadObj.keyFeatures : undefined,
        tasks: useCasesList,
        pros: prosList,
        cons: consList,
        bestFor: sub.best_for || '',
        notIdealFor: sub.not_ideal_for || '',
        faqs: Array.isArray(payloadObj.faqs) ? payloadObj.faqs : [],
        socialLinks,
        featureFlags,
        metaKeywords: seo.metaKeywords || '',
        addedBy: sub.founder_name || 'User',
        submittedByEmail: sub.founder_email || '',
        paymentSource: sub.selected_plan || 'Submission',
        createdAt: sub.created_at ? new Date(sub.created_at).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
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

      const edFlags = payloadObj.editorFlags || {};
      const flagRows = await sql`
        INSERT INTO tool_flags (tool_id, published, verified, sponsored, featured, updated_at)
        VALUES (
          ${toolId},
          TRUE,
          ${Boolean(edFlags.verified)},
          ${Boolean(edFlags.sponsored)},
          ${Boolean(edFlags.featured)},
          NOW()
        )
        ON CONFLICT (tool_id) DO UPDATE SET
          published = TRUE,
          verified = EXCLUDED.verified,
          sponsored = EXCLUDED.sponsored,
          featured = EXCLUDED.featured,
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
