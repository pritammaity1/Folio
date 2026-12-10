import {
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  orderBy,
  query,
  where,
} from "firebase/firestore";

import {
  cachedQuery,
  getCachedValue,
  setCachedValue,
} from "../../lib/queryCache";
import { auth } from "./auth";
import { db } from "./firestore";

export interface MediaAsset {
  id: string;
  uploadthingKey: string;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  usageCount: number;
  publishedUsageCount: number;
  status: "active" | "deleting";
  isPublic: boolean;
}

const mediaCollection = collection(db, "media");

function parseMediaAsset(
  id: string,
  data: Record<string, unknown>,
): MediaAsset | null {
  if (
    typeof data.url !== "string" ||
    typeof data.uploadthingKey !== "string" ||
    typeof data.fileName !== "string" ||
    typeof data.mimeType !== "string" ||
    typeof data.size !== "number" ||
    typeof data.uploadedBy !== "string" ||
    typeof data.usageCount !== "number" ||
    (data.status !== "active" && data.status !== "deleting")
  ) {
    return null;
  }

  const publishedUsageCount =
    typeof data.publishedUsageCount === "number" ? data.publishedUsageCount : 0;

  const isPublic =
    typeof data.isPublic === "boolean"
      ? data.isPublic
      : publishedUsageCount > 0;

  return {
    id,
    uploadthingKey: data.uploadthingKey,
    url: data.url,
    fileName: data.fileName,
    mimeType: data.mimeType,
    size: data.size,
    uploadedBy: data.uploadedBy,
    usageCount: data.usageCount,
    publishedUsageCount,
    status: data.status,
    isPublic,
  };
}

export async function getMediaById(mediaId: string) {
  if (!mediaId.trim()) {
    return null;
  }

  return cachedQuery(`media:id:${mediaId}`, async () => {
    const mediaRef = doc(mediaCollection, mediaId);
    const snapshot = await getDoc(mediaRef);

    if (!snapshot.exists()) {
      return null;
    }

    return parseMediaAsset(snapshot.id, snapshot.data());
  });
}

const MAX_FIRESTORE_IN_IDS = 30;

export async function getMediaByIds(
  mediaIds: string[],
): Promise<Record<string, MediaAsset>> {
  const uniqueIds = Array.from(
    new Set(mediaIds.map((id) => id.trim()).filter(Boolean)),
  );

  const result: Record<string, MediaAsset> = {};
  const missingIds: string[] = [];

  for (const id of uniqueIds) {
    const cached = getCachedValue<MediaAsset | null>(`media:id:${id}`);
    if (cached !== undefined) {
      if (cached) {
        result[id] = cached;
      }
    } else {
      missingIds.push(id);
    }
  }

  if (missingIds.length === 0) {
    return result;
  }

  const chunks: string[][] = [];
  for (let i = 0; i < missingIds.length; i += MAX_FIRESTORE_IN_IDS) {
    chunks.push(missingIds.slice(i, i + MAX_FIRESTORE_IN_IDS));
  }

  const snapshots = await Promise.all(
    chunks.map((chunk) =>
      getDocs(query(mediaCollection, where(documentId(), "in", chunk))),
    ),
  );

  const fetchedIds = new Set<string>();

  for (const snapshot of snapshots) {
    for (const mediaSnapshot of snapshot.docs) {
      const parsed = parseMediaAsset(mediaSnapshot.id, mediaSnapshot.data());
      setCachedValue(`media:id:${mediaSnapshot.id}`, parsed);
      fetchedIds.add(mediaSnapshot.id);
      if (parsed) {
        result[mediaSnapshot.id] = parsed;
      }
    }
  }

  for (const id of missingIds) {
    if (!fetchedIds.has(id)) {
      setCachedValue(`media:id:${id}`, null);
    }
  }

  return result;
}

export async function getMediaAssets(
  userId: string,
  canManageAllMedia = false,
) {
  if (!userId.trim()) {
    return [];
  }

  return cachedQuery(`media:list:${userId}:${canManageAllMedia}`, async () => {
    const mediaQuery = canManageAllMedia
      ? query(
          mediaCollection,
          where("status", "==", "active"),
          orderBy("createdAt", "desc"),
        )
      : query(
          mediaCollection,
          where("uploadedBy", "==", userId),
          where("status", "==", "active"),
          orderBy("createdAt", "desc"),
        );

    const snapshot = await getDocs(mediaQuery);

    return snapshot.docs
      .map((mediaSnapshot) => {
        const parsed = parseMediaAsset(mediaSnapshot.id, mediaSnapshot.data());
        if (parsed) {
          setCachedValue(`media:id:${mediaSnapshot.id}`, parsed);
        }
        return parsed;
      })
      .filter((media): media is MediaAsset => media !== null);
  });
}

export async function getCurrentUserMedia() {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be signed in.");
  }

  return getMediaAssets(currentUser.uid, false);
}
