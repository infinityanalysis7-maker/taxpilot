'use client';

import { Firestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';
import { z } from 'zod';

export const UserProfileSchema = z.object({
  businessName: z.string().min(3),
  gstin: z.string().length(15).optional().or(z.literal('')),
  email: z.string().email(),
  phone: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
});

export type UserProfileInput = z.infer<typeof UserProfileSchema>;

export function updateUserProfile(db: Firestore, userId: string, data: UserProfileInput) {
  const userRef = doc(db, 'users', userId);
  const profileData = {
    ...data,
    updatedAt: serverTimestamp(),
  };

  setDoc(userRef, profileData, { merge: true }).catch(async (err) => {
    const permissionError = new FirestorePermissionError({
      path: userRef.path,
      operation: 'update',
      requestResourceData: profileData,
    } satisfies SecurityRuleContext);
    errorEmitter.emit('permission-error', permissionError);
  });
}
