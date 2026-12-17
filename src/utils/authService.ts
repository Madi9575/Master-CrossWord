/**
 * Real Firebase Auth service (lazy-loaded so 0 KB of Firebase is added to initial startup!).
 * NEVER fakes OAuth sign-in: if VITE_FIREBASE_* keys are not configured, returns `not_configured`
 * so the UI clearly informs the user to configure their Firebase project.
 */

export type SocialAuthProviderId = 'google' | 'play_games' | 'apple' | 'facebook';

export interface FirebaseAuthResult {
  ok: true;
  uid: string;
  displayName: string;
  email?: string;
  photoUrl?: string;
  provider: SocialAuthProviderId | 'email';
}

export interface FirebaseAuthFailure {
  ok: false;
  reason: 'not_configured' | 'cancelled' | 'redirect_started' | 'error';
  message?: string;
}

export type AuthOutcome = FirebaseAuthResult | FirebaseAuthFailure;

function readConfig() {
  const env = import.meta.env ?? {};
  return {
    apiKey: String(env.VITE_FIREBASE_API_KEY ?? '').trim(),
    authDomain: String(env.VITE_FIREBASE_AUTH_DOMAIN ?? '').trim(),
    projectId: String(env.VITE_FIREBASE_PROJECT_ID ?? '').trim(),
    storageBucket: String(env.VITE_FIREBASE_STORAGE_BUCKET ?? '').trim(),
    messagingSenderId: String(env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '').trim(),
    appId: String(env.VITE_FIREBASE_APP_ID ?? '').trim(),
  };
}

export function isFirebaseConfigured(): boolean {
  const c = readConfig();
  return Boolean(
    c.apiKey &&
      c.authDomain &&
      c.projectId &&
      c.appId &&
      !c.apiKey.includes('YOUR_') &&
      !c.projectId.includes('your-')
  );
}

let cachedAuthPromise: Promise<import('firebase/auth').Auth> | null = null;

async function getFirebaseAuth(): Promise<import('firebase/auth').Auth> {
  if (!cachedAuthPromise) {
    cachedAuthPromise = (async () => {
      const [{ getApps, initializeApp }, { getAuth }] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
      ]);
      const apps = getApps();
      const app = apps.length > 0 ? apps[0] : initializeApp(readConfig());
      return getAuth(app);
    })();
  }
  return cachedAuthPromise;
}

function mapFirebaseUser(
  user: import('firebase/auth').User,
  provider: SocialAuthProviderId | 'email'
): FirebaseAuthResult {
  const fallbackName = user.email ? user.email.split('@')[0] : 'Player';
  return {
    ok: true,
    uid: user.uid,
    displayName: (user.displayName ?? fallbackName).trim().slice(0, 20) || 'Player',
    email: user.email ?? undefined,
    photoUrl: user.photoURL ?? undefined,
    provider,
  };
}

function mapAuthError(err: unknown): FirebaseAuthFailure {
  const code = (err as { code?: string })?.code ?? '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return { ok: false, reason: 'cancelled' };
  }
  const message = (err as { message?: string })?.message ?? 'Authentication error';
  return { ok: false, reason: 'error', message };
}

export async function signInWithSocialProvider(
  providerId: SocialAuthProviderId
): Promise<AuthOutcome> {
  if (!isFirebaseConfigured()) {
    return { ok: false, reason: 'not_configured' };
  }

  try {
    const auth = await getFirebaseAuth();
    const {
      GoogleAuthProvider,
      FacebookAuthProvider,
      OAuthProvider,
      signInWithPopup,
      signInWithRedirect,
    } = await import('firebase/auth');

    let provider: import('firebase/auth').AuthProvider;
    if (providerId === 'google' || providerId === 'play_games') {
      const gp = new GoogleAuthProvider();
      gp.addScope('profile');
      gp.addScope('email');
      if (providerId === 'play_games') {
        gp.setCustomParameters({ prompt: 'select_account' });
      }
      provider = gp;
    } else if (providerId === 'apple') {
      const ap = new OAuthProvider('apple.com');
      ap.addScope('email');
      ap.addScope('name');
      provider = ap;
    } else {
      const fp = new FacebookAuthProvider();
      fp.addScope('public_profile');
      provider = fp;
    }

    try {
      const cred = await signInWithPopup(auth, provider);
      return mapFirebaseUser(cred.user, providerId);
    } catch (popupErr) {
      const code = (popupErr as { code?: string })?.code ?? '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          sessionStorage.setItem('mcw_pending_provider', providerId);
        } catch {
          // ignore
        }
        await signInWithRedirect(auth, provider);
        return { ok: false, reason: 'redirect_started' };
      }
      return mapAuthError(popupErr);
    }
  } catch (err) {
    return mapAuthError(err);
  }
}

export async function signInOrSignUpWithEmail(
  email: string,
  password: string,
  displayName: string,
  mode: 'signup' | 'signin'
): Promise<AuthOutcome> {
  if (!isFirebaseConfigured()) {
    return { ok: false, reason: 'not_configured' };
  }

  try {
    const auth = await getFirebaseAuth();
    const {
      createUserWithEmailAndPassword,
      signInWithEmailAndPassword,
      updateProfile,
    } = await import('firebase/auth');

    if (mode === 'signup') {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 20) });
      }
      return {
        ...mapFirebaseUser(cred.user, 'email'),
        displayName: displayName.trim().slice(0, 20) || mapFirebaseUser(cred.user, 'email').displayName,
      };
    }

    const cred = await signInWithEmailAndPassword(auth, email, password);
    return mapFirebaseUser(cred.user, 'email');
  } catch (err) {
    return mapAuthError(err);
  }
}

export async function consumePendingRedirectAuth(): Promise<FirebaseAuthResult | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    const auth = await getFirebaseAuth();
    const { getRedirectResult } = await import('firebase/auth');
    const res = await getRedirectResult(auth);
    if (!res?.user) return null;
    let provider: SocialAuthProviderId = 'google';
    try {
      const stored = sessionStorage.getItem('mcw_pending_provider') as SocialAuthProviderId | null;
      if (stored) provider = stored;
      sessionStorage.removeItem('mcw_pending_provider');
    } catch {
      // ignore
    }
    return mapFirebaseUser(res.user, provider);
  } catch {
    return null;
  }
}

export async function signOutFirebase(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  try {
    const auth = await getFirebaseAuth();
    const { signOut } = await import('firebase/auth');
    await signOut(auth);
  } catch {
    // ignore
  }
}
