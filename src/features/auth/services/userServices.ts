import { updateProfile, type User as FirebaseUser } from "firebase/auth";

import {
  ensureUserProfile as ensureFirebaseUserProfile,
  updateUserName as updateFirebaseUserName,
} from "../../../services/firebase/user";

interface UserProfileInput {
  name?: string;
}

export async function ensureUserProfile(
  firebaseUser: FirebaseUser,
  profile: UserProfileInput = {},
) {
  if (profile.name?.trim()) {
    return ensureFirebaseUserProfileWithName(firebaseUser, profile.name.trim());
  }

  return ensureFirebaseUserProfile(firebaseUser);
}

async function ensureFirebaseUserProfileWithName(
  firebaseUser: FirebaseUser,
  name: string,
) {
  await ensureFirebaseUserProfile(firebaseUser);

  if (firebaseUser.displayName?.trim() !== name) {
    await Promise.all([
      updateProfile(firebaseUser, { displayName: name }),
      updateFirebaseUserName(firebaseUser, name),
    ]);
  }
}

export async function updateUserName(firebaseUser: FirebaseUser, name: string) {
  return updateFirebaseUserName(firebaseUser, name);
}
