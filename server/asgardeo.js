// Logging in with Asgardeo. The app sends the ID token Asgardeo gave it; we check
// it is genuine, then hand back a Firebase "custom token" so the app can use
// Firestore as that parent. Everything after login works exactly as before.
import { createHash } from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { createRemoteJWKSet, jwtVerify } from 'jose';

import { adminAuth, adminDb } from './firebaseAdmin.js';

const BASE_URL = 'https://api.asgardeo.io/t';
let asgardeoKeys; // Asgardeo's public keys, fetched once and cached by jose

function settings() {
  const org = process.env.ASGARDEO_ORG;
  const clientId = process.env.ASGARDEO_CLIENT_ID;
  if (!org || !clientId) throw new Error('ASGARDEO_ORG or ASGARDEO_CLIENT_ID is missing from server/.env');
  return { issuer: `${BASE_URL}/${org}/oauth2/token`, keysUrl: `${BASE_URL}/${org}/oauth2/jwks`, clientId };
}

// Throws unless the token was signed by Asgardeo, for our app, and is still valid.
// `keys` can be replaced in tests.
export async function verifyAsgardeoIdToken(idToken, keys) {
  const { issuer, keysUrl, clientId } = settings();
  asgardeoKeys ??= createRemoteJWKSet(new URL(keysUrl));

  const { payload } = await jwtVerify(idToken, keys ?? asgardeoKeys, {
    issuer,
    audience: clientId, // a token made for some other app is refused
    algorithms: ['RS256'],
  });

  if (typeof payload.sub !== 'string' || payload.sub.length === 0) throw new Error('The token has no user id');
  if (payload.email_verified === false || payload.email_verified === 'false') {
    throw new Error('The email address is not verified');
  }
  return payload;
}

// The parent's name and email from the token, tidied up.
export function profileFrom(claims) {
  const text = (value) => (typeof value === 'string' ? value.trim() : '');
  const name = text(claims.name) || [text(claims.given_name), text(claims.family_name)].filter(Boolean).join(' ');
  return { name: name.slice(0, 80), email: text(claims.email).slice(0, 200) };
}

// The same Asgardeo user always gets the same Firebase user id. Hashing keeps it
// short and safe as a Firestore document name, whatever Asgardeo's id looks like.
export function firebaseUidFor(asgardeoUserId) {
  return `asg-${createHash('sha256').update(asgardeoUserId).digest('hex').slice(0, 32)}`;
}

// Makes sure the parent exists in Firebase, saves their name and email, and
// returns the one-time token the app uses to log in to Firebase.
export async function firebaseLoginFor(claims) {
  const uid = firebaseUidFor(claims.sub);
  const { name, email } = profileFrom(claims);
  const auth = adminAuth();

  // The name goes on the Firebase user so the app can greet the parent. The email
  // stays in Firestore, because the old Firebase accounts may already use it.
  try {
    await auth.updateUser(uid, { displayName: name || null });
  } catch (err) {
    if (err.code !== 'auth/user-not-found') throw err;
    await auth.createUser({ uid, ...(name && { displayName: name }) });
  }

  const parentRef = adminDb().collection('parents').doc(uid);
  const existing = await parentRef.get();
  await parentRef.set(
    { name, email, ...(existing.exists ? {} : { createdAt: FieldValue.serverTimestamp() }) },
    { merge: true },
  );

  return { firebaseToken: await auth.createCustomToken(uid) };
}
