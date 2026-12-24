"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  GithubAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { getCurrentJaJaIdentity } from "@/lib/api";

type AuthState = "checking" | "signed-out" | "signed-in";
type BackendIdentity = {
  uid: string;
  firebase_project_id: string;
  identity_key: string;
};
type BackendState = "checking" | "verified" | "unavailable";

export default function AuthGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>("checking");
  const [user, setUser] = useState<User | null>(null);
  const [backendState, setBackendState] = useState<BackendState>("checking");
  const [identity, setIdentity] = useState<BackendIdentity | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    try {
      const auth = getFirebaseAuth("primary");
      unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
        if (!active) return;
        setUser(nextUser);
        setIdentity(null);
        setError("");
        if (!nextUser) {
          setState("signed-out");
          setBackendState("checking");
          return;
        }

        setState("signed-in");
        setBackendState("checking");
        try {
          const verified = await getCurrentJaJaIdentity(nextUser);
          const expectedProject = process.env.NEXT_PUBLIC_FIREBASE_PRIMARY_PROJECT_ID;
          if (verified.uid !== nextUser.uid) {
            throw new Error("Backend identity UID does not match the signed-in Firebase user.");
          }
          if (expectedProject && verified.firebase_project_id !== expectedProject) {
            throw new Error("Backend verified a different Firebase project than the selected primary project.");
          }
          if (!active) return;
          setIdentity(verified);
          setBackendState("verified");
        } catch (verificationError) {
          if (!active) return;
          setBackendState("unavailable");
          setError(verificationError instanceof Error
            ? verificationError.message
            : "Backend identity verification failed.");
        }
      }, (authError) => {
        if (!active) return;
        setError(authError.message);
        setState("signed-out");
      });
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Firebase configuration is incomplete.");
      setState("signed-out");
    }
    return () => {
      active = false;
      unsubscribe?.();
    };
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

  async function continueWithGitHub() {
    setBusy(true);
    setError("");
    try {
      const auth = getFirebaseAuth("primary");
      const provider = new GithubAuthProvider();
      provider.addScope("read:user");
      provider.addScope("user:email");
      await signInWithPopup(auth, provider);
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "GitHub sign-in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    try {
      await signOut(getFirebaseAuth("primary"));
      setIdentity(null);
      setBackendState("checking");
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
          <p className="ja-auth-copy">Choose a secure sign-in method to continue.</p>
          <button className="ja-google-button" onClick={continueWithGoogle} disabled={busy}>
            <span className="ja-google-g">G</span>
            {busy ? "Connecting…" : "Continue with Google"}
          </button>
          <button className="ja-github-button" onClick={continueWithGitHub} disabled={busy}>
            <span className="ja-github-mark" aria-hidden="true">GH</span>
            {busy ? "Connecting…" : "Continue with GitHub"}
          </button>
          {error && <p className="ja-auth-error" role="alert">{error}</p>}
          <p className="ja-auth-foot">Your selected provider is used for authentication. Different provider accounts are not automatically merged; linking requires a separate explicit action.</p>
        </section>
      </main>
    );
  }

  return (
    <>
      <div className="ja-session-chip" title={identity?.identity_key ?? user?.email ?? "Signed in"}>
        <span className={`ja-api-status ${backendState}`}>
          {backendState === "verified" ? "API identity verified" : backendState === "checking" ? "Verifying API…" : "API not verified"}
        </span>
        <span>{user?.providerData.some((provider) => provider.providerId === "github.com")
          ? "GitHub account"
          : user?.providerData.some((provider) => provider.providerId === "google.com")
            ? "Google account"
            : user?.displayName || user?.email || "Signed in"}</span>
        <button onClick={logout}>Sign out</button>
      </div>
      {backendState === "unavailable" && (
        <div className="ja-api-warning" role="status">
          Backend identity could not be verified. Protected API features remain unavailable.
          {error && <span>{error}</span>}
        </div>
      )}
      {children}
    </>
  );
}
