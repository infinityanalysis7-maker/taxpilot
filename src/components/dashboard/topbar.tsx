"use client"

import React, { useState } from 'react';
import { Bell, Search, Sparkles, CheckCircle2, Clock } from 'lucide-react';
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
    <header className="h-20 border-b border-white/5 bg-slate-950/40 backdrop-blur-2xl px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-6 flex-grow max-w-xl">
        <div className="relative w-full group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
          <Input 
            placeholder="Search records..." 
            className="pl-12 bg-white/[0.02] border-white/5 focus-visible:ring-indigo-500/30 h-11 rounded-xl text-sm text-white placeholder:text-slate-600 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          
          {searchTerm && (
            <div className="absolute top-14 left-0 w-full bg-slate-900 border border-white/10 rounded-2xl p-4 shadow-2xl z-50">
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-3 px-2">Matches Found</p>
              <div className="space-y-1">
                {searchResults?.filter(res => res.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) || res.clientName.toLowerCase().includes(searchTerm.toLowerCase())).map((res) => (
                  <Link key={res.id} href={`/dashboard/invoices/${res.id}`} onClick={() => setSearchTerm('')}>
                    <div className="p-3 rounded-xl hover:bg-white/5 transition-all flex justify-between items-center group">
                      <div>
                        <div className="text-[13px] font-bold text-slate-200 group-hover:text-indigo-400">{res.invoiceNumber}</div>
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{res.clientName}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[11px] font-bold text-indigo-400">₹{res.amount.toLocaleString()}</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-6">
        {user && (
          <div className="hidden lg:flex flex-col items-end">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Sparkles className="w-2.5 h-2.5 text-indigo-400" />
              <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Verified Account</div>
            </div>
            <div className="text-sm font-bold text-slate-200 max-w-[180px] truncate leading-none">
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
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-slate-950" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 bg-slate-900 border-white/10 text-white p-2 rounded-2xl shadow-2xl">
              <DropdownMenuLabel className="font-bold text-sm p-3 tracking-tight">System Alerts</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <div className="max-h-[250px] overflow-y-auto custom-scrollbar p-1">
                {alerts?.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <CheckCircle2 className="w-6 h-6 text-emerald-500/10 mx-auto" />
                    <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">No critical tasks</p>
                  </div>
                ) : alerts?.map((alert: any) => (
                  <DropdownMenuItem key={alert.id} className="focus:bg-white/5 rounded-xl p-3 cursor-pointer flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/5 flex items-center justify-center shrink-0">
                      <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold truncate text-slate-200">{alert.title}</div>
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
                <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white text-xs shadow-lg">
                  {user?.email?.[0].toUpperCase() || 'U'}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-white/10 text-white p-2 rounded-2xl shadow-2xl">
              <DropdownMenuLabel className="font-bold text-sm p-3 tracking-tight">Organization Profile</DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/5" />
              <Link href="/dashboard/settings">
                <DropdownMenuItem className="focus:bg-white/5 rounded-xl p-3 cursor-pointer text-xs font-bold">
                  Settings
                </DropdownMenuItem>
              </Link>
              <DropdownMenuItem 
                onClick={handleLogout}
                className="focus:bg-rose-500/10 text-rose-400 rounded-xl p-3 cursor-pointer text-xs font-bold"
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