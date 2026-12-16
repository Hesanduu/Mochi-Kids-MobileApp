// Firebase's official server library. It is set up once, on first use, with the
// key file named in server/.env. Admin access ignores the Firestore security
// rules, so every use must already know which parent it is working for.
import { readFileSync } from 'node:fs';

import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

function ensureApp() {
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    throw new Error('GOOGLE_APPLICATION_CREDENTIALS is missing from server/.env');
  }
  if (getApps().length === 0) {
    // cert() reads the key file directly, so the server can sign Firebase login
    // tokens itself (needed for Asgardeo logins) without an extra Google API.
    const serviceAccount = JSON.parse(readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8'));
    initializeApp({ credential: cert(serviceAccount) });
  }
}

export function adminAuth() {
  ensureApp();
  return getAuth();
}

export function adminDb() {
  ensureApp();
  return getFirestore();
}
