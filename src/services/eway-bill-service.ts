
'use client';

import { Firestore, collection, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { z } from 'zod';

export const EWayBillSchema = z.object({
  billNumber: z.string(),
  vehicleNumber: z.string().min(5),
  transporterId: z.string().optional(),
  fromAddress: z.string().min(5),
  toAddress: z.string().min(5),
  invoiceId: z.string(),
  status: z.enum(['Active', 'Cancelled', 'Expired']),
  expiryDate: z.string(),
});

export type EWayBillInput = z.infer<typeof EWayBillSchema>;

export function createEWayBill(db: Firestore, userId: string, data: EWayBillInput) {
  const billsRef = collection(db, 'users', userId, 'ewaybills');
  const billData = {
    ...data,
    createdAt: serverTimestamp(),
  };

  addDoc(billsRef, billData).catch(async (err) => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: billsRef.path,
      operation: 'create',
      requestResourceData: billData,
    }));
  });
}

export function cancelEWayBill(db: Firestore, userId: string, billId: string) {
  const billRef = doc(db, 'users', userId, 'ewaybills', billId);
  updateDoc(billRef, { status: 'Cancelled' }).catch(async (err) => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: billRef.path,
      operation: 'update',
      requestResourceData: { status: 'Cancelled' },
    }));
  });
}
