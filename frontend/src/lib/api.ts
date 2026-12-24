"use client";

import type { User } from "firebase/auth";
import { getIdToken } from "firebase/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_JAJA_API_BASE_URL?.replace(/\\/$/, "");

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export async function authenticatedFetch(
  path: string,
  user: User,
  init: RequestInit = {},
): Promise<Response> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_JAJA_API_BASE_URL is not configured.");
  }

  const token = await getIdToken(user);
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(
    `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`,
    { ...init, headers, cache: "no-store" },
  );

  if (!response.ok) {
    throw new ApiError(`JAJa API request failed with status ${response.status}.`, response.status);
  }
  return response;
}

export async function getCurrentJaJaIdentity(user: User): Promise<{
  uid: string;
  firebase_project_id: string;
  identity_key: string;
}> {
  const response = await authenticatedFetch("/api/v1/auth/me", user);
  return response.json();
}
