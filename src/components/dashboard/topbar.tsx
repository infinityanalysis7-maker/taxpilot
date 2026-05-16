
"use client"

import React from 'react';
import { Bell, Search, Info } from 'lucide-react';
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
    <header className="h-16 border-b border-white/5 bg-[#0F172A]/80 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-6 flex-grow max-w-xl">
        <div className="relative w-full group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
          <Input 
            placeholder="Search invoices, clients, or tax laws..." 
            className="pl-10 bg-slate-900/50 border-white/5 focus-visible:ring-indigo-500 h-10 rounded-xl"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <div className="hidden lg:flex flex-col items-end mr-4">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Business Profile</div>
            <div className="text-sm font-bold text-white truncate max-w-[200px]">
              {profile?.businessName || user.displayName || user.email?.split('@')[0]}
            </div>
            {profile?.gstin && (
              <div className="text-[10px] font-mono text-indigo-400">GSTIN: {profile.gstin}</div>
            )}
          </div>
        )}

        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-white/5 rounded-full relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#0F172A]" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="p-1 hover:bg-white/5 rounded-full transition-all">
              <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
                {user?.email?.[0].toUpperCase() || 'U'}
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-white/10 text-white p-2 rounded-2xl shadow-2xl">
            <DropdownMenuLabel className="font-bold text-lg">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/5" />
            <Link href="/dashboard/settings">
              <DropdownMenuItem className="focus:bg-indigo-500/20 focus:text-indigo-400 rounded-xl p-3 cursor-pointer">
                Business Settings
              </DropdownMenuItem>
            </Link>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem 
              onClick={handleLogout}
              className="focus:bg-rose-500/20 text-rose-400 rounded-xl p-3 cursor-pointer"
            >
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
