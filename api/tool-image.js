import { getSql } from './_lib/db.js';
import { sendJson } from './_lib/http.js';

const DATA_URL_RE = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const { id, field = 'logo', type = 'tool' } = req.query || {};
  if (!id || typeof id !== 'string') {
    return sendJson(res, 400, { error: 'Missing id' });
  }

  try {
    const sql = getSql();
    let rawValue = '';

    if (type === 'tool') {
      const safeField = field === 'screenshot' ? 'screenshot' : 'logo';
      const rows = await sql`SELECT extra_json FROM tool_overrides WHERE tool_id = ${id} LIMIT 1`;
      rawValue = rows?.[0]?.extra_json?.[safeField] || '';
    } else if (type === 'blog') {
      const safeField = field === 'image' ? 'image' : 'coverImage';
      const rows = await sql`SELECT extra_json FROM blog_posts WHERE blog_id = ${id} LIMIT 1`;
      rawValue = rows?.[0]?.extra_json?.[safeField] || '';
    } else if (type === 'author') {
      const rows = await sql`SELECT avatar FROM authors WHERE author_id = ${id} LIMIT 1`;
      rawValue = rows?.[0]?.avatar || '';
    } else {
      return sendJson(res, 400, { error: 'Unsupported media type' });
    }

    if (!rawValue || typeof rawValue !== 'string') {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }

    if (!rawValue.startsWith('data:image/')) {
      res.statusCode = 302;
      res.setHeader('Location', rawValue);
      res.end();
      return;
    }

    const match = DATA_URL_RE.exec(rawValue);
    if (!match) {
      res.statusCode = 404;
      res.end('Invalid image data');
      return;
    }

    const [, mimeType, base64Data] = match;
    const buffer = Buffer.from(base64Data, 'base64');

    res.statusCode = 200;
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Length', buffer.length);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800');
    res.end(buffer);
  } catch {
    res.statusCode = 500;
    res.end('Error loading image');
  }
}
