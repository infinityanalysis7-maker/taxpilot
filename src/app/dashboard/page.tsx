
"use client"

import React, { useMemo } from 'react';
import { 
  ArrowUpRight, 
  Calendar, 
  CheckCircle2,
  TrendingUp,
  Receipt,
  Loader2,
  Zap,
  ShieldCheck,
  ChevronRight,
  Circle,
  FileText,
  Activity,
  Clock
} from 'lucide-react';
import { 
  Card, 
  CardContent,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { 
  AreaChart,
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useCollection, useDoc } from '@/firebase';
import { collection, query, orderBy, doc, limit } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import Link from 'next/link';

export default function DashboardHome() {
  const { user } = useUser();
  const db = useFirestore();

  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'invoices'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const clientsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'clients'));
  }, [db, user]);

  const activityQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'activityLog'), orderBy('timestamp', 'desc'), limit(5));
  }, [db, user]);

  const { data: invoices, loading: loadingInvoices } = useCollection(invoicesQuery);
  const { data: clients, loading: loadingClients } = useCollection(clientsQuery);
  const { data: activities, loading: loadingActivity } = useCollection(activityQuery);
  const { data: profile, loading: loadingProfile } = useDoc(useMemoFirebase(() => (db && user ? doc(db, 'users', user.uid) : null), [db, user]));

  const stats = useMemo(() => {
    if (!invoices || invoices.length === 0) return { totalSales: 0, totalGst: 0, count: 0, chartData: [] };

    const totalSales = invoices.reduce((acc, inv) => acc + (inv.amount || 0), 0);
    const totalGst = invoices.reduce((acc, inv) => acc + (inv.gstAmount || 0), 0);
    
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const grouped = invoices.reduce((acc: any, inv) => {
      const date = inv.createdAt?.seconds ? new Date(inv.createdAt.seconds * 1000) : new Date();
      const month = monthNames[date.getMonth()];
      if (!acc[month]) acc[month] = { name: month, sales: 0, tax: 0 };
      acc[month].sales += inv.amount || 0;
      acc[month].tax += inv.gstAmount || 0;
      return acc;
    }, {});

    const chartData = Object.values(grouped).slice(-7);
    return { totalSales, totalGst, count: invoices.length, chartData };
  }, [invoices]);

  const readinessSteps = [
    { label: "Configure Business Profile", done: !!profile?.businessName, href: "/dashboard/settings" },
    { label: "Verify GSTIN Identity", done: !!profile?.gstin, href: "/dashboard/settings" },
    { label: "Add First Client Entity", done: !!clients && clients.length > 0, href: "/dashboard/clients" },
    { label: "Generate Tax Invoice", done: stats.count > 0, href: "/dashboard/invoices/new" }
  ];

  const readinessScore = Math.round((readinessSteps.filter(s => s.done).length / readinessSteps.length) * 100);

  if (loadingInvoices || loadingClients || loadingProfile) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse" />
          <Loader2 className="w-12 h-12 text-indigo-400 animate-spin relative z-10" />
        </div>
        <p className="text-slate-400 font-bold uppercase tracking-[0.3em] animate-pulse">Syncing Galaxy Data</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
            Mission Active
          </Badge>
          <h1 className="text-4xl lg:text-6xl font-black tracking-tighter glow-text">
            Mission <span className="text-indigo-500">Control</span>
          </h1>
          <p className="text-slate-400 text-lg font-medium">Real-time statutory monitoring for {profile?.businessName || 'Your Business'}.</p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" className="glass-card h-14 rounded-2xl px-6 border-white/10 hover:bg-white/5">
            <Calendar className="w-5 h-5 mr-3 text-indigo-400" />
            <span className="font-bold uppercase text-[10px] tracking-widest">FY 2024-25 Node</span>
          </Button>
          <Link href="/dashboard/invoices/new">
            <Button className="h-14 rounded-2xl px-8 bg-gradient-to-r from-indigo-600 to-indigo-400 hover:scale-105 transition-all shadow-xl shadow-indigo-500/30 font-black uppercase tracking-widest">
              Transmit Invoice
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-3 glass-card p-8 neo-3d border-white/[0.05]">
           <div className="flex flex-col md:flex-row items-center gap-10">
              <div className="relative w-48 h-48 shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="96" cy="96" r="80" stroke="rgba(255,255,255,0.03)" strokeWidth="12" fill="transparent" />
                  <circle cx="96" cy="96" r="80" stroke="url(#dashGradient)" strokeWidth="12" fill="transparent" strokeDasharray={502.6} strokeDashoffset={502.6 * (1 - readinessScore / 100)} strokeLinecap="round" className="transition-all duration-1000" />
                  <defs>
                    <linearGradient id="dashGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366F1" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black tracking-tighter">{readinessScore}%</span>
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Operational</span>
                </div>
              </div>
              <div className="flex-grow space-y-6 w-full">
                <div>
                  <h3 className="text-xl font-black tracking-tight mb-1">Pre-Flight Readiness</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Mandatory nodes for regulatory compliance.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {readinessSteps.map((step, i) => (
                    <Link key={i} href={step.href}>
                      <div className={`p-4 rounded-2xl border transition-all flex items-center justify-between group cursor-pointer ${step.done ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/5 text-slate-400 hover:border-indigo-500/30'}`}>
                        <div className="flex items-center gap-3">
                          {step.done ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4 opacity-30" />}
                          <span className="text-[10px] font-black uppercase tracking-widest">{step.label}</span>
                        </div>
                        <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 translate-x-0 group-hover:translate-x-1 transition-all" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
           </div>
        </Card>

        <Card className="glass-card p-8 bg-indigo-600 border-none shadow-2xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <Zap className="w-24 h-24" />
            </div>
            <div className="relative z-10 space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Liability Analysis</h3>
              <p className="text-sm font-bold leading-relaxed">
                {stats.count > 0 
                  ? `Transmission successful. Your tax liability node for FY 24-25 is active at ₹${stats.totalGst.toLocaleString()}. Ensure all ITC nodes are scanned for optimization.`
                  : "Welcome, Pilot. Your mission orbit is currently empty. Initialize your first invoice node to begin statutory tracking."}
              </p>
              <Link href="/dashboard/ai">
                <Button className="w-full bg-white text-indigo-600 hover:bg-indigo-50 rounded-xl font-black uppercase text-[10px] tracking-widest h-12">
                  Request AI Advisory
                </Button>
              </Link>
            </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 glass-card p-8 neo-3d border-white/[0.05]">
          <div className="flex flex-row items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl font-black tracking-tight mb-1">Financial Trajectory</h3>
              <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">Net Revenue vs Statutory Output</p>
            </div>
            {stats.chartData.length > 0 && (
              <div className="flex gap-6 text-[10px] font-black uppercase tracking-widest">
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" /> Revenue</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,1)]" /> Tax</div>
              </div>
            )}
          </div>
          <div className="h-[350px]">
            {stats.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.chartData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorTax" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#38BDF8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 10, fontWeight: 'bold'}} 
                    dy={15}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 10, fontWeight: 'bold'}}
                    tickFormatter={(value) => `₹${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`}
                  />
                  <Tooltip 
                    contentStyle={{backgroundColor: 'rgba(2, 4, 10, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', backdropFilter: 'blur(20px)'}}
                    itemStyle={{fontSize: '10px', fontWeight: '900', textTransform: 'uppercase'}}
                  />
                  <Area type="monotone" dataKey="sales" stroke="#6366F1" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
                  <Area type="monotone" dataKey="tax" stroke="#38BDF8" strokeWidth={4} fillOpacity={1} fill="url(#colorTax)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4">
                <Receipt className="w-12 h-12 opacity-20" />
                <p className="text-xs font-black uppercase tracking-[0.3em]">No Transmission Detected</p>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest max-w-[200px] text-center">Charts will populate once your first mission invoice is transmitted.</p>
              </div>
            )}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="glass-card p-6 neo-3d border-white/[0.05] h-full flex flex-col">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 flex items-center gap-2">
              <Activity className="w-3 h-3 text-emerald-400" />
              Mission Activity Log
            </h3>
            <div className="flex-grow space-y-4">
              {loadingActivity ? (
                <div className="flex justify-center py-10"><Loader2 className="w-4 h-4 animate-spin text-indigo-400" /></div>
              ) : activities?.length === 0 ? (
                <div className="text-center py-10 opacity-30 text-[9px] font-black uppercase tracking-widest">No Recent Logs</div>
              ) : activities?.map((log) => (
                <div key={log.id} className="flex gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center shrink-0">
                    <Clock className="w-3 h-3 text-indigo-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[9px] font-black uppercase text-slate-300 truncate">{log.action.replace(/_/g, ' ')}</div>
                    <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                      {log.timestamp?.seconds ? new Date(log.timestamp.seconds * 1000).toLocaleTimeString() : 'Just now'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/dashboard/reports" className="mt-6">
              <Button variant="ghost" className="w-full h-10 rounded-xl text-[9px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-white/5">
                Full Audit Trail
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
