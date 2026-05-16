
"use client"

import React, { useState, useEffect } from 'react';
import { Bell, Search, Sparkles, CheckCircle2, Clock, Wifi, WifiOff, ShieldCheck } from 'lucide-react';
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
import { useUser, useDoc, useFirestore, useAuth, useCollection } from '@/firebase';
import { doc, collection, query, where, orderBy, limit } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function Topbar() {
  const { user } = useUser();
  const db = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  const alertsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'events'),
      where('status', '==', 'Pending'),
      orderBy('date', 'asc'),
      limit(5)
    );
  }, [db, user]);

  const { data: alerts } = useCollection(alertsQuery);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  return (
    <header className="h-20 border-b border-white/5 bg-slate-950/40 backdrop-blur-2xl px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-6 flex-grow max-w-xl">
        <div className="relative w-full group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
          <Input 
            placeholder="Search statutory records..." 
            className="pl-12 bg-white/[0.02] border-white/5 focus-visible:ring-indigo-500/30 h-11 rounded-xl text-sm text-white placeholder:text-slate-600 transition-all font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* SYNC STATUS */}
        <div className="hidden sm:flex items-center gap-4 px-4 py-2 bg-white/[0.02] rounded-xl border border-white/5">
          <div className="flex items-center gap-2">
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span className={cn("text-[9px] font-black uppercase tracking-widest", isOnline ? "text-emerald-500/60" : "text-amber-500/60")}>
              {isOnline ? "Cloud Connected" : "Local Queue"}
            </span>
          </div>
          <div className="w-px h-3 bg-white/10" />
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[9px] font-black text-indigo-400/60 uppercase tracking-widest">Encrypted</span>
          </div>
        </div>

        {user && (
          <div className="hidden lg:flex flex-col items-end">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Sparkles className="w-2.5 h-2.5 text-indigo-400" />
              <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Professional Account</div>
            </div>
            <div className="text-sm font-bold text-slate-200 max-w-[180px] truncate leading-none italic">
              {profile?.businessName || user.displayName || user.email?.split('@')[0]}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="w-10 h-10 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/5 rounded-xl transition-all relative">
                <Bell className="w-4 h-4" />
                {alerts && alerts.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-slate-950 animate-pulse" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 bg-slate-900 border-white/10 text-white p-2 rounded-2xl shadow-2xl">
              <DropdownMenuLabel className="font-bold text-sm p-3 tracking-tight">Compliance Alerts</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <div className="max-h-[250px] overflow-y-auto custom-scrollbar p-1">
                {alerts?.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500/10 mx-auto" />
                    <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">No pending tasks</p>
                  </div>
                ) : alerts?.map((alert: any) => (
                  <DropdownMenuItem key={alert.id} className="focus:bg-white/5 rounded-xl p-3 cursor-pointer flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/5 flex items-center justify-center shrink-0">
                      <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold truncate text-slate-200 uppercase">{alert.title}</div>
                      <div className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">Due: {alert.date}</div>
                    </div>
                  </DropdownMenuItem>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="p-0.5 hover:bg-indigo-500/5 rounded-xl transition-all group">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-black text-white text-xs shadow-lg shadow-indigo-900/30 italic">
                  {user?.email?.[0].toUpperCase() || 'U'}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-white/10 text-white p-2 rounded-2xl shadow-2xl">
              <DropdownMenuLabel className="font-bold text-sm p-3 tracking-tight">Organization Profile</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <Link href="/dashboard/settings">
                <DropdownMenuItem className="focus:bg-white/5 rounded-xl p-3 cursor-pointer text-xs font-bold uppercase tracking-widest">
                  Settings
                </DropdownMenuItem>
              </Link>
              <Link href="/trust">
                <DropdownMenuItem className="focus:bg-emerald-500/10 text-emerald-400 rounded-xl p-3 cursor-pointer text-xs font-bold uppercase tracking-widest">
                  Privacy Pledge
                </DropdownMenuItem>
              </Link>
              <DropdownMenuSeparator className="bg-white/5" />
              <DropdownMenuItem 
                onClick={handleLogout}
                className="focus:bg-rose-500/10 text-rose-400 rounded-xl p-3 cursor-pointer text-xs font-bold uppercase tracking-widest"
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
