const FIREBASE_VERSION = "13.5.1";
const FIREBASE_CDN_BASE = `https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}`;

// Firebase web app configuration for Rolls Singh
export const firebaseConfig = {
  apiKey: "AIzaSyDUjsxFhK5846OnRndM9C5Ty9PZLlF1BWc",
  authDomain: "rollssingh.firebaseapp.com",
  projectId: "rollssingh",
  storageBucket: "rollssingh.firebasestorage.app",
  messagingSenderId: "373940577311",
  appId: "1:373940577311:web:6ba2e6e982adf63eaa212a"
};

// Owner's Firebase Authentication email address
export const OWNER_EMAIL = "client7903@gmail.com";

export function isFirebaseConfigured() {
  return (
    Boolean(firebaseConfig.apiKey) &&
    !firebaseConfig.apiKey.includes("PASTE_") &&
    Boolean(firebaseConfig.projectId) &&
    !firebaseConfig.projectId.includes("PASTE_")
  );
}

export function isOwnerEmailConfigured() {
  return Boolean(OWNER_EMAIL) && !OWNER_EMAIL.includes("PASTE_");
}

export let app = null;
export let auth = null;
export let db = null;

let initPromise = null;

/**
 * Lazily loads the modular Firebase v13.5.1 SDK from the official gstatic CDN
 * and initializes app, auth, and db without blocking initial page paint.
 */
export async function initFirebase() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const [appSdk, authSdk, firestoreSdk] = await Promise.all([
        import(/* @vite-ignore */ `${FIREBASE_CDN_BASE}/firebase-app.js`),
        import(/* @vite-ignore */ `${FIREBASE_CDN_BASE}/firebase-auth.js`),
        import(/* @vite-ignore */ `${FIREBASE_CDN_BASE}/firebase-firestore.js`)
      ]);

      app = appSdk.initializeApp(firebaseConfig);
      auth = authSdk.getAuth(app);
      db = firestoreSdk.getFirestore(app);

      return { app, auth, db, appSdk, authSdk, firestoreSdk };
    } catch {
      initPromise = null;
      return null;
    }
  })();

  return initPromise;
}
