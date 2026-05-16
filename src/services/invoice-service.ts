'use client';

import { Firestore, collection, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';
import { z } from 'zod';

export const InvoiceSchema = z.object({
  invoiceNumber: z.string().min(1),
  clientName: z.string().min(3),
  clientGstin: z.string().length(15).optional().or(z.literal('')),
  date: z.string(),
  amount: z.number().positive(),
  gstAmount: z.number().nonnegative(),
  gstRate: z.number().nonnegative(),
  hsnCode: z.string().optional(),
  status: z.enum(['Paid', 'Overdue', 'Sent', 'Draft']),
  description: z.string().min(5),
});

export type InvoiceInput = z.infer<typeof InvoiceSchema>;

export function createInvoice(db: Firestore, userId: string, data: InvoiceInput) {
  const invoicesRef = collection(db, 'users', userId, 'invoices');
  const invoiceData = {
    ...data,
    createdAt: serverTimestamp(),
  };

  addDoc(invoicesRef, invoiceData).catch(async (err) => {
    const permissionError = new FirestorePermissionError({
      path: invoicesRef.path,
      operation: 'create',
      requestResourceData: invoiceData,
    } satisfies SecurityRuleContext);
    errorEmitter.emit('permission-error', permissionError);
  });
}

export function updateInvoiceStatus(db: Firestore, userId: string, invoiceId: string, status: string) {
  const invoiceRef = doc(db, 'users', userId, 'invoices', invoiceId);
  updateDoc(invoiceRef, { status }).catch(async (err) => {
    const permissionError = new FirestorePermissionError({
      path: invoiceRef.path,
      operation: 'update',
      requestResourceData: { status },
    } satisfies SecurityRuleContext);
    errorEmitter.emit('permission-error', permissionError);
  });
}

export function deleteInvoice(db: Firestore, userId: string, invoiceId: string) {
  const invoiceRef = doc(db, 'users', userId, 'invoices', invoiceId);
  deleteDoc(invoiceRef).catch(async (err) => {
    const permissionError = new FirestorePermissionError({
      path: invoiceRef.path,
      operation: 'delete',
    } satisfies SecurityRuleContext);
    errorEmitter.emit('permission-error', permissionError);
  });
}
