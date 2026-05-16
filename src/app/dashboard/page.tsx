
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
  Loader2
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
import { collection, query, orderBy, limit } from 'firebase/firestore';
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

  // Derived Statistics
  const stats = useMemo(() => {
    if (!invoices) return { totalSales: 0, totalGst: 0, count: 0, chartData: [] };

    const totalSales = invoices.reduce((acc, inv) => acc + (inv.amount || 0), 0);
    const totalGst = invoices.reduce((acc, inv) => acc + (inv.gstAmount || 0), 0);
    
    // Group by month for chart
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const grouped = invoices.reduce((acc: any, inv) => {
      const date = inv.createdAt?.seconds ? new Date(inv.createdAt.seconds * 1000) : new Date();
      const month = monthNames[date.getMonth()];
      if (!acc[month]) acc[month] = { name: month, sales: 0, tax: 0 };
      acc[month].sales += inv.amount || 0;
      acc[month].tax += inv.gstAmount || 0;
      return acc;
    }, {});

    const chartData = Object.values(grouped).slice(-7); // Last 7 months with data

    return { totalSales, totalGst, count: invoices.length, chartData };
  }, [invoices]);

  const recentInvoices = invoices?.slice(0, 4) || [];

  if (loading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
        <p className="text-slate-400 font-medium">Analyzing your financial data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Financial Overview</h1>
          <p className="text-slate-400">Welcome back. Here's your real-time compliance status.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="bg-slate-900 border-white/5 hover:bg-white/5 rounded-xl h-12">
            <Calendar className="w-4 h-4 mr-2" />
            FY 2024-25
          </Button>
          <Link href="/dashboard/invoices/new">
            <Button className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-6 h-12 shadow-lg shadow-indigo-500/20">
              New Invoice
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Sales", value: `₹${stats.totalSales.toLocaleString()}`, change: "Real-time", positive: true, icon: TrendingUp, color: "indigo" },
          { label: "GST Liability", value: `₹${stats.totalGst.toLocaleString()}`, change: "Payable", positive: false, icon: Receipt, color: "rose" },
          { label: "Active Invoices", value: stats.count.toString(), change: "Total records", positive: true, icon: CheckCircle2, color: "emerald" },
          { label: "Compliance Tasks", value: "3 Tasks", change: "Due in 5 days", positive: false, icon: AlertCircle, color: "orange" },
        ].map((stat, i) => (
          <Card key={i} className="bg-slate-900 border-white/5 hover:border-white/10 transition-all group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${
                  stat.color === 'indigo' ? 'bg-indigo-500/10 text-indigo-400' :
                  stat.color === 'rose' ? 'bg-rose-500/10 text-rose-400' :
                  stat.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-400' :
                  'bg-orange-500/10 text-orange-400'
                }`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <Badge variant="outline" className={`border-none ${stat.positive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                  {stat.positive ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
                  {stat.change}
                </Badge>
              </div>
              <div className="text-sm font-medium text-slate-500 mb-1">{stat.label}</div>
              <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-slate-900 border-white/5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Sales & Tax Trends</CardTitle>
              <CardDescription className="text-slate-500">Monthly progression of revenue vs. tax liability</CardDescription>
            </div>
            <div className="flex gap-4 text-xs font-semibold">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-indigo-500" /> Sales</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-sky-400" /> Tax</div>
            </div>
          </CardHeader>
          <CardContent className="h-[350px] pt-4">
            {stats.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.chartData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorTax" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#38BDF8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 12}} 
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#64748b', fontSize: 12}}
                    tickFormatter={(value) => `₹${value >= 1000 ? (value/1000).toFixed(1) + 'k' : value}`}
                  />
                  <Tooltip 
                    contentStyle={{backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px'}}
                    itemStyle={{fontSize: '12px', fontWeight: 'bold'}}
                  />
                  <Area type="monotone" dataKey="sales" stroke="#6366F1" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                  <Area type="monotone" dataKey="tax" stroke="#38BDF8" strokeWidth={3} fillOpacity={1} fill="url(#colorTax)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-500 italic">
                No billing history to display yet.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Compliance Progress */}
        <Card className="bg-slate-900 border-white/5">
          <CardHeader>
            <CardTitle>Compliance Health</CardTitle>
            <CardDescription className="text-slate-500">Based on your activity score</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-4">
            <div className="relative w-48 h-48 mb-8 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-800" />
                <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={502.4} strokeDashoffset={502.4 * (1 - (stats.count > 0 ? 0.95 : 0.2))} strokeLinecap="round" className="text-indigo-500 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-black">{stats.count > 0 ? 95 : 20}</span>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">{stats.count > 0 ? 'Stable' : 'New'}</span>
              </div>
            </div>
            
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-sm font-medium">Invoicing Setup</span>
                </div>
                <span className="text-xs font-bold text-slate-400">Complete</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${stats.count > 0 ? 'bg-emerald-500' : 'bg-slate-600'}`} />
                  <span className="text-sm font-medium">Data Sync</span>
                </div>
                <span className="text-xs font-bold text-slate-400">{stats.count > 0 ? 'Active' : 'Pending'}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices Table */}
      <Card className="bg-slate-900 border-white/5">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription className="text-slate-500">Your latest GST invoices saved to database</CardDescription>
          </div>
          <Link href="/dashboard/invoices">
            <Button variant="ghost" className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-xl">
              View All
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-slate-500 border-b border-white/5">
                <tr>
                  <th className="pb-4 font-semibold px-2">Invoice #</th>
                  <th className="pb-4 font-semibold">Client</th>
                  <th className="pb-4 font-semibold">Date</th>
                  <th className="pb-4 font-semibold">Amount</th>
                  <th className="pb-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentInvoices.map((inv, idx) => (
                  <tr key={idx} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 font-bold text-white px-2">{inv.invoiceNumber}</td>
                    <td className="py-4 text-slate-400">{inv.clientName}</td>
                    <td className="py-4 text-slate-500">{inv.createdAt?.seconds ? new Date(inv.createdAt.seconds * 1000).toLocaleDateString() : 'Draft'}</td>
                    <td className="py-4 font-mono font-bold">₹{inv.amount?.toLocaleString()}</td>
                    <td className="py-4">
                      <Badge variant="outline" className={`border-emerald-500/30 text-emerald-400 bg-emerald-500/10`}>
                        {inv.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
                {!loading && recentInvoices.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500 italic">
                      No invoices found. Generate your first one to see stats!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
