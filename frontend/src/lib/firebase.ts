"use client";

import { getApp, getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

export type FirebaseProjectKey = "primary" | "secondary";

const projectConfigs: Record<FirebaseProjectKey, () => FirebaseOptions> = {
  primary: () => ({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_PRIMARY_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_PRIMARY_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PRIMARY_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_PRIMARY_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_PRIMARY_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_PRIMARY_APP_ID,
  }),
  secondary: () => ({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_SECONDARY_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_SECONDARY_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_SECONDARY_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_SECONDARY_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_SECONDARY_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_SECONDARY_APP_ID,
  }),
};

function requiredConfig(key: FirebaseProjectKey): FirebaseOptions {
  const config = projectConfigs[key]();
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length) {
    throw new Error(`Firebase ${key} project is not configured. Missing: ${missing.join(", ")}`);
  }
  return config;
}

export function getFirebaseApp(key: FirebaseProjectKey): FirebaseApp {
  const config = requiredConfig(key);
  const appName = `jaja-${key}-${config.projectId}`;
  const existing = getApps().find((app) => app.name === appName);
  return existing ?? initializeApp(config, appName);
}

export function getFirebaseAuth(key: FirebaseProjectKey): Auth {
  return getAuth(getFirebaseApp(key));
}

export function configuredFirebaseProjectIds(): string[] {
  return (["primary", "secondary"] as const)
    .map((key) => projectConfigs[key]().projectId)
    .filter((projectId): projectId is string => Boolean(projectId));
}
