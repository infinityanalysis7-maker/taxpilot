"use client"

import React, { useState, useMemo } from 'react';
import { Bell, Search, Sparkles, CheckCircle2, Clock, AlertTriangle, Loader2 } from 'lucide-react';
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

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userProfileRef);

  // Fetch upcoming alerts for the notification center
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

  // Functional search for invoices and clients
  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user || !searchTerm) return null;
    return query(collection(db, 'users', user.uid, 'invoices'), limit(5));
  }, [db, user, searchTerm]);

  const { data: searchResults } = useCollection(invoicesQuery);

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
            placeholder="Command Search Invoices..." 
            className="pl-12 bg-white/[0.03] border-white/10 focus-visible:ring-indigo-500/50 h-14 rounded-2xl font-bold tracking-tight text-white placeholder:text-slate-600 transition-all relative z-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          
          {searchTerm && (
            <div className="absolute top-16 left-0 w-full bg-slate-950/90 backdrop-blur-3xl border border-white/10 rounded-3xl p-4 shadow-2xl z-50">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-4 px-2">Mission Results</p>
              <div className="space-y-2">
                {searchResults?.filter(res => res.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) || res.clientName.toLowerCase().includes(searchTerm.toLowerCase())).map((res) => (
                  <Link key={res.id} href={`/dashboard/invoices/${res.id}`} onClick={() => setSearchTerm('')}>
                    <div className="p-4 rounded-2xl hover:bg-white/5 border border-transparent hover:border-white/5 transition-all flex justify-between items-center group">
                      <div>
                        <div className="text-sm font-black text-white group-hover:text-indigo-400">{res.invoiceNumber}</div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{res.clientName}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-black text-indigo-400">₹{res.amount.toLocaleString()}</div>
                      </div>
                    </div>
                  </Link>
                ))}
                {(!searchResults || searchResults.length === 0) && (
                  <div className="p-8 text-center text-[10px] font-black uppercase text-slate-600 tracking-widest">
                    No matching nodes detected
                  </div>
                )}
              </div>
            </div>
          )}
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
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="w-12 h-12 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-2xl transition-all relative group">
                <Bell className={cn("w-5 h-5", alerts && alerts.length > 0 ? "animate-bounce" : "")} />
                {alerts && alerts.length > 0 && (
                  <span className="absolute top-3.5 right-3.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-slate-950 shadow-[0_0_8px_rgba(99,102,241,1)]" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 bg-slate-950/90 backdrop-blur-3xl border-white/10 text-white p-3 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <DropdownMenuLabel className="font-black text-lg p-3 tracking-tighter">Tactical Alerts</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <div className="max-h-[300px] overflow-y-auto custom-scrollbar p-1 space-y-1">
                {alerts?.length === 0 ? (
                  <div className="p-10 text-center space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500/20 mx-auto" />
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">No Critical Threats</p>
                  </div>
                ) : alerts?.map((alert: any) => (
                  <DropdownMenuItem key={alert.id} className="focus:bg-indigo-500/10 rounded-2xl p-4 cursor-pointer flex gap-4 border border-transparent hover:border-white/5">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate">{alert.title}</div>
                      <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Due: {alert.date}</div>
                    </div>
                  </DropdownMenuItem>
                ))}
              </div>
              <DropdownMenuSeparator className="bg-white/5" />
              <Link href="/dashboard/calendar">
                <DropdownMenuItem className="focus:bg-indigo-500/20 text-indigo-400 rounded-2xl p-4 cursor-pointer font-bold text-center justify-center transition-colors uppercase text-[10px] tracking-[0.2em]">
                  View Full Roadmap
                </DropdownMenuItem>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>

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
