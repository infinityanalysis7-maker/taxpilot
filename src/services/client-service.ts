'use client';

import { Firestore, collection, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { z } from 'zod';

export const ClientSchema = z.object({
  name: z.string().min(1),
  gstin: z.string().length(15).optional().or(z.literal('')),
  email: z.string().email(),
  type: z.string(),
  complianceStatus: z.enum(['Healthy', 'At Risk', 'Critical']),
});

export type ClientInput = z.infer<typeof ClientSchema>;

export function addClientNode(db: Firestore, userId: string, data: ClientInput) {
  const clientsRef = collection(db, 'users', userId, 'clients');
  const clientData = {
    ...data,
    createdAt: serverTimestamp(),
  };

  addDoc(clientsRef, clientData).catch(async (err) => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: clientsRef.path,
      operation: 'create',
      requestResourceData: clientData,
    }));
  });
}

export function deleteClientNode(db: Firestore, userId: string, clientId: string) {
  const clientRef = doc(db, 'users', userId, 'clients', clientId);
  deleteDoc(clientRef).catch(async (err) => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: clientRef.path,
      operation: 'delete',
    }));
  });
}
