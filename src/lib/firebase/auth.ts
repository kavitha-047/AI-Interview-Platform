import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { auth } from "./firebase";

// Initialize Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

/**
 * Sign in with Email and Password
 */
export async function loginWithEmail(email: string, pass: string) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, pass);
    return { user: userCredential.user, error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to sign in.";
    return { user: null, error: errorMsg };
  }
}

/**
 * Register with Email and Password
 */
export async function registerWithEmail(email: string, pass: string) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    return { user: userCredential.user, error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to register account.";
    return { user: null, error: errorMsg };
  }
}

/**
 * Sign in with Google Popup
 */
export async function signInWithGoogle() {
  try {
    const userCredential = await signInWithPopup(auth, googleProvider);
    return { user: userCredential.user, error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Google Sign-In failed.";
    return { user: null, error: errorMsg };
  }
}

/**
 * Sign Out / Logout
 */
export async function logout() {
  try {
    await firebaseSignOut(auth);
    return { error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to log out.";
    return { error: errorMsg };
  }
}

/**
 * Send Password Reset Email
 */
export async function resetPassword(email: string) {
  try {
    await sendPasswordResetEmail(auth, email);
    return { error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to send recovery email.";
    return { error: errorMsg };
  }
}
