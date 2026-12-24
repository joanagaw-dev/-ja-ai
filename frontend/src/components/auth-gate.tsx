"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";

type AuthState = "checking" | "signed-out" | "signed-in";

export default function AuthGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>("checking");
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    try {
      const auth = getFirebaseAuth("primary");
      unsubscribe = onAuthStateChanged(auth, (nextUser) => {
        setUser(nextUser);
        setState(nextUser ? "signed-in" : "signed-out");
      }, (authError) => {
        setError(authError.message);
        setState("signed-out");
      });
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Firebase configuration is incomplete.");
      setState("signed-out");
    }
    return () => unsubscribe?.();
  }, []);

  async function continueWithGoogle() {
    setBusy(true);
    setError("");
    try {
      const auth = getFirebaseAuth("primary");
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Google sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      await signOut(getFirebaseAuth("primary"));
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Sign-out failed.");
    }
  }

  if (state === "checking") {
    return <main className="ja-auth-screen"><p>Checking secure session…</p></main>;
  }

  if (state === "signed-out") {
    return (
      <main className="ja-auth-screen">
        <section className="ja-auth-card">
          <div className="ja-auth-mark">JA</div>
          <p className="ja-auth-eyebrow">PREMIUM INTELLIGENCE WORKSPACE</p>
          <h1>Welcome to ጃJa AI</h1>
          <p className="ja-auth-copy">Sign in securely with your Google account to continue.</p>
          <button className="ja-google-button" onClick={continueWithGoogle} disabled={busy}>
            <span className="ja-google-g">G</span>
            {busy ? "Connecting…" : "Continue with Google"}
          </button>
          {error && <p className="ja-auth-error" role="alert">{error}</p>}
          <p className="ja-auth-foot">Your Google account is used for authentication only. No accounts are automatically merged.</p>
        </section>
      </main>
    );
  }

  return (
    <>
      <div className="ja-session-chip" title={user?.email ?? "Signed in"}>
        <span>{user?.displayName || user?.email || "Google account"}</span>
        <button onClick={logout}>Sign out</button>
      </div>
      {children}
    </>
  );
}
