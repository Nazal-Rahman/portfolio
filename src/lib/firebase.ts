import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: process.env.PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.PUBLIC_FIREBASE_APP_ID || '',
  measurementId: process.env.PUBLIC_FIREBASE_MEASUREMENT_ID || '',
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
);

export const app = isFirebaseConfigured
  ? getApps().length > 0
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

export function initAnalytics(): void {
  if (!app || !firebaseConfig.measurementId || typeof window === 'undefined') return;
  void isSupported()
    .then((supported) => {
      if (supported && app) getAnalytics(app);
    })
    .catch(() => {
      // Analytics blocked or unavailable; safe to ignore.
    });
}
