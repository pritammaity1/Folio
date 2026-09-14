import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";

import { firebaseApp } from "./config";
import { ensureUserProfile } from "./user";

export const auth = getAuth(firebaseApp);

export const googleProvider = new GoogleAuthProvider();

export const configureAuthPersistence = async (rememberMe = true) => {
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence,
  );
};

export const signUpWithEmail = async (email: string, password: string) => {
  const result = await createUserWithEmailAndPassword(auth, email, password);

  await ensureUserProfile(result.user);

  return result;
};

export const signInWithEmail = async (email: string, password: string) => {
  const result = await signInWithEmailAndPassword(auth, email, password);

  await ensureUserProfile(result.user);

  return result;
};

export const signInWithGoogle = async () => {
  const result = await signInWithPopup(auth, googleProvider);

  await ensureUserProfile(result.user);

  return result;
};

export const sendPasswordReset = async (email: string) => {
  await sendPasswordResetEmail(auth, email);
};

export const signOutUser = async () => {
  await signOut(auth);
};
