"use client";

import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID ?? "",
};

let appCheckInitialized = false;

function ensureAppCheck(app: FirebaseApp): void {
  if (appCheckInitialized || typeof window === "undefined") return;
  appCheckInitialized = true;

  const siteKey = process.env.NEXT_PUBLIC_APPCHECK_SITE_KEY;
  if (!siteKey) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[App Check] NEXT_PUBLIC_APPCHECK_SITE_KEY belum diset.");
    }
    return;
  }

  if (process.env.NEXT_PUBLIC_APPCHECK_DEBUG === "1" && window.location.hostname === "localhost") {
    (globalThis as typeof globalThis & { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }

  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
  } catch (error) {
    console.warn("[App Check] gagal inisialisasi:", error);
  }
}

export function getFirebaseApp(): FirebaseApp {
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  ensureAppCheck(app);
  return app;
}

export function getDb(): Firestore {
  return getFirestore(getFirebaseApp());
}

export function getAuthClient(): Auth {
  return getAuth(getFirebaseApp());
}
