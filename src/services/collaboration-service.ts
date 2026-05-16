
'use client';

import { Firestore, doc, setDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';
import { z } from 'zod';

export const CollaboratorSchema = z.object({
  email: z.string().email(),
  role: z.enum(['auditor', 'admin']),
  name: z.string().optional(),
});

export type CollaboratorInput = z.infer<typeof CollaboratorSchema>;

export function inviteCollaborator(db: Firestore, userId: string, data: CollaboratorInput) {
  // Use email as ID for rules check ease
  const colRef = doc(db, 'users', userId, 'collaborators', data.email);
  const inviteData = {
    ...data,
    status: 'pending',
    invitedAt: serverTimestamp(),
  };

  setDoc(colRef, inviteData).catch(async (err) => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: colRef.path,
      operation: 'write',
      requestResourceData: inviteData,
    } satisfies SecurityRuleContext));
  });
}

export function removeCollaborator(db: Firestore, userId: string, email: string) {
  const colRef = doc(db, 'users', userId, 'collaborators', email);
  deleteDoc(colRef).catch(async (err) => {
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: colRef.path,
      operation: 'delete',
    } satisfies SecurityRuleContext));
  });
}
