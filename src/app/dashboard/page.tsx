"use client"

import React, { useMemo } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  AlertCircle, 
  CheckCircle2,
  TrendingUp,
  Receipt,
  Loader2,
  Zap,
  Star
} from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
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
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import Link from 'next/link';

export default function DashboardHome() {
  const { user } = useUser();
  const db = useFirestore();

  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'invoices'),
      orderBy('createdAt', 'desc')
    );
  }, [db, user]);

  const { data: invoices, loading } = useCollection(invoicesQuery);

  const stats = useMemo(() => {
    if (!invoices) return { totalSales: 0, totalGst: 0, count: 0, chartData: [] };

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

  if (loading) {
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
      {/* Dynamic Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
            System Online
          </Badge>
          <h1 className="text-4xl lg:text-6xl font-black tracking-tighter glow-text">
            Mission <span className="text-indigo-500">Overview</span>
          </h1>
          <p className="text-slate-400 text-lg font-medium">Monitoring your Indian tax orbit with precision.</p>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="outline" className="glass-card h-14 rounded-2xl px-6 border-white/10 hover:bg-white/5">
            <Calendar className="w-5 h-5 mr-3 text-indigo-400" />
            <span className="font-bold">FY 2024-25</span>
          </Button>
          <Link href="/dashboard/invoices/new">
            <Button className="h-14 rounded-2xl px-8 bg-gradient-to-r from-indigo-600 to-indigo-400 hover:scale-105 transition-all shadow-xl shadow-indigo-500/30 font-black uppercase tracking-widest">
              New Invoice
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Holograms */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Revenue", value: `₹${stats.totalSales.toLocaleString()}`, change: "+12.4%", icon: Zap, color: "indigo" },
          { label: "Tax Liability", value: `₹${stats.totalGst.toLocaleString()}`, change: "Payable", icon: Star, color: "sky" },
          { label: "Entity Health", value: "98.2%", change: "Healthy", icon: CheckCircle2, color: "emerald" },
          { label: "Active Nodes", value: stats.count.toString(), change: "Syncing", icon: TrendingUp, color: "purple" },
        ].map((stat, i) => (
          <Card key={i} className="glass-card p-6 relative overflow-hidden group neo-3d">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-${stat.color}-500/10 blur-[50px] transition-all group-hover:scale-150`} />
            <div className="flex items-center justify-between mb-6">
              <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-500/10 flex items-center justify-center text-${stat.color}-400 shadow-inner`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <Badge variant="outline" className="border-white/5 bg-white/5 text-[10px] font-bold">
                {stat.change}
              </Badge>
            </div>
            <div className="space-y-1">
              <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.label}</div>
              <div className="text-3xl font-black tracking-tighter">{stat.value}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Main Control Center */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 glass-card p-8 neo-3d">
          <div className="flex flex-row items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl font-black tracking-tight mb-1">Financial Trajectory</h3>
              <p className="text-slate-500 text-sm font-medium uppercase tracking-widest">Revenue vs Tax Correlation</p>
            </div>
            <div className="flex gap-6 text-[10px] font-black uppercase tracking-widest">
              <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" /> Revenue</div>
              <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,1)]" /> Tax</div>
            </div>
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
              </div>
            )}
          </div>
        </Card>

        <Card className="glass-card p-8 flex flex-col items-center justify-center neo-3d">
          <div className="mb-6 text-center">
            <h3 className="text-xl font-black mb-1">Compliance Shield</h3>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Global Integrity Score</p>
          </div>
          <div className="relative w-56 h-56 mb-10">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="112" cy="112" r="95" stroke="rgba(255,255,255,0.03)" strokeWidth="16" fill="transparent" />
              <circle cx="112" cy="112" r="95" stroke="url(#scoreGradient)" strokeWidth="16" fill="transparent" strokeDasharray={596.6} strokeDashoffset={596.6 * (1 - (stats.count > 0 ? 0.95 : 0.2))} strokeLinecap="round" className="drop-shadow-[0_0_15px_rgba(129,140,248,0.5)] transition-all duration-1000" />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-6xl font-black tracking-tighter glow-text">{stats.count > 0 ? 95 : 20}</span>
              <span className="text-[10px] font-black text-indigo-400 tracking-[0.2em] uppercase">Operational</span>
            </div>
          </div>
          <div className="w-full space-y-3">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/5">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Data Integrity</span>
              <span className="text-xs font-black text-emerald-400">OPTIMAL</span>
            </div>
            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/5">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Network Status</span>
              <span className="text-xs font-black text-indigo-400">ENCRYPTED</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
