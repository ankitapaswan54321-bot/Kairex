"use client";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";

import { getDb } from "@/lib/firebase";
import type { AppUser, CVDocument, WalletDocument, WalletTransaction } from "@/lib/types";

export async function ensureUserRecords(input: {
  userId: string;
  username: string;
  email: string;
  photoURL?: string | null;
  provider: string;
}) {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const userRef = doc(db, "users", input.userId);
  const walletRef = doc(db, "wallets", input.userId);

  const [userSnapshot, walletSnapshot] = await Promise.all([getDoc(userRef), getDoc(walletRef)]);

  if (!userSnapshot.exists()) {
    await setDoc(userRef, {
      id: input.userId,
      username: input.username,
      email: input.email,
      photoURL: input.photoURL ?? "",
      provider: input.provider,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } satisfies AppUser);
  } else {
    await updateDoc(userRef, {
      username: input.username,
      email: input.email,
      photoURL: input.photoURL ?? "",
      provider: input.provider,
      updatedAt: new Date().toISOString()
    });
  }

  if (!walletSnapshot.exists()) {
    await setDoc(walletRef, {
      id: input.userId,
      userId: input.userId,
      balance: 0,
      currency: "USD",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    } satisfies WalletDocument);
  }
}

export async function getUserDocument(userId: string) {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const snapshot = await getDoc(doc(db, "users", userId));
  return snapshot.exists() ? (snapshot.data() as AppUser) : null;
}

export async function updateUsername(userId: string, username: string) {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  await updateDoc(doc(db, "users", userId), {
    username,
    updatedAt: new Date().toISOString()
  });
}

export async function getCVDocument(userId: string) {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const snapshot = await getDoc(doc(db, "cvs", userId));
  return snapshot.exists() ? (snapshot.data() as CVDocument) : null;
}

export async function saveCVDocument(document: Omit<CVDocument, "createdAt" | "updatedAt" | "id">) {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const cvRef = doc(db, "cvs", document.userId);
  const existing = await getDoc(cvRef);
  const createdAt =
    existing.exists() && typeof existing.data().createdAt === "string"
      ? (existing.data().createdAt as string)
      : new Date().toISOString();

  await setDoc(cvRef, {
    ...document,
    id: document.userId,
    createdAt,
    updatedAt: new Date().toISOString()
  } satisfies CVDocument);
}

export async function getPublishedCVs() {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const snapshot = await getDocs(
    query(collection(db, "cvs"), where("published", "==", true), orderBy("updatedAt", "desc"))
  );
  return snapshot.docs.map((item) => item.data() as CVDocument);
}

export async function getWalletDocument(userId: string) {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const snapshot = await getDoc(doc(db, "wallets", userId));
  return snapshot.exists() ? (snapshot.data() as WalletDocument) : null;
}

export async function addFunds(userId: string, amount: number) {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  if (amount <= 0) {
    throw new Error("Amount must be greater than zero.");
  }

  const walletRef = doc(db, "wallets", userId);
  const transactionRef = collection(db, "walletTransactions");

  await runTransaction(db, async (transaction) => {
    const walletSnapshot = await transaction.get(walletRef);
    const currentBalance = walletSnapshot.exists() ? Number(walletSnapshot.data().balance ?? 0) : 0;
    const currency = walletSnapshot.exists() ? String(walletSnapshot.data().currency ?? "USD") : "USD";

    transaction.set(
      walletRef,
      {
        id: userId,
        userId,
        balance: currentBalance + amount,
        currency,
        createdAt: walletSnapshot.exists()
          ? String(walletSnapshot.data().createdAt ?? new Date().toISOString())
          : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } satisfies WalletDocument
    );

    const created = doc(transactionRef);
    transaction.set(created, {
      id: created.id,
      userId,
      type: "fund_added",
      amount,
      currency,
      note: `Funds added to employer wallet`,
      createdAt: new Date().toISOString()
    } satisfies WalletTransaction);
  });
}

export async function getWalletTransactions(userId: string) {
  const db = getDb();
  if (!db) {
    throw new Error("Firebase is not configured.");
  }

  const snapshot = await getDocs(
    query(
      collection(db, "walletTransactions"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc"),
      limit(20)
    )
  );

  return snapshot.docs.map((item) => item.data() as WalletTransaction);
}
