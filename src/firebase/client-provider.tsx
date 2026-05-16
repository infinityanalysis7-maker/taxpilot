
'use client';

import React, { useMemo, ReactNode } from 'react';
import { getFirebaseApp, getFirebaseAuth, getFirebaseFirestore } from './config';
import { FirebaseProvider } from './provider';

/**
 * PRODUCTION-GRADE FIREBASE INITIALIZATION
 * Wraps the application and handles potential initialization failures gracefully.
 */
export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const firebaseInstances = useMemo(() => {
    try {
      const app = getFirebaseApp();
      const auth = getFirebaseAuth(app);
      const firestore = getFirebaseFirestore(app);
      return { app, auth, firestore, error: null };
    } catch (e: any) {
      console.error("Firebase Initialization Failed:", e);
      return { app: null, auth: null, firestore: null, error: e.message };
    }
  }, []);

  if (firebaseInstances.error) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-950 text-white p-10 text-center">
        <div className="w-16 h-16 bg-rose-500/20 rounded-2xl flex items-center justify-center text-rose-500 mb-6 border border-rose-500/30">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
        </div>
        <h1 className="text-2xl font-black mb-2 tracking-tighter uppercase">Mission Critical Error</h1>
        <p className="text-slate-400 max-w-md text-sm mb-8 leading-relaxed font-medium">
          The application could not connect to the cloud database. This is likely due to missing 
          <code className="text-indigo-400 bg-white/5 px-2 py-0.5 rounded ml-1">NEXT_PUBLIC_FIREBASE_API_KEY</code>.
        </p>
        <div className="bg-black/40 border border-white/5 p-6 rounded-3xl text-left w-full max-w-xl font-mono text-[10px] text-slate-500 overflow-auto">
          {firebaseInstances.error}
        </div>
      </div>
    );
  }

  return (
    <FirebaseProvider 
      app={firebaseInstances.app!} 
      auth={firebaseInstances.auth!} 
      firestore={firebaseInstances.firestore!}
    >
      {children}
    </FirebaseProvider>
  );
}
