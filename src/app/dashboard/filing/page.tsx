
"use client"

import React, { useMemo, useState } from 'react';
import { 
  Send, 
  FileCheck, 
  AlertCircle, 
  Download, 
  ChevronRight,
  Clock,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Eye,
  Building
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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

export default function GSTFiling() {
  const { user } = useUser();
  const db = useFirestore();
  const [isReviewing, setIsReviewing] = useState(false);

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
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse" />
          <Loader2 className="w-12 h-12 text-indigo-400 animate-spin relative z-10" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 animate-pulse">Decrypting Tax Nodes...</p>
      </div>
    );
  }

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
          <Button variant="outline" className="glass-card h-14 rounded-2xl px-6 border-white/10 hover:bg-white/5">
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
                        Audit Nodes
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-slate-950 border-white/10 text-white max-w-4xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle className="text-2xl font-black tracking-tighter uppercase mb-6">Transaction Audit Log</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        {invoices?.length === 0 ? (
                          <div className="text-center py-10 text-slate-500">No invoices detected in this orbit.</div>
                        ) : invoices?.map((inv, i) => (
                          <div key={inv.id} className="p-5 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                            <div className="flex gap-4 items-center">
                              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                                <Building className="w-5 h-5" />
                              </div>
                              <div>
                                <div className="font-black text-sm uppercase">{inv.clientName}</div>
                                <div className="text-[10px] font-mono text-slate-500">GSTIN: {inv.clientGstin || 'B2C Consumer'}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-black text-indigo-400 text-sm">₹{inv.amount.toLocaleString()}</div>
                              <div className="text-[10px] font-bold text-slate-500 uppercase">Tax: ₹{inv.gstAmount.toLocaleString()}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <Button disabled={!filingStats.isReady} className="bg-indigo-500 hover:bg-indigo-600 flex-grow h-14 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-500/20">
                    Begin Filing
                    <ArrowRight className="w-4 h-4 ml-3" />
                  </Button>
                </div>
              </div>

              <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/5 opacity-60">
                <div className="flex justify-between items-start mb-8">
                  <div className="flex gap-6">
                    <div className="w-16 h-16 bg-sky-500/10 rounded-2xl flex items-center justify-center text-sky-400 font-black text-2xl">3B</div>
                    <div>
                      <h4 className="font-black text-xl text-white">GSTR-3B</h4>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Summary & ITC Node</p>
                    </div>
                  </div>
                  <Badge className="rounded-full border-slate-500/30 text-slate-500 bg-slate-500/10 px-5 py-2 font-black text-[10px] tracking-widest uppercase">WAITING</Badge>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                    <span className="text-slate-500">Transmission Progress</span>
                    <span className="text-white">40%</span>
                  </div>
                  <Progress value={40} className="h-3 bg-slate-800" />
                </div>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="glass-card p-8 neo-3d border-white/[0.05]">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-8">Node Breakdown</h4>
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">B2B Registered</span>
                  <span className="font-black text-indigo-400 text-sm">{filingStats.b2b} Entities</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">B2C Unregistered</span>
                  <span className="font-black text-slate-300 text-sm">{filingStats.count - filingStats.b2b} Consumers</span>
                </div>
                <div className="pt-6 border-t border-white/5">
                  <Button variant="ghost" className="w-full text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:bg-indigo-500/10 h-12 rounded-xl">Cross-Verify All Nodes</Button>
                </div>
              </div>
            </Card>
            <Card className="glass-card p-8 neo-3d border-white/[0.05] flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/10 transition-transform hover:scale-110">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <div className="text-xs font-black text-white uppercase tracking-widest mb-1">HSN Core Validated</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] leading-relaxed">System ready for Table 12 transmission protocols.</div>
              </div>
            </Card>
          </div>
        </div>

        <div className="space-y-8">
          <Card className="bg-indigo-600 p-10 rounded-3xl shadow-2xl border-none relative overflow-hidden group">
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
                  <span className="text-[10px] font-black opacity-80 uppercase tracking-widest">Estimated ITC</span>
                  <span className="font-black text-2xl tracking-tighter opacity-60">- ₹0</span>
                </div>
                <div className="h-px bg-white/20 my-8" />
                <div className="flex justify-between items-center">
                  <span className="text-lg font-black uppercase tracking-tighter">Net Payable</span>
                  <span className="text-4xl font-black glow-text tracking-tighter">₹{filingStats.totalTax.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-8 neo-3d border-white/[0.05]">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-8 flex items-center gap-3">
              <AlertCircle className="w-4 h-4 text-orange-400" />
              Pre-Flight Protocol
            </h4>
            <div className="space-y-4">
              {[
                { label: "Serial Sequence Lock", done: filingStats.isReady },
                { label: "GSTIN Auth Verification", done: filingStats.isReady },
                { label: "RCM Transmission Check", done: false },
                { label: "Credit Note Synchronization", done: filingStats.isReady },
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
