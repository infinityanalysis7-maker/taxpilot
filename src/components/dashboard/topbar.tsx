"use client"

import React from 'react';
import { Bell, Search, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useUser, useDoc, useFirestore, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function Topbar() {
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <header className="h-24 border-b border-white/5 bg-slate-950/20 backdrop-blur-3xl px-10 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-8 flex-grow max-w-2xl">
        <div className="relative w-full group">
          <div className="absolute inset-0 bg-indigo-500/5 blur-xl group-focus-within:bg-indigo-500/10 transition-all rounded-full" />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
          <Input 
            placeholder="Command Search..." 
            className="pl-12 bg-white/[0.03] border-white/10 focus-visible:ring-indigo-500/50 h-14 rounded-2xl font-bold tracking-tight text-white placeholder:text-slate-600 transition-all relative z-10"
          />
        </div>
      </div>

      <div className="flex items-center gap-8">
        {user && (
          <div className="hidden lg:flex flex-col items-end">
            <div className="flex items-center gap-2 mb-0.5">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Verified Business</div>
            </div>
            <div className="text-lg font-black text-white tracking-tighter max-w-[200px] truncate leading-none">
              {profile?.businessName || user.displayName || user.email?.split('@')[0]}
            </div>
            {profile?.gstin && (
              <div className="text-[9px] font-black font-mono text-indigo-400 uppercase tracking-widest mt-1">ID: {profile.gstin}</div>
            )}
          </div>
        )}

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="w-12 h-12 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-2xl transition-all relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-3.5 right-3.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-slate-950 shadow-[0_0_8px_rgba(99,102,241,1)]" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="p-1 hover:bg-indigo-500/10 rounded-2xl transition-all group">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-400 flex items-center justify-center font-black text-white shadow-2xl group-hover:scale-105 transition-transform">
                  {user?.email?.[0].toUpperCase() || 'U'}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 bg-slate-950/90 backdrop-blur-3xl border-white/10 text-white p-3 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <DropdownMenuLabel className="font-black text-lg p-3 tracking-tighter">Command Profile</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <Link href="/dashboard/settings">
                <DropdownMenuItem className="focus:bg-indigo-500/20 focus:text-indigo-400 rounded-2xl p-4 cursor-pointer font-bold transition-colors">
                  Entity Settings
                </DropdownMenuItem>
              </Link>
              <DropdownMenuSeparator className="bg-white/5" />
              <DropdownMenuItem 
                onClick={handleLogout}
                className="focus:bg-rose-500/20 text-rose-400 rounded-2xl p-4 cursor-pointer font-bold transition-colors"
              >
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
