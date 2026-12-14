/**
 * CLI script to grant or revoke the Firebase `admin: true` custom claim
 * for the portfolio administrator account.
 *
 * Usage:
 *   1. Download a Firebase Service Account JSON key from:
 *      Firebase Console -> Project Settings -> Service accounts -> Generate new private key
 *   2. Save it as `service-account.json` (gitignored) or pass its path via
 *      GOOGLE_APPLICATION_CREDENTIALS=/path/to/service-account.json
 *   3. Run:
 *      node scripts/set-admin.mjs your-admin@example.com
 *   4. To revoke admin access:
 *      node scripts/set-admin.mjs your-admin@example.com --revoke
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const args = process.argv.slice(2);
const email = args.find((a) => !a.startsWith('--'));
const revoke = args.includes('--revoke');

if (!email) {
  console.error('Usage: node scripts/set-admin.mjs <admin-email> [--revoke]');
  process.exit(1);
}

const credPath = resolve(process.env.GOOGLE_APPLICATION_CREDENTIALS || 'service-account.json');
if (!existsSync(credPath)) {
  console.error(`Service account JSON not found at: ${credPath}`);
  console.error('Download it from Firebase Console -> Project Settings -> Service accounts -> Generate new private key');
  console.error('Save it as service-account.json in the project root, or set GOOGLE_APPLICATION_CREDENTIALS.');
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(credPath, 'utf8'));

initializeApp({
  credential: cert(serviceAccount),
});

const auth = getAuth();

try {
  const user = await auth.getUserByEmail(email);
  const nextClaims = { ...(user.customClaims || {}), admin: !revoke };
  if (revoke) delete nextClaims.admin;
  await auth.setCustomUserClaims(user.uid, nextClaims);
  if (!revoke && !user.emailVerified) {
    await auth.updateUser(user.uid, { emailVerified: true });
  }
  console.log(
    revoke
      ? `Revoked admin claim for ${user.email} (uid: ${user.uid}).`
      : `Granted admin: true claim for ${user.email} (uid: ${user.uid}).`,
  );
  console.log('Note: If the admin is currently signed in, sign out and sign back in to refresh the ID token.');
} catch (err) {
  console.error('Failed to update admin claim:', err?.message || err);
  process.exit(1);
}
