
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

export default function GSTFiling() {
  const { user } = useUser();
  const db = useFirestore();

  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'invoices'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: invoices, loading } = useCollection(invoicesQuery);

  const filingStats = useMemo(() => {
    if (!invoices) return { b2b: 0, totalTax: 0, count: 0 };
    const b2b = invoices.filter(inv => inv.clientGstin).length;
    const totalTax = invoices.reduce((acc, inv) => acc + (inv.gstAmount || 0), 0);
    return { b2b, totalTax, count: invoices.length };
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
          <h1 className="text-3xl font-extrabold tracking-tight">GST Filing Center</h1>
          <p className="text-slate-400">Prepare and file your GSTR-1 and GSTR-3B returns for October 2024.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="bg-slate-900 border-white/5 rounded-xl h-12">
            View Past Filings
          </Button>
          <Button className="bg-indigo-500 hover:bg-indigo-600 rounded-xl h-12 px-6 shadow-lg shadow-indigo-500/20">
            <Send className="w-4 h-4 mr-2" />
            File Now
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Filing Status */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-slate-900 border-white/5">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Return Filing Status</CardTitle>
                <CardDescription>Current tax period: Oct 1 - Oct 31, 2024</CardDescription>
              </div>
              <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20">Due in 12 Days</Badge>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* GSTR-1 */}
              <div className="p-6 rounded-2xl bg-slate-800/30 border border-white/5">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 font-bold">R1</div>
                    <div>
                      <h3 className="font-bold text-lg">GSTR-1</h3>
                      <p className="text-xs text-slate-500 uppercase tracking-widest">Details of Outward Supplies</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="rounded-full border-emerald-500/30 text-emerald-400 bg-emerald-500/5">
                    Ready to Prepare
                  </Badge>
                </div>
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Verification Progress</span>
                    <span className="text-white font-bold">100%</span>
                  </div>
                  <Progress value={100} className="h-1.5 bg-slate-700" />
                </div>
                <div className="flex gap-3">
                  <Button variant="secondary" className="bg-slate-800 text-white hover:bg-slate-700 rounded-xl flex-grow h-11 font-bold">
                    <Download className="w-4 h-4 mr-2" />
                    Download JSON
                  </Button>
                  <Button className="bg-indigo-500 hover:bg-indigo-600 rounded-xl flex-grow h-11 font-bold">
                    Quick File
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>

              {/* GSTR-3B */}
              <div className="p-6 rounded-2xl bg-slate-800/30 border border-white/5 opacity-80">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 bg-sky-500/10 rounded-xl flex items-center justify-center text-sky-400 font-bold">3B</div>
                    <div>
                      <h3 className="font-bold text-lg">GSTR-3B</h3>
                      <p className="text-xs text-slate-500 uppercase tracking-widest">Summary of Tax Liabilities & ITC</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="rounded-full border-slate-500/30 text-slate-500 bg-slate-500/5">
                    Waiting for R1
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Preparation Progress</span>
                    <span className="text-white font-bold">40%</span>
                  </div>
                  <Progress value={40} className="h-1.5 bg-slate-700" />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-slate-900 border-white/5">
              <CardHeader><CardTitle className="text-sm">B2B vs B2C Breakdown</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">B2B (Registered)</span>
                  <span className="font-bold text-indigo-400">{filingStats.b2b} Invoices</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">B2C (Unregistered)</span>
                  <span className="font-bold text-slate-300">{filingStats.count - filingStats.b2b} Invoices</span>
                </div>
                <div className="pt-4 border-t border-white/5">
                  <Button variant="ghost" className="w-full text-xs text-indigo-400 hover:bg-indigo-500/10">Reconcile Invoices</Button>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-slate-900 border-white/5">
              <CardHeader><CardTitle className="text-sm">HSN Summary Status</CardTitle></CardHeader>
              <CardContent className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="text-xs">
                  <div className="font-bold">HSN Codes Validated</div>
                  <div className="text-slate-500">Ready for GSTR-1 Table 12</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="bg-indigo-600 text-white shadow-xl border-none">
            <CardContent className="p-8">
              <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-80">Current Liability</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="opacity-80">Total Output Tax</span>
                  <span className="font-bold text-xl">₹{filingStats.totalTax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="opacity-80">Input Tax Credit (Est)</span>
                  <span className="font-bold text-xl">- ₹0</span>
                </div>
                <div className="h-px bg-white/20 my-4" />
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">Net Payable</span>
                  <span className="text-3xl font-black">₹{filingStats.totalTax.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-orange-400" />
                Compliance Checklist
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { label: "Invoice serial check", done: true },
                { label: "Client GSTIN verification", done: true },
                { label: "Reverse Charge transactions", done: false },
                { label: "Credit/Debit notes sync", done: true },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  {item.done ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Clock className="w-4 h-4 text-slate-600" />}
                  <span className={cn("text-xs", item.done ? "text-slate-300" : "text-slate-500")}>{item.label}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
