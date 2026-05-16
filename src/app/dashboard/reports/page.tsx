
"use client"

import React, { useMemo, useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  Filter, 
  Calendar,
  PieChart as PieChartIcon,
  Users,
  Briefcase,
  Loader2,
  FileText,
  ShieldCheck,
  ArrowRight,
  ExternalLink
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
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { generateAuditSummary } from '@/ai/flows/generate-audit-summary';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const COLORS = ['#6366F1', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'];

export default function ReportsAnalytics() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);

  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'invoices'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: invoices, loading } = useCollection(invoicesQuery);

  const stats = useMemo(() => {
    if (!invoices) return { salesByMonth: [], clientShare: [], totalSales: 0, totalTax: 0 };

    const totalSales = invoices.reduce((acc, inv) => acc + (inv.amount || 0), 0);
    const totalTax = invoices.reduce((acc, inv) => acc + (inv.gstAmount || 0), 0);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = invoices.reduce((acc: any, inv) => {
      const date = inv.createdAt?.seconds ? new Date(inv.createdAt.seconds * 1000) : new Date();
      const month = months[date.getMonth()];
      if (!acc[month]) acc[month] = { name: month, sales: 0, tax: 0 };
      acc[month].sales += inv.amount || 0;
      acc[month].tax += inv.gstAmount || 0;
      return acc;
    }, {});

    const clientData = invoices.reduce((acc: any, inv) => {
      const client = inv.clientName || 'Other';
      if (!acc[client]) acc[client] = { name: client, value: 0 };
      acc[client].value += inv.amount || 0;
      return acc;
    }, {});

    return { 
      salesByMonth: Object.values(monthlyData).slice(-6),
      clientShare: Object.values(clientData).slice(0, 5),
      totalSales,
      totalTax
    };
  }, [invoices]);

  const handleExportJSON = () => {
    if (!invoices?.length) return;
    const now = new Date();
    const period = (now.getMonth() + 1).toString().padStart(2, '0') + now.getFullYear().toString();
    
    const gstr1Data = {
      gstin: "29AAAAA0000A1Z5",
      fp: period,
      gt: stats.totalSales,
      cur_gt: stats.totalSales,
      b2b: invoices.filter(i => i.clientGstin).map(i => ({
        ctin: i.clientGstin,
        inv: [{
          inum: i.invoiceNumber,
          idt: new Date().toLocaleDateString('en-GB').split('/').join('-'),
          val: i.amount,
          pos: "29",
          rchrg: "N",
          inv_typ: "R",
          itms: [{
            num: 1,
            itm_det: {
              rt: 18,
              txval: i.amount - i.gstAmount,
              iamt: 0,
              camt: i.gstAmount / 2,
              samt: i.gstAmount / 2,
              csamt: 0
            }
          }]
        }]
      }))
    };

    const blob = new Blob([JSON.stringify(gstr1Data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GSTR1_Export_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    toast({ title: "GSTR-1 JSON Ready", description: "Standard filing format exported." });
  };

  const generateAudit = async () => {
    if (!invoices?.length) return;
    setIsGenerating(true);
    try {
      const result = await generateAuditSummary({
        totalSales: stats.totalSales,
        totalTax: stats.totalTax,
        clientCount: stats.clientShare.length,
        topClient: stats.clientShare[0]?.name,
        recentInvoices: invoices.slice(0, 5).map(i => ({
          clientName: i.clientName,
          amount: i.amount,
          status: i.status
        }))
      });
      
      const currentPeriod = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

      // Store in session storage for the report page
      sessionStorage.setItem('lastAuditData', JSON.stringify({
        ...result,
        stats,
        period: currentPeriod,
        generatedAt: new Date().toLocaleString()
      }));

      window.open('/dashboard/reports/audit-report', '_blank');
    } catch (error) {
      toast({ title: "AI Generation Failed", description: "Could not compile the audit narrative.", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse" />
          <Loader2 className="w-12 h-12 text-indigo-400 animate-spin relative z-10" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 animate-pulse">Syncing Transaction Data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
            Intelligence Hub
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter glow-text">Analytics & <span className="text-indigo-500">Insights</span></h1>
          <p className="text-slate-400 text-lg">Detailed breakdown of your business growth and tax patterns.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="glass-card h-14 rounded-2xl px-6 border-white/10 hover:bg-white/5 font-black uppercase tracking-widest text-xs">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button onClick={handleExportJSON} className="h-14 rounded-2xl px-8 bg-slate-800 hover:bg-slate-700 transition-all font-black uppercase tracking-widest text-xs border border-white/5 text-white">
            <Download className="w-4 h-4 mr-3" />
            Export GSTR-1 JSON
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <Card className="lg:col-span-3 bg-slate-900 border-white/5 glass-card p-10 neo-3d">
          <div className="flex flex-row items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl font-black tracking-tight mb-1 text-white">Revenue Progression</h3>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Monthly Taxable Value vs GST Liability</p>
            </div>
            <div className="flex gap-6 text-[10px] font-black uppercase tracking-widest">
              <div className="flex items-center gap-2 text-white"><div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" /> Sales</div>
              <div className="flex items-center gap-2 text-white"><div className="w-2 h-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,1)]" /> Tax</div>
            </div>
          </div>
          <div className="h-[400px]">
            {stats.salesByMonth.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4">
                 <div className="w-16 h-16 rounded-full bg-white/[0.02] flex items-center justify-center">
                   <BarChart3 className="w-8 h-8 opacity-20" />
                 </div>
                 <p className="text-[10px] font-black uppercase tracking-widest">No monthly trends available yet.</p>
               </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.salesByMonth}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 'bold'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 'bold'}} />
                  <Tooltip 
                    contentStyle={{backgroundColor: 'rgba(2, 4, 10, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', backdropFilter: 'blur(20px)'}}
                    itemStyle={{fontSize: '10px', fontWeight: '900', textTransform: 'uppercase'}}
                  />
                  <Bar dataKey="sales" name="Taxable Sales" fill="#6366F1" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="tax" name="GST Liability" fill="#38BDF8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <div className="space-y-8">
          <Card className="bg-indigo-600 p-8 rounded-3xl shadow-2xl border-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-24 h-24" />
            </div>
            <div className="relative z-10 space-y-8">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 text-white">Export Center</h3>
              <div className="space-y-4">
                <Button 
                  onClick={generateAudit} 
                  disabled={isGenerating || !invoices?.length}
                  className="w-full h-14 bg-white text-indigo-600 hover:bg-indigo-50 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-indigo-700/30 transition-all"
                >
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileText className="w-4 h-4 mr-2" />}
                  Generate AI Audit
                </Button>
                <p className="text-[9px] font-bold text-indigo-100 uppercase tracking-widest leading-relaxed text-center">
                  Compiles a detailed, professional compliance report for the current period.
                </p>
              </div>
            </div>
          </Card>

          <Card className="bg-slate-900 border-white/5 glass-card p-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8 flex items-center gap-3">
              <PieChartIcon className="w-4 h-4" />
              Entity Share
            </h3>
            <div className="h-[250px]">
              {stats.clientShare.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-600">
                   <p className="text-[9px] font-bold uppercase tracking-widest">Awaiting Client Data</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.clientShare}
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={8}
                      dataKey="value"
                    >
                      {stats.clientShare.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{backgroundColor: 'rgba(2, 4, 10, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', backdropFilter: 'blur(20px)'}}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="mt-6 space-y-3">
              {stats.clientShare.map((c, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-[9px] font-black text-slate-400 uppercase truncate max-w-[120px]">{c.name}</span>
                  </div>
                  <span className="text-[10px] font-black text-white">₹{(c.value/1000).toFixed(1)}k</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Top Entity", value: stats.clientShare[0]?.name || "None", icon: Users, color: "indigo" },
          { label: "Avg Invoice", value: `₹${(invoices?.length ? (stats.totalSales / invoices.length).toFixed(0) : 0).toLocaleString()}`, icon: Briefcase, color: "sky" },
          { label: "Cycle Status", value: "Optimal", icon: ShieldCheck, color: "emerald" },
          { label: "Active Records", value: invoices?.length.toString() || "0", icon: BarChart3, color: "purple" },
        ].map((item, i) => (
          <Card key={i} className="glass-card p-8 neo-3d border-white/[0.05]">
            <div className={`w-12 h-12 rounded-2xl mb-6 flex items-center justify-center bg-${item.color}-500/10 text-${item.color}-400 shadow-inner`}>
              <item.icon className="w-6 h-6" />
            </div>
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">{item.label}</div>
            <div className="text-xl font-black text-white truncate tracking-tighter">{item.value}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
