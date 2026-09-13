import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  getAuth,
} from "firebase/auth";
import { firebaseApp } from "./config";
import { getDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firestore";

export const auth = getAuth(firebaseApp);

export const googleProvider = new GoogleAuthProvider();

export const configureAuthPersistence = async (rememberMe = true) => {
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence,
  );
};

export const signUpWithEmail = async (email: string, password: string) => {
  return createUserWithEmailAndPassword(auth, email, password);
};

export const signInWithEmail = async (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const sendPasswordReset = async (email: string) => {
  return sendPasswordResetEmail(auth, email);
};

export const signInWithGoogle = async () => {
  return signInWithPopup(auth, googleProvider);
};

export const ensureUserProfile = async () => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be signed in.");
  }

  const userRef = doc(db, "users", currentUser.uid);
  const publicAuthorRef = doc(db, "publicAuthors", currentUser.uid);

  const [userSnapshot, publicAuthorSnapshot] = await Promise.all([
    getDoc(userRef),
    getDoc(publicAuthorRef),
  ]);

  const existingProfile = userSnapshot.exists() ? userSnapshot.data() : null;

  const existingName =
    typeof existingProfile?.name === "string" && existingProfile.name.trim()
      ? existingProfile.name.trim()
      : null;

  const authName = currentUser.displayName?.trim() || null;

  const emailName = currentUser.email?.split("@")[0]?.trim() || null;

  const profileName =
    existingName && existingName !== "Author"
      ? existingName
      : authName || emailName || "Author";

  const userData: Record<string, unknown> = {
    id: currentUser.uid,
    updatedAt: serverTimestamp(),
  };

  if (!userSnapshot.exists()) {
    userData.name = profileName;
    userData.email = currentUser.email ?? "";
    userData.photoURL = currentUser.photoURL ?? null;
    userData.role = "author";
    userData.createdAt = serverTimestamp();
  } else {
    if (!existingProfile?.name) {
      userData.name = profileName;
    }
    if (!existingProfile?.email) {
      userData.email = currentUser.email ?? "";
    }
    if (!existingProfile?.photoURL && currentUser.photoURL) {
      userData.photoURL = currentUser.photoURL;
    }
  }

  await setDoc(userRef, userData, { merge: true });

  const publicAuthorData: Record<string, unknown> = { name: profileName };

  if (!publicAuthorSnapshot.exists()) {
    publicAuthorData.id = currentUser.uid;
  }

  await setDoc(publicAuthorRef, publicAuthorData, { merge: true });
};

export const signOutUser = async () => {
  return signOut(auth);
};
