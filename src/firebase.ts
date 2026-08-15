import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  DocumentData,
  QuerySnapshot,
} from 'firebase/firestore';
import { Contract, PaymentRecord, BchLog } from './types';

export const firebaseConfig = {
  apiKey: "AIzaSyA8T7x4PhVreNMuHs_0w9oVnDZlychFteI",
  authDomain: "cvb-nghiem-thu---thanh-toan.firebaseapp.com",
  projectId: "cvb-nghiem-thu---thanh-toan",
  storageBucket: "cvb-nghiem-thu---thanh-toan.firebasestorage.app",
  messagingSenderId: "528588469568",
  appId: "1:528588469568:web:a259bd8ae64b14df7af6a5",
  measurementId: "G-SGQ605J9R9"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);

// Firestore Collection Names
export const COLLECTIONS = {
  CONTRACTS: 'contracts',
  PAYMENTS: 'payments',
  BCH_LOGS: 'bch_logs',
};

// ==================== REAL-TIME SUBSCRIPTIONS ====================

export function subscribeToContracts(
  onSuccess: (contracts: Contract[]) => void,
  onError?: (err: Error) => void
) {
  const q = collection(db, COLLECTIONS.CONTRACTS);
  return onSnapshot(
    q,
    (snapshot: QuerySnapshot<DocumentData>) => {
      const list: Contract[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...(docSnap.data() as Omit<Contract, 'id'>) });
      });
      // Sort contracts by start date or code
      list.sort((a, b) => b.startDate.localeCompare(a.startDate));
      onSuccess(list);
    },
    (error) => {
      console.error('Firebase Contracts subscription error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeToPayments(
  onSuccess: (payments: PaymentRecord[]) => void,
  onError?: (err: Error) => void
) {
  const q = collection(db, COLLECTIONS.PAYMENTS);
  return onSnapshot(
    q,
    (snapshot: QuerySnapshot<DocumentData>) => {
      const list: PaymentRecord[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...(docSnap.data() as Omit<PaymentRecord, 'id'>) });
      });
      list.sort((a, b) => b.requestDate.localeCompare(a.requestDate));
      onSuccess(list);
    },
    (error) => {
      console.error('Firebase Payments subscription error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeToBchLogs(
  onSuccess: (logs: BchLog[]) => void,
  onError?: (err: Error) => void
) {
  const q = collection(db, COLLECTIONS.BCH_LOGS);
  return onSnapshot(
    q,
    (snapshot: QuerySnapshot<DocumentData>) => {
      const list: BchLog[] = [];
      snapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...(docSnap.data() as Omit<BchLog, 'id'>) });
      });
      list.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      onSuccess(list);
    },
    (error) => {
      console.error('Firebase Logs subscription error:', error);
      if (onError) onError(error);
    }
  );
}

// ==================== SANITIZATION HELPER ====================

/**
 * Firestore throws errors on `undefined` values in objects or arrays.
 * This helper recursively removes `undefined` properties or converts them cleanly.
 */
export function sanitizeForFirestore<T>(data: T): T {
  if (data === null || data === undefined) {
    return null as any;
  }
  if (Array.isArray(data)) {
    return data.map((item) => sanitizeForFirestore(item)) as any;
  }
  if (typeof data === 'object' && !(data instanceof Date)) {
    const sanitized: Record<string, any> = {};
    for (const [key, value] of Object.entries(data as Record<string, any>)) {
      if (value !== undefined) {
        sanitized[key] = sanitizeForFirestore(value);
      }
    }
    return sanitized as T;
  }
  return data;
}

// ==================== FIRESTORE CRUD OPERATIONS ====================

export async function addContractToFirebase(contract: Contract): Promise<void> {
  const contractDocRef = doc(db, COLLECTIONS.CONTRACTS, contract.id);
  await setDoc(contractDocRef, sanitizeForFirestore(contract));
}

export async function updateContractInFirebase(contract: Contract): Promise<void> {
  const contractDocRef = doc(db, COLLECTIONS.CONTRACTS, contract.id);
  await setDoc(contractDocRef, sanitizeForFirestore(contract), { merge: true });
}

export async function deleteContractFromFirebase(contractId: string): Promise<void> {
  const contractDocRef = doc(db, COLLECTIONS.CONTRACTS, contractId);
  await deleteDoc(contractDocRef);
}

export async function addPaymentToFirebase(payment: PaymentRecord): Promise<void> {
  const paymentDocRef = doc(db, COLLECTIONS.PAYMENTS, payment.id);
  await setDoc(paymentDocRef, sanitizeForFirestore(payment));
}

export async function updatePaymentInFirebase(
  paymentId: string,
  data: Partial<PaymentRecord>
): Promise<void> {
  const paymentDocRef = doc(db, COLLECTIONS.PAYMENTS, paymentId);
  await updateDoc(paymentDocRef, sanitizeForFirestore(data));
}

export async function addBchLogToFirebase(log: BchLog): Promise<void> {
  const logDocRef = doc(db, COLLECTIONS.BCH_LOGS, log.id);
  await setDoc(logDocRef, sanitizeForFirestore(log));
}

// ==================== AUTO-SEEDING FOR FIRST TIME SETUP ====================

export async function seedFirebaseIfEmpty(
  initialContracts: Contract[],
  initialPayments: PaymentRecord[],
  initialLogs: BchLog[]
): Promise<boolean> {
  try {
    const contractsSnap = await getDocs(collection(db, COLLECTIONS.CONTRACTS));
    if (contractsSnap.empty) {
      console.log('Firebase is empty, initializing seed data...');
      const batch = writeBatch(db);

      initialContracts.forEach((contract) => {
        const ref = doc(db, COLLECTIONS.CONTRACTS, contract.id);
        batch.set(ref, sanitizeForFirestore(contract));
      });

      initialPayments.forEach((payment) => {
        const ref = doc(db, COLLECTIONS.PAYMENTS, payment.id);
        batch.set(ref, sanitizeForFirestore(payment));
      });

      initialLogs.forEach((log) => {
        const ref = doc(db, COLLECTIONS.BCH_LOGS, log.id);
        batch.set(ref, sanitizeForFirestore(log));
      });

      await batch.commit();
      console.log('Firebase seed data initialized successfully!');
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error checking or seeding Firebase:', error);
    return false;
  }
}
