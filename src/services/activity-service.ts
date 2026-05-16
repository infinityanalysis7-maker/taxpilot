
'use client';

import { Firestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * Activity Log Service
 * Responsible for the system-wide audit trail.
 */
export const logActivity = (
  db: Firestore,
  userId: string,
  action: string,
  metadata: Record<string, any> = {}
) => {
  const logRef = collection(db, 'users', userId, 'activityLog');
  const logData = {
    userId,
    action,
    metadata,
    timestamp: serverTimestamp(),
  };

  addDoc(logRef, logData).catch((err) => {
    // Audit logs should not block UI but failures must be captured
    errorEmitter.emit('permission-error', new FirestorePermissionError({
      path: logRef.path,
      operation: 'create',
      requestResourceData: logData
    }));
  });
};
