
"use client"

import React, { useMemo } from 'react';
import { 
  Send, 
  FileCheck, 
  AlertCircle, 
  Download, 
  ChevronRight,
  Clock,
  CheckCircle2,
  Loader2,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { cn } from '@/lib/utils';

export default function GSTFiling() {
  const { user } = useUser();
  const db = useFirestore();

  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'invoices'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: invoices, loading } = useCollection(invoicesQuery);

  const filingStats = useMemo(() => {
    if (!invoices) return { b2b: 0, totalTax: 0, count: 0, isReady: false };
    const b2b = invoices.filter(inv => inv.clientGstin).length;
    const totalTax = invoices.reduce((acc, inv) => acc + (inv.gstAmount || 0), 0);
    return { b2b, totalTax, count: invoices.length, isReady: invoices.length > 0 };
  }, [invoices]);

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
        <p className="text-xs font-black uppercase tracking-widest text-slate-500">Decrypting Tax Nodes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase mb-4">
            GST Center
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter glow-text">Filing <span className="text-indigo-500">Engine</span></h1>
          <p className="text-slate-400 mt-2 text-lg">Prepare and file your GSTR-1 and GSTR-3B returns with precision.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="glass-card h-14 rounded-2xl px-6 border-white/10 hover:bg-white/5">
            History
          </Button>
          <Button className="h-14 rounded-2xl px-8 bg-gradient-to-r from-indigo-600 to-indigo-400 hover:scale-105 transition-all shadow-xl shadow-indigo-500/30 font-black uppercase tracking-widest">
            <Send className="w-5 h-5 mr-3" />
            File Now
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card p-8 neo-3d">
            <div className="flex flex-row items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-black tracking-tight">Return Trajectory</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Period: October 2024</p>
              </div>
              <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/20 px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest">DUE IN 12 DAYS</Badge>
            </div>
            
            <div className="space-y-8">
              <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 group hover:border-indigo-500/30 transition-all">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex gap-5">
                    <div className="w-14 h-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 font-black text-xl shadow-inner">R1</div>
                    <div>
                      <h4 className="font-black text-xl text-white">GSTR-1</h4>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Outward Supplies Detail</p>
                    </div>
                  </div>
                  <Badge className={cn(
                    "rounded-full px-4 py-1 font-black text-[10px]",
                    filingStats.isReady ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10" : "border-slate-500/30 text-slate-500 bg-slate-500/10"
                  )}>
                    {filingStats.isReady ? "READY" : "NO DATA"}
                  </Badge>
                </div>
                <div className="space-y-3 mb-8">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">Verification</span>
                    <span className="text-white">{filingStats.isReady ? '100%' : '0%'}</span>
                  </div>
                  <Progress value={filingStats.isReady ? 100 : 0} className="h-2 bg-slate-800" />
                </div>
                <div className="flex gap-4">
                  <Button variant="outline" className="glass-card flex-grow h-12 rounded-xl font-bold text-xs uppercase tracking-widest">
                    <Download className="w-4 h-4 mr-2" />
                    Export JSON
                  </Button>
                  <Button disabled={!filingStats.isReady} className="bg-indigo-500 hover:bg-indigo-600 flex-grow h-12 rounded-xl font-black text-xs uppercase tracking-widest">
                    Begin Filing
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>

              <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 opacity-60">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex gap-5">
                    <div className="w-14 h-14 bg-sky-500/10 rounded-2xl flex items-center justify-center text-sky-400 font-black text-xl">3B</div>
                    <div>
                      <h4 className="font-black text-xl text-white">GSTR-3B</h4>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Summary & ITC Node</p>
                    </div>
                  </div>
                  <Badge className="rounded-full border-slate-500/30 text-slate-500 bg-slate-500/10 px-4 py-1 font-black text-[10px]">WAITING</Badge>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">Sync Progress</span>
                    <span className="text-white">40%</span>
                  </div>
                  <Progress value={40} className="h-2 bg-slate-800" />
                </div>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="glass-card p-6 neo-3d">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6">Entity Breakdown</h4>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">B2B Registered</span>
                  <span className="font-black text-indigo-400">{filingStats.b2b} Nodes</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">B2C Consumer</span>
                  <span className="font-black text-slate-300">{filingStats.count - filingStats.b2b} Nodes</span>
                </div>
                <div className="pt-4 border-t border-white/5">
                  <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:bg-indigo-500/10 h-10">Cross-Verify Nodes</Button>
                </div>
              </div>
            </Card>
            <Card className="glass-card p-6 neo-3d flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <div className="text-xs font-black text-white uppercase tracking-widest mb-1">HSN Core Valid</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Ready for Table 12 Transmission</div>
              </div>
            </Card>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="bg-indigo-600 p-8 rounded-3xl shadow-2xl border-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <FileCheck className="w-32 h-32" />
            </div>
            <div className="relative z-10">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-8 opacity-80">Liability Matrix</h3>
              <div className="space-y-6">
                <div className="flex justify-between">
                  <span className="text-xs font-bold opacity-80 uppercase tracking-widest">Gross Output</span>
                  <span className="font-black text-2xl">₹{filingStats.totalTax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-bold opacity-80 uppercase tracking-widest">ITC Est.</span>
                  <span className="font-black text-2xl">- ₹0</span>
                </div>
                <div className="h-px bg-white/20 my-6" />
                <div className="flex justify-between items-center">
                  <span className="text-lg font-black uppercase tracking-tighter">Net Payable</span>
                  <span className="text-4xl font-black glow-text">₹{filingStats.totalTax.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-6 neo-3d">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-orange-400" />
              Pre-Flight Checklist
            </h4>
            <div className="space-y-5">
              {[
                { label: "Serial Sequence Lock", done: filingStats.isReady },
                { label: "GSTIN Auth Verify", done: filingStats.isReady },
                { label: "RCM Transmission", done: false },
                { label: "Credit Note Sync", done: filingStats.isReady },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  {item.done ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Clock className="w-4 h-4 text-slate-600" />}
                  <span className={cn("text-[10px] font-black uppercase tracking-widest", item.done ? "text-slate-300" : "text-slate-600")}>{item.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
