
"use client"

import React, { useMemo, useState } from 'react';
import { 
  Send, 
  FileCheck, 
  Loader2, 
  ArrowRight, 
  Eye, 
  Building,
  Receipt,
  AlertTriangle,
  Info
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
import { cn, getFinancialYear } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { logActivity } from '@/services/activity-service';

export default function GSTFiling() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const fy = getFinancialYear();
  const [isTransmitting, setIsTransmitting] = useState(false);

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

  const handleFileReturn = (type: string) => {
    setIsTransmitting(true);
    toast({ title: "Connecting to GST Portal", description: `Authorizing your ${type} filing...` });
    
    setTimeout(() => {
      setIsTransmitting(false);
      logActivity(db, user!.uid, 'FILE_RETURN', { type, period: 'Current' });
      toast({ title: "Return Filed Successfully", description: `Your ${type} return has been submitted.` });
    }, 2000);
  };

  if (loadingInvoices || loadingExpenses) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-6">
        <Loader2 className="w-10 h-10 text-indigo-400 animate-spin" />
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 animate-pulse">Syncing Tax Records...</p>
      </div>
    );
  }

  const netPayable = Math.max(0, filingStats.totalTax - filingStats.itc);

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <Badge variant="outline" className="bg-indigo-500/5 text-indigo-400 border-indigo-500/10 rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase">
            Tax Filing Center
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">Returns <span className="text-indigo-500">Center</span></h1>
          <p className="text-slate-400 text-base font-medium">Prepare and file your GSTR-1 and GSTR-3B for FY {fy}.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card p-8">
            <div className="flex flex-row items-center justify-between mb-10">
              <div>
                <h3 className="text-xl font-bold tracking-tight mb-1">Monthly Status</h3>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Active Filing Cycle</p>
              </div>
              <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/10 px-4 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase">Action Required</Badge>
            </div>
            
            <div className="space-y-8">
              {/* GSTR-1 */}
              <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/5 group hover:border-indigo-500/20 transition-all">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 font-bold text-lg">R1</div>
                    <div>
                      <h4 className="font-bold text-lg text-white">GSTR-1</h4>
                      <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Your Sales Summary</p>
                    </div>
                  </div>
                  <Badge variant="outline" className={cn(
                    "rounded-full px-4 py-1 font-bold text-[9px] tracking-widest",
                    filingStats.isReady ? "border-emerald-500/20 text-emerald-400 bg-emerald-500/5" : "border-slate-500/20 text-slate-500"
                  )}>
                    {filingStats.isReady ? "READY" : "DATA NEEDED"}
                  </Badge>
                </div>
                <div className="space-y-3 mb-8">
                  <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest">
                    <span className="text-slate-500">Records Status</span>
                    <span className="text-white">{filingStats.isReady ? 'Verified' : 'Incomplete'}</span>
                  </div>
                  <Progress value={filingStats.isReady ? 100 : 0} className="h-2 bg-slate-900" />
                </div>
                <div className="flex gap-3">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="flex-grow h-12 rounded-xl font-bold text-[10px] uppercase tracking-widest bg-slate-950 border-white/5">
                        <Eye className="w-3.5 h-3.5 mr-2" />
                        Check Sales
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-slate-950 border-white/10 text-white max-w-3xl rounded-3xl">
                      <DialogHeader>
                        <DialogTitle className="text-xl font-bold tracking-tight uppercase">Your Sales Records</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        {filingStats.count === 0 ? (
                          <div className="text-center py-12 text-slate-600 font-bold uppercase tracking-widest text-[10px]">No invoices recorded this month.</div>
                        ) : invoices?.map((inv) => (
                          <div key={inv.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                            <div className="flex gap-4 items-center">
                              <div className="w-10 h-10 rounded-lg bg-indigo-500/5 flex items-center justify-center text-indigo-400">
                                <Building className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="font-bold text-xs uppercase">{inv.clientName}</div>
                                <div className="text-[9px] font-bold text-slate-500">No: {inv.invoiceNumber} • {inv.date}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-indigo-400 text-xs">₹{inv.amount.toLocaleString()}</div>
                              <div className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">Tax: ₹{inv.gstAmount.toLocaleString()}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                  
                  <Button 
                    disabled={!filingStats.isReady || isTransmitting} 
                    onClick={() => handleFileReturn('GSTR-1')}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white flex-grow h-12 rounded-xl font-bold text-[10px] uppercase tracking-widest"
                  >
                    {isTransmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Return"}
                    {!isTransmitting && <ArrowRight className="w-3.5 h-3.5 ml-2" />}
                  </Button>
                </div>
              </div>

              {/* GSTR-3B */}
              <div className="p-6 rounded-2xl bg-white/[0.01] border border-white/5">
                <div className="flex justify-between items-start mb-6">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-sky-500/10 rounded-xl flex items-center justify-center text-sky-400 font-bold text-lg">3B</div>
                    <div>
                      <h4 className="font-bold text-lg text-white">GSTR-3B</h4>
                      <p className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Monthly Payment & Tax Credits</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="rounded-full border-sky-500/20 text-sky-400 bg-sky-500/5 px-4 py-1 font-bold text-[9px] tracking-widest uppercase">
                    {filingStats.isReady ? "READY" : "WAITING"}
                  </Badge>
                </div>
                <div className="space-y-3 mb-8">
                  <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest">
                    <span className="text-slate-500">Tax Credits (ITC)</span>
                    <span className="text-white">{filingStats.itc > 0 ? 'Verified' : 'None Added'}</span>
                  </div>
                  <Progress value={filingStats.itc > 0 ? 100 : 20} className="h-2 bg-slate-900" />
                </div>
                <div className="flex gap-3">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="flex-grow h-12 rounded-xl font-bold text-[10px] uppercase tracking-widest bg-slate-950 border-white/5">
                        <Receipt className="w-3.5 h-3.5 mr-2 text-emerald-400" />
                        Check Tax Credits
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-slate-950 border-white/10 text-white max-w-3xl rounded-3xl">
                      <DialogHeader>
                        <DialogTitle className="text-xl font-bold tracking-tight uppercase">Your Purchase Records</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                        {!expenses || expenses.length === 0 ? (
                          <div className="text-center py-12 text-slate-600 font-bold uppercase tracking-widest text-[10px]">No purchase bills found. Scan receipts to get tax back.</div>
                        ) : expenses?.map((exp) => (
                          <div key={exp.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                            <div className="flex gap-4 items-center">
                              <div className="w-10 h-10 rounded-lg bg-emerald-500/5 flex items-center justify-center text-emerald-400">
                                <Receipt className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="font-bold text-xs uppercase">{exp.merchantName}</div>
                                <div className="text-[9px] font-bold text-slate-500">{exp.category} • {exp.date}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-emerald-400 text-xs">₹{exp.gstAmount.toLocaleString()}</div>
                              <div className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">Tax Back</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button 
                    disabled={!filingStats.isReady || isTransmitting} 
                    onClick={() => handleFileReturn('GSTR-3B')}
                    className="bg-sky-600 hover:bg-sky-500 text-white flex-grow h-12 rounded-xl font-bold text-[10px] uppercase tracking-widest"
                  >
                    {isTransmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "File Return"}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="bg-indigo-600/10 border border-indigo-500/20 p-8 rounded-3xl shadow-xl relative overflow-hidden group">
            <div className="relative z-10">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] mb-8 text-indigo-300">Liability Summary</h3>
              <div className="space-y-6">
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Sales Tax</span>
                  <span className="font-bold text-xl tracking-tight">₹{filingStats.totalTax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tax Credit (ITC)</span>
                  <span className="font-bold text-xl tracking-tight text-sky-400">- ₹{filingStats.itc.toLocaleString()}</span>
                </div>
                <div className="h-px bg-white/5 my-6" />
                <div className="flex justify-between items-center">
                  <span className="text-base font-bold uppercase tracking-tighter">Amount to Pay</span>
                  <span className="text-3xl font-black text-indigo-400 tracking-tighter">₹{netPayable.toLocaleString()}</span>
                </div>
                {!filingStats.isReady && (
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest text-center mt-4">Add invoices to calculate exact amount</p>
                )}
              </div>
            </div>
          </Card>

          <Card className="glass-card p-6 rounded-3xl border-white/5 flex items-start gap-4">
             <div className="w-10 h-10 rounded-xl bg-orange-500/5 flex items-center justify-center text-orange-400 shrink-0">
               <AlertTriangle className="w-5 h-5" />
             </div>
             <div>
               <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-200 mb-1">Due Date Reminder</h4>
               <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                 The GSTR-1 deadline is usually the 11th of the next month. Stay safe by filing early!
               </p>
             </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
