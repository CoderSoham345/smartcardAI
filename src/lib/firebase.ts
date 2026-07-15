import { initializeApp, getApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  PhoneAuthProvider,
  RecaptchaVerifier, 
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  ConfirmationResult
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// We fetch firebase configuration dynamically from either a configuration file or from environment variables
// This allows zero compile-time breakage while offering direct real runtime bindings when provided.
let app;
let auth: any = null;
let db: any = null;
let isRealFirebase = false;

// Priority 1: Check environment variables
// Priority 2: Try to load from standard firebase config file if present
const metaEnv = (import.meta as any).env || {};
const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || "",
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: metaEnv.VITE_FIREBASE_APP_ID || ""
};

if (firebaseConfig.apiKey) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    isRealFirebase = true;
    console.log("🔥 Firebase SDK initialized successfully in Real Production Mode!");
  } catch (error) {
    console.error("❌ Firebase SDK static initialization failed:", error);
  }
}

export { 
  app, 
  auth, 
  db, 
  isRealFirebase, 
  GoogleAuthProvider, 
  PhoneAuthProvider,
  RecaptchaVerifier, 
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  onAuthStateChanged
};
export type { ConfirmationResult };
