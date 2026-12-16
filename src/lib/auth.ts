// Logging out and the parent's one-time consent. Logging in happens through
// Asgardeo, in src/lib/asgardeo.ts.
import { signOut, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { auth, db } from '@/lib/firebase';
import { forgetThisDevice } from '@/lib/notifications';

// Stops the spinner running forever if Firestore can't be reached.
function failAfter(ms: number) {
  return new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Timed out saving the parent profile')), ms);
  });
}

export async function logOut() {
  // Must happen first: removing this phone from the account needs the login.
  if (auth.currentUser) await forgetThisDevice(auth.currentUser.uid);
  // The next login asks for the password again (the login screen uses prompt=login).
  await signOut(auth);
}

// Every new parent agrees to the terms once, on the consent screen, after their
// first login. If we can't check, we ask rather than assume.
export async function needsParentConsent(user: User) {
  try {
    const profile = await getDoc(doc(db, 'parents', user.uid));
    return !profile.data()?.consentAt;
  } catch {
    return true;
  }
}

// The server already saved the name and email at login, so only the consent is added.
export async function saveParentConsent(user: User) {
  await Promise.race([
    setDoc(doc(db, 'parents', user.uid), { consentAt: serverTimestamp() }, { merge: true }),
    failAfter(15_000),
  ]);
}
