import { getSessionUser } from '../_lib/auth.js';
import { sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  const user = await getSessionUser(req);
  return sendJson(res, 200, { user: user || null });
}
