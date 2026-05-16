'use client';

import { Firestore, collection, addDoc, serverTimestamp, doc, deleteDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';
import { z } from 'zod';

export const ExpenseSchema = z.object({
  merchantName: z.string().min(1),
  merchantGstin: z.string().optional(),
  date: z.string(),
  totalAmount: z.number().positive(),
  gstAmount: z.number().nonnegative(),
  category: z.string(),
  description: z.string().optional(),
});

export type ExpenseInput = z.infer<typeof ExpenseSchema>;

export function createExpense(db: Firestore, userId: string, data: ExpenseInput) {
  const expensesRef = collection(db, 'users', userId, 'expenses');
  const expenseData = {
    ...data,
    createdAt: serverTimestamp(),
  };

  addDoc(expensesRef, expenseData).catch(async (err) => {
    const permissionError = new FirestorePermissionError({
      path: expensesRef.path,
      operation: 'create',
      requestResourceData: expenseData,
    } satisfies SecurityRuleContext);
    errorEmitter.emit('permission-error', permissionError);
  });
}

export function deleteExpense(db: Firestore, userId: string, expenseId: string) {
  const expenseRef = doc(db, 'users', userId, 'expenses', expenseId);
  deleteDoc(expenseRef).catch(async (err) => {
    const permissionError = new FirestorePermissionError({
      path: expenseRef.path,
      operation: 'delete',
    } satisfies SecurityRuleContext);
    errorEmitter.emit('permission-error', permissionError);
  });
}
