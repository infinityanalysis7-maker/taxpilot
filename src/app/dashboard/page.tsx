
"use client"

import React, { useMemo, useState, useEffect } from 'react';
import { 
  Calendar, 
  CheckCircle2, 
  Receipt,
  Loader2, 
  ShieldCheck,
  ChevronRight,
  Circle,
  FileText,
  Activity,
  Clock,
  Briefcase,
  AlertCircle,
  Sparkles,
  TrendingUp,
  Info,
  Wifi,
  WifiOff,
  ArrowRight,
  IndianRupee
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useCollection, useDoc } from '@/firebase';
import { collection, query, orderBy, doc, limit } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { getFinancialYear } from '@/lib/utils';
import Link from 'next/link';

export default function DashboardHome() {
  const { user } = useUser();
  const db = useFirestore();
  const fy = getFinancialYear();
  const [mounted, setMounted] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine);
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'invoices'));
  }, [db, user]);

  const expensesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'expenses'));
  }, [db, user]);

  const payrollQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'payroll'));
  }, [db, user]);

  const eventsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'events'));
  }, [db, user]);

  const { data: invoices, loading: loadingInvoices } = useCollection(invoicesQuery);
  const { data: expenses } = useCollection(expensesQuery);
  const { data: payroll } = useCollection(payrollQuery);
  const { data: events } = useCollection(eventsQuery);
  const { data: profile, loading: loadingProfile } = useDoc(useMemoFirebase(() => (db && user ? doc(db, 'users', user.uid) : null), [db, user]));

  const stats = useMemo(() => {
    if (!invoices) return { totalSales: 0, totalGst: 0, count: 0 };
    const totalSales = invoices.reduce((acc, inv) => acc + (inv.amount || 0), 0);
    const totalGst = invoices.reduce((acc, inv) => acc + (inv.gstAmount || 0), 0);
    return { totalSales, totalGst, count: invoices.length };
  }, [invoices]);

  const complianceMetrics = useMemo(() => {
    let score = 0;
    const breakdown = [];

    // GST Filing (30 pts)
    const filedCount = events?.filter(e => e.status === 'Filed').length || 0;
    const gstPts = Math.min(30, filedCount * 10);
    score += gstPts;
    breakdown.push({ label: 'Tax Filings', score: gstPts, max: 30 });

    // Records Reconciled (20 pts)
    const invoicePts = invoices && invoices.length > 0 ? 20 : 0;
    score += invoicePts;
    breakdown.push({ label: 'Sales Records', score: invoicePts, max: 20 });

    // Expenses Ingested (20 pts)
    const expPts = expenses && expenses.length > 0 ? 20 : 0;
    score += expPts;
    breakdown.push({ label: 'Expense Tracking', score: expPts, max: 20 });

    // Payroll filed (15 pts)
    const payPts = payroll && payroll.length > 0 ? 15 : 0;
    score += payPts;
    breakdown.push({ label: 'Staff Payroll', score: payPts, max: 15 });

    // Profile (15 pts)
    const profPts = profile?.gstin ? 15 : profile?.businessName ? 10 : 0;
    score += profPts;
    breakdown.push({ label: 'Profile Complete', score: profPts, max: 15 });

    return { score, breakdown };
  }, [invoices, expenses, payroll, profile, events]);

  const scoreColor = complianceMetrics.score > 70 ? 'emerald' : complianceMetrics.score > 40 ? 'amber' : 'rose';

  if (!mounted || loadingInvoices || loadingProfile) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center space-y-6">
        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">Loading Dashboard...</p>
      </div>
    );
  }

  const greetingName = profile?.businessName || user?.displayName || user?.email?.split('@')[0] || 'Business Owner';

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="bg-indigo-500/5 text-indigo-400 border-indigo-500/10 rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase">
              Business Overview
            </Badge>
            {!isOnline && (
              <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/10 rounded-full px-3 py-0.5 text-[9px] font-black uppercase flex items-center gap-1.5">
                <WifiOff className="w-2.5 h-2.5" />
                Offline Mode Active
              </Badge>
            )}
          </div>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter text-white">
            Hello, <span className="text-indigo-500">{greetingName}</span>
          </h1>
          <p className="text-slate-400 text-sm font-medium">Monitoring your business compliance for FY {fy}.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 border border-white/5 rounded-xl px-4 py-3 flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span className="font-bold uppercase text-[10px] tracking-widest text-slate-300">Bank-Grade Protection</span>
          </div>
          <Link href="/dashboard/invoices/new">
            <Button className="bg-indigo-600 hover:bg-indigo-50 text-white rounded-xl px-6 h-12 font-bold transition-all shadow-lg shadow-indigo-600/20 text-xs uppercase tracking-widest">
              Create New Bill
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <Card className="lg:col-span-3 glass-card p-10 border-white/[0.05] relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] -z-10 group-hover:bg-indigo-500/10 transition-all duration-1000" />
           <div className="flex flex-col md:flex-row items-center gap-16">
              <div className="relative w-48 h-48 shrink-0">
                <svg className="w-full h-full transform -rotate-90 filter drop-shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                  <circle cx="96" cy="96" r="85" stroke="rgba(255,255,255,0.03)" strokeWidth="10" fill="transparent" />
                  <circle cx="96" cy="96" r="85" stroke={`url(#dashGradient-${scoreColor})`} strokeWidth="10" fill="transparent" strokeDasharray={534} strokeDashoffset={534 * (1 - complianceMetrics.score / 100)} strokeLinecap="round" className="transition-all duration-1000" />
                  <defs>
                    <linearGradient id="dashGradient-emerald" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="100%" stopColor="#34D399" />
                    </linearGradient>
                    <linearGradient id="dashGradient-amber" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#FBBF24" />
                    </linearGradient>
                    <linearGradient id="dashGradient-rose" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#F43F5E" />
                      <stop offset="100%" stopColor="#FB7185" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black tracking-tighter text-white">{complianceMetrics.score}</span>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Health</span>
                </div>
              </div>
              <div className="flex-grow space-y-8 w-full">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-black tracking-tight mb-1 text-white uppercase italic">Compliance Status</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em]">Business readiness and audit integrity.</p>
                  </div>
                  <Link href="/dashboard/compliance/penalty-calculator">
                    <Button variant="ghost" size="sm" className="h-8 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-[9px] font-black uppercase tracking-widest border border-rose-500/10">
                      Check Penalties
                    </Button>
                  </Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {complianceMetrics.breakdown.map((m, i) => (
                    <div key={i} className="space-y-2">
                       <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                         <span className="text-slate-400">{m.label}</span>
                         <span className="text-indigo-400">{m.score}/{m.max}</span>
                       </div>
                       <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                         <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(m.score/m.max)*100}%` }} />
                       </div>
                    </div>
                  ))}
                </div>
              </div>
           </div>
        </Card>

        <Card className="glass-card p-10 bg-indigo-500/[0.03] border-indigo-500/10 shadow-2xl relative overflow-hidden group">
            <div className="relative z-10 space-y-10">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-indigo-400">Next Actions</h3>
                <TrendingUp className="w-4 h-4 text-indigo-400 opacity-40" />
              </div>
              <div className="space-y-6">
                {complianceMetrics.score < 100 ? (
                  <div className="space-y-4">
                    {!profile?.gstin && (
                      <Link href="/dashboard/settings" className="flex gap-4 items-start group/task cursor-pointer">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/10 group-hover/task:bg-indigo-500 group-hover/task:text-white transition-all">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-slate-200 leading-tight uppercase tracking-widest mb-1">Finish Profile</p>
                          <p className="text-[9px] text-slate-500 font-medium leading-relaxed uppercase">Add your GSTIN to reach 100% health.</p>
                        </div>
                      </Link>
                    )}
                    {(!invoices || invoices.length === 0) && (
                      <Link href="/dashboard/invoices/new" className="flex gap-4 items-start group/task cursor-pointer">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/10 group-hover/task:bg-emerald-500 group-hover/task:text-white transition-all">
                          <Plus className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-slate-200 leading-tight uppercase tracking-widest mb-1">First Invoice</p>
                          <p className="text-[9px] text-slate-500 font-medium leading-relaxed uppercase">Generate a bill to start tracking sales.</p>
                        </div>
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Sparkles className="w-10 h-10 text-emerald-400 mx-auto mb-4 animate-pulse" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-200">Perfect Compliance</p>
                    <p className="text-[9px] text-slate-500 font-medium uppercase mt-2">All your records are up to date.</p>
                  </div>
                )}
              </div>
              <Link href="/dashboard/ai" className="block pt-6 border-t border-white/5">
                <Button className="w-full bg-indigo-600 hover:bg-indigo-50 text-white rounded-2xl font-black uppercase text-[10px] tracking-widest h-12 shadow-xl shadow-indigo-900/30">
                  Ask Your AI Assistant
                </Button>
              </Link>
            </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Sales", value: `₹${stats.totalSales.toLocaleString()}`, icon: Briefcase, color: "indigo" },
          { label: "Tax Liability", value: `₹${stats.totalGst.toLocaleString()}`, icon: IndianRupeeIcon, color: "sky" },
          { label: "Active Records", value: stats.count.toString(), icon: ShieldCheck, color: "emerald" },
          { label: "Cloud Sync", value: isOnline ? "Connected" : "Offline", icon: isOnline ? Wifi : WifiOff, color: isOnline ? "emerald" : "amber" },
        ].map((item, i) => (
          <Card key={i} className="glass-card p-8 border-white/[0.05] group hover:border-indigo-500/20 transition-all">
            <div className={`w-10 h-10 rounded-xl mb-6 flex items-center justify-center bg-${item.color}-500/10 text-${item.color}-400 shadow-inner group-hover:scale-110 transition-transform`}>
              <item.icon className="w-5 h-5" />
            </div>
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{item.label}</div>
            <div className="text-2xl font-black text-white truncate tracking-tighter italic">{item.value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

const Plus = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"/><path d="M12 5v14"/></svg>
);

const IndianRupeeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/></svg>
);
