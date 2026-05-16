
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
  AlertCircle
} from 'lucide-react';
import { 
  Card, 
  CardContent,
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
import { getFinancialYear } from '@/lib/utils';
import Link from 'next/link';

export default function DashboardHome() {
  const { user } = useUser();
  const db = useFirestore();
  const fy = getFinancialYear();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
    { label: "Organization Details", done: !!profile?.businessName, href: "/dashboard/settings" },
    { label: "Tax Identification", done: !!profile?.gstin, href: "/dashboard/settings" },
    { label: "Client Portfolio", done: !!clients && clients.length > 0, href: "/dashboard/clients" },
    { label: "Transaction Ledger", done: stats.count > 0, href: "/dashboard/invoices/new" }
  ];

  const readinessScore = Math.round((readinessSteps.filter(s => s.done).length / readinessSteps.length) * 100);

  if (!mounted || loadingInvoices || loadingClients || loadingProfile) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center space-y-6">
        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px]">Syncing Business Intelligence...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1">
          <Badge variant="outline" className="bg-indigo-500/5 text-indigo-400 border-indigo-500/10 rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase">
            Compliance Command
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter text-white">
            Business <span className="text-indigo-500">Pulse</span>
          </h1>
          <p className="text-slate-400 text-sm font-medium">Monitoring statutory health for {profile?.businessName || 'your organization'}.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 border border-white/5 rounded-xl px-4 py-3 flex items-center gap-3">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span className="font-bold uppercase text-[10px] tracking-widest text-slate-300">FY {fy}</span>
          </div>
          <Link href="/dashboard/invoices/new">
            <Button className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-6 h-12 font-bold transition-all shadow-lg shadow-indigo-600/20 text-xs uppercase tracking-widest">
              Add Record
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-3 glass-card p-8">
           <div className="flex flex-col md:flex-row items-center gap-12">
              <div className="relative w-36 h-36 shrink-0">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="72" cy="72" r="65" stroke="rgba(255,255,255,0.03)" strokeWidth="8" fill="transparent" />
                  <circle cx="72" cy="72" r="65" stroke="url(#dashGradient)" strokeWidth="8" fill="transparent" strokeDasharray={408.4} strokeDashoffset={408.4 * (1 - readinessScore / 100)} strokeLinecap="round" className="transition-all duration-1000" />
                  <defs>
                    <linearGradient id="dashGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366F1" />
                      <stop offset="100%" stopColor="#38BDF8" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black tracking-tighter text-white">{readinessScore}%</span>
                  <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Health</span>
                </div>
              </div>
              <div className="flex-grow space-y-6 w-full">
                <div>
                  <h3 className="text-xl font-bold tracking-tight mb-1 text-white">Onboarding Checklist</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Maintain 100% profile health for accurate AI advisory.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {readinessSteps.map((step, i) => (
                    <Link key={i} href={step.href}>
                      <div className={`p-4 rounded-xl border transition-all flex items-center justify-between group cursor-pointer ${step.done ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-400' : 'bg-white/5 border-white/5 text-slate-400 hover:border-indigo-500/20'}`}>
                        <div className="flex items-center gap-3">
                          {step.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5 opacity-30" />}
                          <span className="text-[10px] font-bold uppercase tracking-widest">{step.label}</span>
                        </div>
                        <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 translate-x-0 group-hover:translate-x-1 transition-all" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
           </div>
        </Card>

        <Card className="glass-card p-8 bg-indigo-600/5 border-indigo-500/10 shadow-xl relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400">Critical Alerts</h3>
              <div className="space-y-4">
                {stats.count === 0 ? (
                  <div className="flex gap-3 items-start">
                    <AlertCircle className="w-4 h-4 text-orange-400 shrink-0" />
                    <p className="text-[11px] font-medium leading-relaxed text-slate-400">
                      No transactions detected for the current filing cycle. Start by adding your first invoice.
                    </p>
                  </div>
                ) : (
                  <div className="flex gap-3 items-start">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <p className="text-[11px] font-medium leading-relaxed text-slate-400">
                      {stats.count} transactions validated for FY {fy}. Review GSTR-1 draft in the filing center.
                    </p>
                  </div>
                )}
              </div>
              <Link href="/dashboard/ai" className="block">
                <Button className="w-full bg-indigo-600 hover:bg-indigo-50 text-white rounded-xl font-bold uppercase text-[10px] tracking-widest h-11 transition-all">
                  Consult Advisor
                </Button>
              </Link>
            </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 glass-card p-8">
          <div className="flex flex-row items-center justify-between mb-10">
            <div>
              <h3 className="text-lg font-bold tracking-tight mb-1 text-white">Financial Progression</h3>
              <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest">Revenue Tracking over time</p>
            </div>
          </div>
          <div className="h-[300px]">
            {stats.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.chartData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 9, fontWeight: 'bold'}} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 9, fontWeight: 'bold'}}
                    tickFormatter={(value) => `₹${value >= 1000 ? (value/1000).toFixed(0) + 'k' : value}`}
                  />
                  <Tooltip 
                    contentStyle={{backgroundColor: 'rgba(2, 4, 10, 0.95)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', backdropFilter: 'blur(10px)'}}
                    itemStyle={{fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase'}}
                  />
                  <Area type="monotone" dataKey="sales" stroke="#6366F1" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-3 border-2 border-dashed border-white/5 rounded-2xl">
                <Receipt className="w-8 h-8 opacity-10" />
                <p className="text-[10px] font-bold uppercase tracking-widest">Awaiting Transaction Data</p>
              </div>
            )}
          </div>
        </Card>

        <Card className="glass-card p-6 flex flex-col">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-6 flex items-center gap-2">
              <Activity className="w-3 h-3 text-indigo-400" />
              Audit Log
            </h3>
            <div className="flex-grow space-y-4">
              {loadingActivity ? (
                <div className="flex justify-center py-10"><Loader2 className="w-4 h-4 animate-spin text-indigo-500" /></div>
              ) : activities?.length === 0 ? (
                <div className="text-center py-10 opacity-30 text-[9px] font-bold uppercase tracking-widest">Log clear</div>
              ) : activities?.map((log) => (
                <div key={log.id} className="flex gap-4 p-3 rounded-xl bg-white/[0.01] border border-white/5 hover:bg-white/[0.03] transition-colors">
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/5 flex items-center justify-center shrink-0">
                    <Clock className="w-3 h-3 text-indigo-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase text-slate-300 truncate">{log.action.replace(/_/g, ' ')}</div>
                    <div className="text-[8px] text-slate-500 font-medium uppercase tracking-widest mt-0.5">
                      {log.timestamp?.seconds ? new Date(log.timestamp.seconds * 1000).toLocaleTimeString() : 'Just now'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/dashboard/reports" className="mt-6">
              <Button variant="ghost" className="w-full h-10 rounded-xl text-[9px] font-bold uppercase tracking-widest text-slate-500 hover:text-white hover:bg-white/5 transition-all">
                View Full Audit
              </Button>
            </Link>
          </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Gross Sales", value: `₹${stats.totalSales.toLocaleString()}`, icon: Briefcase, color: "indigo" },
          { label: "Tax Liability", value: `₹${stats.totalGst.toLocaleString()}`, icon: FileText, color: "sky" },
          { label: "Active Records", value: stats.count.toString(), icon: ShieldCheck, color: "emerald" },
          { label: "Entities Managed", value: clients?.length.toString() || "0", icon: Briefcase, color: "purple" },
        ].map((item, i) => (
          <Card key={i} className="glass-card p-6">
            <div className={`w-9 h-9 rounded-xl mb-4 flex items-center justify-center bg-${item.color}-500/10 text-${item.color}-400 shadow-inner`}>
              <item.icon className="w-4 h-4" />
            </div>
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{item.label}</div>
            <div className="text-xl font-bold text-white truncate tracking-tighter">{item.value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
