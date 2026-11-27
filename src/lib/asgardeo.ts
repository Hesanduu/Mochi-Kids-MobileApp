// Logging in with Asgardeo. Asgardeo's own page opens in a browser window, where
// parents log in, sign up, use Google or reset a password. The app then swaps
// Asgardeo's login for a Firebase one, so everything else works as before.
import { isRunningInExpoGo } from 'expo';
import * as AuthSession from 'expo-auth-session';
import { signInWithCustomToken } from 'firebase/auth';

import { exchangeAsgardeoLogin, FriendlyError } from '@/lib/api';
import { auth } from '@/lib/firebase';

const ORG = process.env.EXPO_PUBLIC_ASGARDEO_ORG ?? '';
const CLIENT_ID = process.env.EXPO_PUBLIC_ASGARDEO_CLIENT_ID ?? '';
const ISSUER = `https://api.asgardeo.io/t/${ORG}/oauth2/token`;

// Where Asgardeo sends the parent back to: mochikidsapp://oauthredirect. This must
// match the "Authorized redirect URL" in the Asgardeo console exactly.
const REDIRECT_URI = AuthSession.makeRedirectUri({ scheme: 'mochikidsapp', path: 'oauthredirect' });

// Expo Go can't use our own mochikidsapp:// address, so login needs a development build.
export const canUseAsgardeoLogin = !isRunningInExpoGo();

const CONNECT_ERROR = "Mochi can't reach the login page right now. Please try again in a moment.";

export function useAsgardeoLogin() {
  // Reads Asgardeo's settings page to find its login and token addresses.
  const discovery = AuthSession.useAutoDiscovery(ISSUER);

  // PKCE (on by default) proves the login code really came from this app, which
  // is how a mobile app logs in safely without a client secret.
  const [request, , promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: CLIENT_ID,
      redirectUri: REDIRECT_URI,
      scopes: ['openid', 'profile', 'email'],
      usePKCE: true,
      // Always show the login page, so after logging out a different parent can log in.
      prompt: AuthSession.Prompt.Login,
    },
    discovery,
  );

  // Returns true when logged in, false if the parent closed the login page.
  const logIn = async () => {
    if (!ORG || !CLIENT_ID) throw new FriendlyError('Login is not set up yet. Add the Asgardeo settings to .env.');
    if (!request || !discovery) throw new FriendlyError(CONNECT_ERROR);

    // A private session, like a private browsing tab: Asgardeo's cookies are thrown
    // away when the login window closes, so no parent stays logged in to Asgardeo
    // on this phone. (iPhone only. Android browsers don't offer this.)
    const result = await promptAsync({ preferEphemeralSession: true });
    if (result.type === 'error') throw new FriendlyError('That didn’t work. Please try logging in again.');
    if (result.type !== 'success') return false;

    let idToken: string | undefined;
    try {
      const tokens = await AuthSession.exchangeCodeAsync(
        {
          clientId: CLIENT_ID,
          redirectUri: REDIRECT_URI,
          code: result.params.code,
          extraParams: { code_verifier: request.codeVerifier ?? '' },
        },
        discovery,
      );
      idToken = tokens.idToken;
    } catch {
      throw new FriendlyError(CONNECT_ERROR);
    }
    if (!idToken) throw new FriendlyError('That didn’t work. Please try logging in again.');

    // Our server checks Asgardeo's token and gives back a one-time Firebase login.
    const { firebaseToken } = await exchangeAsgardeoLogin(idToken);
    await signInWithCustomToken(auth, firebaseToken);
    return true;
  };

  return { ready: Boolean(request && discovery), logIn };
}
