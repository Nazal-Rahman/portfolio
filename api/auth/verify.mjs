import { requireAdmin, sendJson } from '../_auth.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    const payload = await requireAdmin(req);
    return sendJson(res, 200, {
      ok: true,
      email: payload.email || '',
      adminClaim: payload.admin === true,
    });
  } catch (err) {
    return sendJson(res, err?.statusCode || 401, {
      ok: false,
      error: err?.message || 'Unauthorized',
    });
  }
}
