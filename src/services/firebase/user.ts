import type { User as FirebaseUser } from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import { db } from "./firestore";

export async function ensureUserProfile(firebaseUser: FirebaseUser) {
  const userRef = doc(db, "users", firebaseUser.uid);
  const publicAuthorRef = doc(db, "publicAuthors", firebaseUser.uid);

  const userSnapshot = await getDoc(userRef);

  const existingProfile = userSnapshot.exists() ? userSnapshot.data() : null;

  const existingName =
    typeof existingProfile?.name === "string" && existingProfile.name.trim()
      ? existingProfile.name.trim()
      : null;

  const authName = firebaseUser.displayName?.trim() || null;

  const emailName = firebaseUser.email?.split("@")[0]?.trim() || null;

  const authorName =
    existingName && existingName !== "Author"
      ? existingName
      : authName || emailName || "Author";

  if (!userSnapshot.exists()) {
    await setDoc(userRef, {
      id: firebaseUser.uid,
      name: authorName,
      email: firebaseUser.email ?? "",
      photoURL: firebaseUser.photoURL ?? null,
      role: "author",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    const updates: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };

    if ((!existingName || existingName === "Author") && authorName) {
      updates.name = authorName;
    }

    if (!existingProfile?.email && firebaseUser.email) {
      updates.email = firebaseUser.email;
    }

    if (!existingProfile?.photoURL && firebaseUser.photoURL) {
      updates.photoURL = firebaseUser.photoURL;
    }

    await setDoc(userRef, updates, {
      merge: true,
    });
  }

  await setDoc(
    publicAuthorRef,
    {
      id: firebaseUser.uid,
      name: authorName,
    },
    {
      merge: true,
    },
  );
}

export async function updateUserName(firebaseUser: FirebaseUser, name: string) {
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error("Name cannot be empty.");
  }

  const userRef = doc(db, "users", firebaseUser.uid);
  const publicAuthorRef = doc(db, "publicAuthors", firebaseUser.uid);

  await updateDoc(userRef, {
    name: trimmedName,
    updatedAt: serverTimestamp(),
  });

  await setDoc(
    publicAuthorRef,
    {
      name: trimmedName,
    },
    {
      merge: true,
    },
  );
}

export async function getUserName(authorId: string) {
  const publicAuthorRef = doc(db, "publicAuthors", authorId);

  const publicAuthorSnapshot = await getDoc(publicAuthorRef);

  if (publicAuthorSnapshot.exists()) {
    const publicData = publicAuthorSnapshot.data();

    if (typeof publicData.name === "string" && publicData.name.trim()) {
      return publicData.name.trim();
    }
  }

  const userRef = doc(db, "users", authorId);
  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    return null;
  }

  const userData = userSnapshot.data();

  if (typeof userData.name === "string" && userData.name.trim()) {
    return userData.name.trim();
  }

  return null;
}
