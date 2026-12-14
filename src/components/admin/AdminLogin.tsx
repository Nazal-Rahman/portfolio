import { useState } from 'react';
import type { FormEvent } from 'react';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../../lib/firebase';
import { Icon } from '../Icon';
import { PageTitle } from '../ui';
import { Link } from '../../router';

export function AdminLogin({
  currentUser,
  isAdmin,
  onRecheckClaims,
}: {
  currentUser: User | null;
  isAdmin: boolean;
  onRecheckClaims: () => Promise<void>;
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!auth) {
      setError('Firebase is not configured. Check your .env / Vercel environment variables.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Enter both email and password.');
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('Incorrect email or password.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a moment and try again.');
      } else {
        setError(err instanceof Error ? err.message : 'Sign in failed.');
      }
    } finally {
      setBusy(false);
    }
  };

  if (currentUser && !isAdmin) {
    return (
      <div className="page page--narrow page--admin">
        <PageTitle eyebrow="Authorization required">Admin Studio</PageTitle>
        <section className="panel panel--cream admin-login-card">
          <h2 className="block__title">Account not authorized as admin</h2>
          <p>
            Signed in as <strong>{currentUser.email}</strong>, but this Firebase account is not authorized yet.
            Add <code>ADMIN_EMAIL={currentUser.email}</code> to your environment variables (<code>.env</code> /
            Vercel), or grant the custom claim:
          </p>
          <div className="admin-code-box">
            <code>node scripts/set-admin.mjs {currentUser.email}</code>
          </div>
          <p className="muted">
            After running the command with your Firebase service account key, click Refresh Access below or sign out
            and sign back in.
          </p>
          <div className="admin-row-actions">
            <button type="button" className="btn btn--orange" onClick={() => void onRecheckClaims()}>
              <Icon name="refresh" size={18} />
              Refresh Access
            </button>
            <button type="button" className="btn" onClick={() => auth && void signOut(auth)}>
              <Icon name="logout" size={18} />
              Sign out
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page page--narrow page--admin">
      <PageTitle eyebrow="Protected portfolio CMS">Admin Studio</PageTitle>

      {!isFirebaseConfigured ? (
        <section className="panel panel--yellow admin-login-card">
          <h2 className="block__title">Firebase environment variables missing</h2>
          <p>
            Configure <code>PUBLIC_FIREBASE_*</code> variables in your <code>.env</code> file (local) or Vercel
            Project Settings before signing in.
          </p>
        </section>
      ) : null}

      <section className="panel panel--cream admin-login-card">
        <div className="admin-login-head">
          <span className="card__icon">
            <Icon name="lock" size={22} />
          </span>
          <div>
            <h2 className="block__title" style={{ marginBottom: 4 }}>
              Admin Login (Admin Only)
            </h2>
            <p className="muted">This login is only for the site administrator. Public sign-up is disabled.</p>
          </div>
        </div>

        {error ? (
          <div className="admin-toast admin-toast--error" role="alert">
            <span>{error}</span>
          </div>
        ) : null}

        <form className="admin-form" onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">Admin email</span>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Password</span>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              autoComplete="current-password"
              required
            />
          </label>
          <div className="admin-row-actions">
            <button type="submit" className="btn btn--orange btn--large" disabled={busy || !isFirebaseConfigured}>
              <Icon name="lock" size={18} />
              {busy ? 'Signing in...' : 'Admin Login (Admin Only)'}
            </button>
            <Link to="/" className="btn btn--large">
              <Icon name="arrowLeft" size={18} />
              Back to site
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}
