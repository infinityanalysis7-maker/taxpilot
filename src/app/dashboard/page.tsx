"use client"

import React from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  FileText, 
  AlertCircle, 
  CheckCircle2,
  TrendingUp,
  Receipt
} from 'lucide-react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const data = [
  { name: 'Apr', sales: 4000, tax: 720 },
  { name: 'May', sales: 3000, tax: 540 },
  { name: 'Jun', sales: 2000, tax: 360 },
  { name: 'Jul', sales: 2780, tax: 500 },
  { name: 'Aug', sales: 1890, tax: 340 },
  { name: 'Sep', sales: 2390, tax: 430 },
  { name: 'Oct', sales: 3490, tax: 628 },
];

export default function DashboardHome() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Financial Overview</h1>
          <p className="text-slate-400">Welcome back, Jay. Here's what's happening with your compliance.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="bg-slate-900 border-white/5 hover:bg-white/5 rounded-xl h-12">
            <Calendar className="w-4 h-4 mr-2" />
            Last 30 Days
          </Button>
          <Button className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-6 h-12 shadow-lg shadow-indigo-500/20">
            Generate Report
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Sales (FY 24-25)", value: "₹45,82,400", change: "+12.5%", positive: true, icon: TrendingUp, color: "indigo" },
          { label: "GST Liability", value: "₹8,24,832", change: "+4.2%", positive: false, icon: Receipt, color: "rose" },
          { label: "ITR Saving Potential", value: "₹42,500", change: "Best Regime Found", positive: true, icon: CheckCircle2, color: "emerald" },
          { label: "Pending Compliance", value: "3 Tasks", change: "Due in 5 days", positive: false, icon: AlertCircle, color: "orange" },
        ].map((stat, i) => (
          <Card key={i} className="bg-slate-900 border-white/5 hover:border-white/10 transition-all group">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-500/10 flex items-center justify-center text-${stat.color}-400 group-hover:scale-110 transition-transform`}>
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
        {/* Sales & Tax Chart */}
        <Card className="lg:col-span-2 bg-slate-900 border-white/5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>GST Liability Trends</CardTitle>
              <CardDescription className="text-slate-500">Monthly breakdown of taxable sales vs. tax collected</CardDescription>
            </div>
            <div className="flex gap-4 text-xs font-semibold">
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-indigo-500" /> Sales</div>
              <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-sky-400" /> Tax</div>
            </div>
          </CardHeader>
          <CardContent className="h-[350px] pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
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
                  tickFormatter={(value) => `₹${value}`}
                />
                <Tooltip 
                  contentStyle={{backgroundColor: '#0F172A', border: '1px solid #334155', borderRadius: '12px'}}
                  itemStyle={{fontSize: '12px', fontWeight: 'bold'}}
                />
                <Area type="monotone" dataKey="sales" stroke="#6366F1" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
                <Area type="monotone" dataKey="tax" stroke="#38BDF8" strokeWidth={3} fillOpacity={1} fill="url(#colorTax)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Compliance Progress */}
        <Card className="bg-slate-900 border-white/5">
          <CardHeader>
            <CardTitle>Compliance Score</CardTitle>
            <CardDescription className="text-slate-500">Based on filing history and timelines</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center pt-4">
            <div className="relative w-48 h-48 mb-8 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  className="text-slate-800"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  strokeDasharray={502.4}
                  strokeDashoffset={502.4 * (1 - 0.82)}
                  strokeLinecap="round"
                  className="text-indigo-500 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-black">82</span>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Excellent</span>
              </div>
            </div>
            
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-sm font-medium">GSTR-1 Filed</span>
                </div>
                <span className="text-xs font-bold text-slate-400">Oct 11</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-sm font-medium">GSTR-3B Filed</span>
                </div>
                <span className="text-xs font-bold text-slate-400">Oct 20</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  <span className="text-sm font-medium text-rose-400">TDS Payment Due</span>
                </div>
                <span className="text-xs font-bold text-rose-400">7 Days left</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Invoices Table */}
      <Card className="bg-slate-900 border-white/5">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Invoices</CardTitle>
            <CardDescription className="text-slate-500">Track and manage your outgoing GST invoices</CardDescription>
          </div>
          <Button variant="ghost" className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-xl">
            View All
          </Button>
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
                  <th className="pb-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {[
                  { id: "INV-2024-001", client: "Zest Marketing", date: "Oct 24, 2024", amount: "₹12,400", status: "Paid", color: "emerald" },
                  { id: "INV-2024-002", client: "Peak Software", date: "Oct 22, 2024", amount: "₹85,000", status: "Overdue", color: "rose" },
                  { id: "INV-2024-003", client: "Urban Logistics", date: "Oct 20, 2024", amount: "₹42,120", status: "Pending", color: "orange" },
                  { id: "INV-2024-004", client: "Cloud Nine Co", date: "Oct 18, 2024", amount: "₹7,200", status: "Paid", color: "emerald" },
                ].map((invoice, idx) => (
                  <tr key={idx} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 font-bold text-white px-2">{invoice.id}</td>
                    <td className="py-4 text-slate-400">{invoice.client}</td>
                    <td className="py-4 text-slate-500">{invoice.date}</td>
                    <td className="py-4 font-mono font-bold">{invoice.amount}</td>
                    <td className="py-4">
                      <Badge variant="outline" className={`border-${invoice.color}-500/30 text-${invoice.color}-400 bg-${invoice.color}-500/10`}>
                        {invoice.status}
                      </Badge>
                    </td>
                    <td className="py-4 text-right">
                      <Button variant="ghost" size="sm" className="hover:bg-white/5 h-8 w-8 p-0 rounded-lg">
                        <ArrowUpRight className="w-4 h-4 text-slate-500" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
