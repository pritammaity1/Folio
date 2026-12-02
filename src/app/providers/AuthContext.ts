import { createContext } from "react";
import type { User as FirebaseUser } from "firebase/auth";

export interface AuthContextValue {
  user: FirebaseUser | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);
