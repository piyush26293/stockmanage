import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import type { Portfolio, Asset, Transaction } from '../types';

// --- Portfolios ---
export async function getPortfolios(userId: string): Promise<Portfolio[]> {
  const q = query(collection(db, 'users', userId, 'portfolios'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Portfolio, 'id'>),
    createdAt: (d.data().createdAt as Timestamp).toDate(),
    updatedAt: (d.data().updatedAt as Timestamp).toDate(),
  }));
}

export async function createPortfolio(
  userId: string,
  data: Omit<Portfolio, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<Portfolio> {
  const now = Timestamp.now();
  const ref = await addDoc(collection(db, 'users', userId, 'portfolios'), {
    ...data,
    userId,
    createdAt: now,
    updatedAt: now,
  });
  return {
    id: ref.id,
    userId,
    ...data,
    createdAt: now.toDate(),
    updatedAt: now.toDate(),
  };
}

export async function updatePortfolio(
  userId: string,
  portfolioId: string,
  data: Partial<Pick<Portfolio, 'name' | 'description'>>
): Promise<void> {
  const ref = doc(db, 'users', userId, 'portfolios', portfolioId);
  await updateDoc(ref, { ...data, updatedAt: Timestamp.now() });
}

export async function deletePortfolio(userId: string, portfolioId: string): Promise<void> {
  await deleteDoc(doc(db, 'users', userId, 'portfolios', portfolioId));
}

// --- Assets ---
export async function getAssets(userId: string, portfolioId: string): Promise<Asset[]> {
  const q = query(collection(db, 'users', userId, 'portfolios', portfolioId, 'assets'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Asset, 'id'>),
    createdAt: (d.data().createdAt as Timestamp).toDate(),
    updatedAt: (d.data().updatedAt as Timestamp).toDate(),
  }));
}

export async function createAsset(
  userId: string,
  portfolioId: string,
  data: Pick<Asset, 'name' | 'symbol'>
): Promise<Asset> {
  const now = Timestamp.now();
  const ref = await addDoc(
    collection(db, 'users', userId, 'portfolios', portfolioId, 'assets'),
    { ...data, portfolioId, createdAt: now, updatedAt: now }
  );
  return {
    id: ref.id,
    portfolioId,
    ...data,
    createdAt: now.toDate(),
    updatedAt: now.toDate(),
  };
}

export async function updateAsset(
  userId: string,
  portfolioId: string,
  assetId: string,
  data: Partial<Pick<Asset, 'name' | 'symbol'>>
): Promise<void> {
  const ref = doc(db, 'users', userId, 'portfolios', portfolioId, 'assets', assetId);
  await updateDoc(ref, { ...data, updatedAt: Timestamp.now() });
}

export async function deleteAsset(
  userId: string,
  portfolioId: string,
  assetId: string
): Promise<void> {
  await deleteDoc(doc(db, 'users', userId, 'portfolios', portfolioId, 'assets', assetId));
}

// --- Transactions ---
export async function getTransactions(
  userId: string,
  portfolioId: string
): Promise<Transaction[]> {
  const q = query(
    collection(db, 'users', userId, 'portfolios', portfolioId, 'transactions'),
    orderBy('date', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Transaction, 'id'>),
    date: (d.data().date as Timestamp).toDate(),
    createdAt: (d.data().createdAt as Timestamp).toDate(),
  }));
}

export async function createTransaction(
  userId: string,
  portfolioId: string,
  data: Omit<Transaction, 'id' | 'portfolioId' | 'createdAt'>
): Promise<Transaction> {
  const now = Timestamp.now();
  const ref = await addDoc(
    collection(db, 'users', userId, 'portfolios', portfolioId, 'transactions'),
    {
      ...data,
      portfolioId,
      date: Timestamp.fromDate(data.date),
      createdAt: now,
    }
  );
  return {
    id: ref.id,
    portfolioId,
    ...data,
    createdAt: now.toDate(),
  };
}

export async function deleteTransaction(
  userId: string,
  portfolioId: string,
  txId: string
): Promise<void> {
  await deleteDoc(
    doc(db, 'users', userId, 'portfolios', portfolioId, 'transactions', txId)
  );
}
