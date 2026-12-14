import { createHash } from 'node:crypto';
import { readJsonBody, requireAdmin, sendJson } from '../_auth.mjs';

function signParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return createHash('sha1').update(`${sorted}${apiSecret}`).digest('hex');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  try {
    await requireAdmin(req);
  } catch (err) {
    return sendJson(res, err?.statusCode || 401, { error: err?.message || 'Unauthorized' });
  }

  const cloudName = process.env.PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return sendJson(res, 500, {
      error:
        'Cloudinary server credentials are incomplete. Set PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env / Vercel.',
    });
  }

  try {
    const body = await readJsonBody(req);
    const publicId = typeof body.publicId === 'string' ? body.publicId.trim() : '';
    const resourceType =
      body.resourceType === 'video' || body.resourceType === 'raw' ? body.resourceType : 'image';

    if (!publicId) {
      return sendJson(res, 400, { error: 'publicId is required' });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = signParams({ invalidate: 'true', public_id: publicId, timestamp }, apiSecret);

    const form = new URLSearchParams({
      public_id: publicId,
      invalidate: 'true',
      timestamp: String(timestamp),
      api_key: apiKey,
      signature,
    });

    const destroyRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
    });

    const data = await destroyRes.json();
    if (!destroyRes.ok) {
      return sendJson(res, destroyRes.status, { error: data?.error?.message || 'Cloudinary delete failed' });
    }

    return sendJson(res, 200, { ok: true, result: data.result });
  } catch (err) {
    return sendJson(res, 500, { error: err?.message || 'Failed to delete Cloudinary asset' });
  }
}
