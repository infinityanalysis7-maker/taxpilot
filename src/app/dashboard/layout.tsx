
"use client";

import React, { useEffect } from 'react';
import { Sidebar } from '@/components/dashboard/sidebar';
import { Topbar } from '@/components/dashboard/topbar';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useUser();
  const router = useRouter();

  // SECURE AUTH GUARD: Protects all sub-routes of /dashboard
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center dreamy-bg text-white">
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse" />
          <Loader2 className="w-16 h-16 text-indigo-400 animate-spin relative z-10" />
        </div>
        <div className="space-y-1 text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 animate-pulse">Authorizing Mission Node...</p>
          <p className="text-[9px] font-bold uppercase tracking-widest text-indigo-400/50">Secure Protocol v1.2</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen dreamy-bg text-white font-body selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Dynamic Background Blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-sky-600/10 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '2s' }} />
      
      <Sidebar />
      <div className="flex flex-col flex-grow overflow-hidden relative z-10">
        <Topbar />
        <main className="flex-grow overflow-y-auto p-4 lg:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
