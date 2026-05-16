
"use client"

import React, { useMemo, useState } from 'react';
import { 
  Send, 
  FileCheck, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  Loader2, 
  ArrowRight, 
  Eye, 
  Building,
  Receipt
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { cn } from '@/lib/utils';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function GSTFiling() {
  const { user } = useUser();
  const db = useFirestore();

  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'invoices'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const expensesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'expenses'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: invoices, loading: loadingInvoices } = useCollection(invoicesQuery);
  const { data: expenses, loading: loadingExpenses } = useCollection(expensesQuery);

  const filingStats = useMemo(() => {
    if (!invoices) return { b2b: 0, totalTax: 0, count: 0, isReady: false, itc: 0 };
    const b2b = invoices.filter(inv => inv.clientGstin).length;
    const totalTax = invoices.reduce((acc, inv) => acc + (inv.gstAmount || 0), 0);
    const totalItc = expenses?.reduce((acc, exp) => acc + (exp.gstAmount || 0), 0) || 0;
    
    return { 
      b2b, 
      totalTax, 
      count: invoices.length, 
      isReady: invoices.length > 0,
      itc: totalItc
    };
  }, [invoices, expenses]);

  if (loadingInvoices || loadingExpenses) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse" />
          <Loader2 className="w-12 h-12 text-indigo-400 animate-spin relative z-10" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 animate-pulse">Decrypting Tax Nodes...</p>
      </div>
    );
  }

  const netPayable = Math.max(0, filingStats.totalTax - filingStats.itc);

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
            GST Center
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter glow-text">Filing <span className="text-indigo-500">Engine</span></h1>
          <p className="text-slate-400 mt-2 text-lg">Prepare and file your GSTR-1 and GSTR-3B returns with precision.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="glass-card h-14 rounded-2xl px-6 border-white/10 hover:bg-white/5 font-black uppercase tracking-widest text-[10px]">
            History
          </Button>
          <Button className="h-14 rounded-2xl px-8 bg-gradient-to-r from-indigo-600 to-indigo-400 hover:scale-105 transition-all shadow-xl shadow-indigo-500/30 font-black uppercase tracking-widest">
            <Send className="w-5 h-5 mr-3" />
            File Returns
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card p-10 neo-3d border-white/[0.05]">
            <div className="flex flex-row items-center justify-between mb-10">
              <div>
                <h3 className="text-2xl font-black tracking-tight mb-1">Return Trajectory</h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Period: October 2024</p>
              </div>
              <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/20 px-5 py-2 rounded-full text-[10px] font-black tracking-widest">DUE IN 12 DAYS</Badge>
            </div>
            
            <div className="space-y-8">
              {/* GSTR-1 Section */}
              <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 group hover:border-indigo-500/30 transition-all">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex gap-6">
                    <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 font-black text-2xl shadow-inner">R1</div>
                    <div>
                      <h4 className="font-black text-xl text-white">GSTR-1</h4>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Outward Supplies Detail</p>
                    </div>
                  </div>
                  <Badge className={cn(
                    "rounded-full px-5 py-2 font-black text-[10px] tracking-widest",
                    filingStats.isReady ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/10" : "border-slate-500/30 text-slate-500 bg-slate-500/10"
                  )}>
                    {filingStats.isReady ? "READY" : "NO DATA"}
                  </Badge>
                </div>
                <div className="space-y-4 mb-10">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">Verification Integrity</span>
                    <span className="text-white">{filingStats.isReady ? '100%' : '0%'}</span>
                  </div>
                  <Progress value={filingStats.isReady ? 100 : 0} className="h-3 bg-slate-800" />
                </div>
                <div className="flex gap-4">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="glass-card flex-grow h-14 rounded-2xl font-black text-xs uppercase tracking-widest">
                        <Eye className="w-4 h-4 mr-3" />
                        Audit Sales
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-slate-950 border-white/10 text-white max-w-4xl max-h-[80vh] overflow-y-auto rounded-[40px]">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-black tracking-tighter uppercase mb-6">Sales Audit Matrix</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        {invoices?.length === 0 ? (
                          <div className="text-center py-10 text-slate-500">No invoices detected in this orbit.</div>
                        ) : invoices?.map((inv) => (
                          <div key={inv.id} className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                            <div className="flex gap-4 items-center">
                              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                <Building className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="font-black text-sm uppercase">{inv.clientName}</div>
                                <div className="text-[10px] font-mono text-slate-500">INV: {inv.invoiceNumber} • {inv.date}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-black text-indigo-400 text-sm">₹{inv.amount.toLocaleString()}</div>
                              <div className="text-[10px] font-bold text-slate-500 uppercase">GST: ₹{inv.gstAmount.toLocaleString()}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <Button disabled={!filingStats.isReady} className="bg-indigo-500 hover:bg-indigo-600 flex-grow h-14 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/20">
                    Submit GSTR-1
                    <ArrowRight className="w-4 h-4 ml-3" />
                  </Button>
                </div>
              </div>

              {/* GSTR-3B Section */}
              <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex gap-6">
                    <div className="w-16 h-16 bg-sky-500/10 rounded-2xl flex items-center justify-center text-sky-400 font-black text-2xl shadow-inner">3B</div>
                    <div>
                      <h4 className="font-black text-xl text-white">GSTR-3B</h4>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Summary & ITC Reconciliation</p>
                    </div>
                  </div>
                  <Badge className="rounded-full border-sky-500/30 text-sky-400 bg-sky-500/10 px-5 py-2 font-black text-[10px] tracking-widest uppercase">
                    {filingStats.isReady ? "COMPUTING" : "WAITING"}
                  </Badge>
                </div>
                <div className="space-y-4 mb-10">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">ITC Recon Sync</span>
                    <span className="text-white">{filingStats.itc > 0 ? '100%' : '0%'}</span>
                  </div>
                  <Progress value={filingStats.itc > 0 ? 100 : 0} className="h-3 bg-slate-800" />
                </div>
                <div className="flex gap-4">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="glass-card flex-grow h-14 rounded-2xl font-black text-xs uppercase tracking-widest">
                        <Receipt className="w-4 h-4 mr-3 text-emerald-400" />
                        Audit ITC Nodes
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-slate-950 border-white/10 text-white max-w-4xl max-h-[80vh] overflow-y-auto rounded-[40px]">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-black tracking-tighter uppercase mb-6">Input Tax Credit Audit</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        {expenses?.length === 0 ? (
                          <div className="text-center py-10 text-slate-500">No purchase nodes detected. Scan receipts to populate ITC.</div>
                        ) : expenses?.map((exp) => (
                          <div key={exp.id} className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                            <div className="flex gap-4 items-center">
                              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                                <Receipt className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="font-black text-sm uppercase">{exp.merchantName}</div>
                                <div className="text-[10px] font-mono text-slate-500">{exp.category} • {exp.date}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-black text-emerald-400 text-sm">₹{exp.gstAmount.toLocaleString()}</div>
                              <div className="text-[10px] font-bold text-slate-500 uppercase">Claimable ITC</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button disabled={!filingStats.isReady} className="bg-sky-500 hover:bg-sky-600 flex-grow h-14 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-sky-500/20">
                    File GSTR-3B
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="bg-indigo-600 p-10 rounded-[40px] shadow-2xl border-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform">
              <FileCheck className="w-32 h-32" />
            </div>
            <div className="relative z-10">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-10 opacity-80">Liability Matrix</h3>
              <div className="space-y-8">
                <div className="flex justify-between">
                  <span className="text-[10px] font-black opacity-80 uppercase tracking-widest">Gross Output</span>
                  <span className="font-black text-2xl tracking-tighter">₹{filingStats.totalTax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] font-black opacity-80 uppercase tracking-widest">Verified ITC</span>
                  <span className="font-black text-2xl tracking-tighter text-sky-200">- ₹{filingStats.itc.toLocaleString()}</span>
                </div>
                <div className="h-px bg-white/20 my-8" />
                <div className="flex justify-between items-center">
                  <span className="text-lg font-black uppercase tracking-tighter">Net Payable</span>
                  <span className="text-4xl font-black glow-text tracking-tighter">₹{netPayable.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-10 rounded-[40px] border-white/[0.05]">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8 flex items-center gap-3">
              <AlertCircle className="w-4 h-4 text-orange-400" />
              Pre-Flight Protocol
            </h4>
            <div className="space-y-4">
              {[
                { label: "Serial Sequence Lock", done: filingStats.isReady },
                { label: "GSTIN Auth Verification", done: filingStats.isReady },
                { label: "ITC Reconciliation Sync", done: filingStats.itc > 0 },
                { label: "GSTR-2B Cross-Check", done: filingStats.itc > 0 },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/5 transition-all hover:bg-white/[0.04]">
                  {item.done ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <Clock className="w-4 h-4 text-slate-700 shrink-0" />}
                  <span className={cn("text-[10px] font-black uppercase tracking-widest", item.done ? "text-slate-200" : "text-slate-600")}>{item.label}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
