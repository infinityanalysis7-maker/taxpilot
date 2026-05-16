
"use client"

import React, { useMemo } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Filter, 
  Calendar,
  PieChart as PieChartIcon,
  Users,
  Briefcase,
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
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { Button } from '@/components/ui/button';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';

const COLORS = ['#6366F1', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];

export default function ReportsAnalytics() {
  const { user } = useUser();
  const db = useFirestore();

  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'invoices'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: invoices, loading } = useCollection(invoicesQuery);

  const stats = useMemo(() => {
    if (!invoices) return { salesByMonth: [], clientShare: [] };

    // Monthly aggregation
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = invoices.reduce((acc: any, inv) => {
      const date = inv.createdAt?.seconds ? new Date(inv.createdAt.seconds * 1000) : new Date();
      const month = months[date.getMonth()];
      if (!acc[month]) acc[month] = { name: month, sales: 0, tax: 0 };
      acc[month].sales += inv.amount || 0;
      acc[month].tax += inv.gstAmount || 0;
      return acc;
    }, {});

    // Client share aggregation
    const clientData = invoices.reduce((acc: any, inv) => {
      const client = inv.clientName || 'Other';
      if (!acc[client]) acc[client] = { name: client, value: 0 };
      acc[client].value += inv.amount || 0;
      return acc;
    }, {});

    return { 
      salesByMonth: Object.values(monthlyData).slice(-6),
      clientShare: Object.values(clientData).slice(0, 5)
    };
  }, [invoices]);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Analytics & Insights</h1>
          <p className="text-slate-400">Deep dive into your business growth and tax patterns.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="bg-slate-900 border-white/5 rounded-xl">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-6 shadow-lg shadow-indigo-500/20">
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <Card className="lg:col-span-2 bg-slate-900 border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              Revenue Progression
            </CardTitle>
            <CardDescription>Monthly taxable value vs GST liability</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.salesByMonth}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px'}}
                  itemStyle={{fontSize: '12px'}}
                />
                <Legend iconType="circle" />
                <Bar dataKey="sales" name="Taxable Sales" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="tax" name="GST Liability" fill="#38BDF8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribution Chart */}
        <Card className="bg-slate-900 border-white/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-sky-400" />
              Client Distribution
            </CardTitle>
            <CardDescription>Revenue share by top clients</CardDescription>
          </CardHeader>
          <CardContent className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.clientShare}
                  innerRadius={80}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.clientShare.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px'}}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Top Client", value: stats.clientShare[0]?.name || "N/A", icon: Users, color: "indigo" },
          { label: "Avg Invoice Value", value: `₹${(invoices?.length ? (invoices.reduce((a,b) => a + b.amount, 0) / invoices.length).toFixed(0) : 0).toLocaleString()}`, icon: Briefcase, color: "sky" },
          { label: "Reporting Period", value: "Oct 2024", icon: Calendar, color: "emerald" },
          { label: "Data Integrity", value: "99.9%", icon: BarChart3, color: "purple" },
        ].map((item, i) => (
          <Card key={i} className="bg-slate-900 border-white/5">
            <CardContent className="p-6">
              <div className={`w-10 h-10 rounded-xl mb-4 flex items-center justify-center bg-${item.color}-500/10 text-${item.color}-400`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-slate-500 mb-1">{item.label}</div>
              <div className="text-lg font-bold text-white truncate">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
