"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { tokenStore } from "@/services/http";
import type { User } from "@/types";
import { demoOrganisation } from "@/data/organisation";

function computeInitials(name: string): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function mapFirebaseUser(fbUser: FirebaseUser): User {
  const name = fbUser.displayName || fbUser.email?.split("@")[0] || "DPDP User";
  return {
    id: fbUser.uid,
    name,
    email: fbUser.email || "",
    role: "privacy_professional",
    organisationId: demoOrganisation.id,
    avatarInitials: computeInitials(name),
    createdAt: fbUser.metadata.creationTime || new Date().toISOString(),
    photoURL: fbUser.photoURL || undefined,
  };
}

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<User>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<User>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const mapped = mapFirebaseUser(fbUser);
        setUser(mapped);
        setFirebaseUser(fbUser);
        try {
          const token = await fbUser.getIdToken();
          tokenStore.set(token);
        } catch {
          // Token retrieval non-fatal
        }
      } else {
        setUser(null);
        setFirebaseUser(null);
        tokenStore.clear();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async (): Promise<User> => {
    const cred = await signInWithPopup(auth, googleProvider);
    const mapped = mapFirebaseUser(cred.user);
    setUser(mapped);
    setFirebaseUser(cred.user);
    const token = await cred.user.getIdToken();
    tokenStore.set(token);
    return mapped;
  };

  const signInWithEmail = async (email: string, password: string): Promise<User> => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const mapped = mapFirebaseUser(cred.user);
    setUser(mapped);
    setFirebaseUser(cred.user);
    const token = await cred.user.getIdToken();
    tokenStore.set(token);
    return mapped;
  };

  const signUpWithEmail = async (email: string, password: string, displayName: string): Promise<User> => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(cred.user, { displayName });
    }
    try {
      await sendEmailVerification(cred.user);
    } catch (e) {
      console.warn("[Firebase Auth] Verification email dispatch deferred:", e);
    }
    const mapped = mapFirebaseUser(cred.user);
    setUser(mapped);
    setFirebaseUser(cred.user);
    const token = await cred.user.getIdToken();
    tokenStore.set(token);
    return mapped;
  };

  const sendPasswordReset = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(auth, email);
  };

  const sendVerificationEmail = async (): Promise<void> => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const logout = async (): Promise<void> => {
    await signOut(auth);
    setUser(null);
    setFirebaseUser(null);
    tokenStore.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        sendPasswordReset,
        sendVerificationEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
