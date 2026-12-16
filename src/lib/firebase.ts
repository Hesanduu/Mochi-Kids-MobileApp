// Connects the app to our Firebase project. Import `auth` and `db` from here.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// These values come from .env. Firebase web config is safe to include in an app:
// what protects the data is the Firestore security rules, not these values.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

if (!firebaseConfig.apiKey) {
  throw new Error('Firebase is not set up: add the EXPO_PUBLIC_FIREBASE_* values to .env, then restart Expo.');
}

// While developing, a reload can run this file again with Firebase already
// started. Then we reuse what exists instead of starting it twice, which
// Firebase refuses (the "auth/already-initialized" error).
const alreadyStarted = getApps().length > 0;
const app = alreadyStarted ? getApp() : initializeApp(firebaseConfig);

// AsyncStorage is the phone's small key-value store. Saving the login there
// keeps parents logged in after they close the app.
export const auth = alreadyStarted
  ? getAuth(app)
  : initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });

export const db = getFirestore(app);
