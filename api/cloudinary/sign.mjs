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
    const folder = typeof body.folder === 'string' && body.folder.trim() ? body.folder.trim() : 'portfolio';
    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = { folder, timestamp };
    const signature = signParams(paramsToSign, apiSecret);

    return sendJson(res, 200, {
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
    });
  } catch (err) {
    return sendJson(res, 400, { error: err?.message || 'Invalid request body' });
  }
}
