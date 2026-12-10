import type { User as FirebaseUser } from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

import {
  cachedQuery,
  invalidateCacheKey,
  setCachedValue,
} from "../../lib/queryCache";
import { db } from "./firestore";

const USER_PROFILE_TTL_MS = 5 * 60_000;

export async function ensureUserProfile(firebaseUser: FirebaseUser) {
  const userRef = doc(db, "users", firebaseUser.uid);
  const publicAuthorRef = doc(db, "publicAuthors", firebaseUser.uid);

  const [userSnapshot, publicAuthorSnapshot] = await Promise.all([
    getDoc(userRef),
    getDoc(publicAuthorRef),
  ]);

  const existingProfile = userSnapshot.exists() ? userSnapshot.data() : null;
  const existingPublicName = publicAuthorSnapshot.exists()
    ? typeof publicAuthorSnapshot.data()?.name === "string"
      ? publicAuthorSnapshot.data()?.name.trim()
      : null
    : null;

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
    await Promise.all([
      setDoc(userRef, {
        id: firebaseUser.uid,
        name: authorName,
        email: firebaseUser.email ?? "",
        photoURL: firebaseUser.photoURL ?? null,
        role: "author",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }),
      setDoc(
        publicAuthorRef,
        {
          id: firebaseUser.uid,
          name: authorName,
        },
        { merge: true },
      ),
    ]);
    setCachedValue(
      `user:name:${firebaseUser.uid}`,
      authorName,
      USER_PROFILE_TTL_MS,
    );
    return;
  }

  const updates: Record<string, unknown> = {};

  if ((!existingName || existingName === "Author") && authorName) {
    updates.name = authorName;
  }

  if (!existingProfile?.email && firebaseUser.email) {
    updates.email = firebaseUser.email;
  }

  if (!existingProfile?.photoURL && firebaseUser.photoURL) {
    updates.photoURL = firebaseUser.photoURL;
  }

  const writes: Array<Promise<unknown>> = [];

  if (Object.keys(updates).length > 0) {
    updates.updatedAt = serverTimestamp();
    writes.push(setDoc(userRef, updates, { merge: true }));
  }

  if (!publicAuthorSnapshot.exists() || existingPublicName !== authorName) {
    writes.push(
      setDoc(
        publicAuthorRef,
        {
          id: firebaseUser.uid,
          name: authorName,
        },
        { merge: true },
      ),
    );
  }

  if (writes.length > 0) {
    await Promise.all(writes);
  }

  setCachedValue(
    `user:name:${firebaseUser.uid}`,
    authorName,
    USER_PROFILE_TTL_MS,
  );
}

export async function updateUserName(firebaseUser: FirebaseUser, name: string) {
  const trimmedName = name.trim();

  if (!trimmedName) {
    throw new Error("Name cannot be empty.");
  }

  const userRef = doc(db, "users", firebaseUser.uid);
  const publicAuthorRef = doc(db, "publicAuthors", firebaseUser.uid);

  await Promise.all([
    updateDoc(userRef, {
      name: trimmedName,
      updatedAt: serverTimestamp(),
    }),
    setDoc(
      publicAuthorRef,
      {
        name: trimmedName,
      },
      {
        merge: true,
      },
    ),
  ]);

  invalidateCacheKey(`user:name:${firebaseUser.uid}`);
  setCachedValue(
    `user:name:${firebaseUser.uid}`,
    trimmedName,
    USER_PROFILE_TTL_MS,
  );
}

export async function getUserName(authorId: string) {
  if (!authorId.trim()) {
    return null;
  }

  return cachedQuery(
    `user:name:${authorId}`,
    async () => {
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
    },
    USER_PROFILE_TTL_MS,
  );
}
