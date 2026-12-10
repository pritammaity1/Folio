import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { cachedQuery, setCachedValue } from "../../../lib/queryCache";
import { auth } from "../../../services/firebase/auth";
import { db } from "../../../services/firebase/firestore";
import type { MediaAsset } from "../../../types/media";

const mediaCollection = collection(db, "media");

async function getCurrentUserRole() {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    return null;
  }

  return cachedQuery(
    `user:role:${currentUser.uid}`,
    async () => {
      const userSnapshot = await getDoc(doc(db, "users", currentUser.uid));

      if (!userSnapshot.exists()) {
        return null;
      }

      const role = userSnapshot.data()?.role;

      if (role !== "author" && role !== "editor" && role !== "admin") {
        return null;
      }

      return role as "author" | "editor" | "admin";
    },
    5 * 60_000,
  );
}

export async function getMediaAssets(): Promise<MediaAsset[]> {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be signed in to view your media.");
  }

  return cachedQuery(`media:assets:${currentUser.uid}`, async () => {
    const role = await getCurrentUserRole();

    if (!role) {
      throw new Error("Your user profile could not be verified.");
    }

    const mediaQuery =
      role === "admin" || role === "editor"
        ? query(mediaCollection, where("status", "==", "active"))
        : query(
            mediaCollection,
            where("uploadedBy", "==", currentUser.uid),
            where("status", "==", "active"),
          );

    const snapshot = await getDocs(mediaQuery);

    return snapshot.docs
      .map((document) => {
        const asset = {
          id: document.id,
          ...document.data(),
        } as MediaAsset;
        setCachedValue(`media:id:${document.id}`, asset);
        return asset;
      })
      .sort(
        (first, second) =>
          second.createdAt.toMillis() - first.createdAt.toMillis(),
      );
  });
}

export async function getMediaById(
  mediaId: string,
): Promise<MediaAsset | null> {
  if (!mediaId.trim()) {
    return null;
  }

  return cachedQuery(`media:id:${mediaId}`, async () => {
    const mediaRef = doc(mediaCollection, mediaId);

    const snapshot = await getDoc(mediaRef);

    if (!snapshot.exists()) {
      return null;
    }

    return {
      id: snapshot.id,
      ...snapshot.data(),
    } as MediaAsset;
  });
}
