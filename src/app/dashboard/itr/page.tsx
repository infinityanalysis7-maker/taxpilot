
"use client"

import React, { useState } from 'react';
import { 
  Calculator, 
  ArrowRight, 
  HelpCircle, 
  CheckCircle2, 
  TrendingUp,
  AlertTriangle,
  FileText,
  Save,
  Loader2,
  History
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { getFinancialYear, getAssessmentYear } from '@/lib/utils';

export default function ITRAssistant() {
  const [income, setIncome] = useState(1200000);
  const [deductions, setDeductions] = useState(150000);
  const [hra, setHra] = useState(50000);
  const [isSaving, setIsSaving] = useState(false);
  
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const fy = getFinancialYear();
  const ay = getAssessmentYear();

  const computationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'computations'),
      orderBy('createdAt', 'desc'),
      limit(5)
    );
  }, [db, user]);

  const { data: recentComputations, loading: loadingHistory } = useCollection(computationsQuery);

  // Updated calculation for FY 25-26
  const calculateTax = (regime: 'old' | 'new') => {
    let taxable = income;
    if (regime === 'old') {
      taxable = Math.max(0, income - deductions - hra - 50000); // Standard deduction included
    } else {
      taxable = Math.max(0, income - 75000); // Standard deduction increased for new regime
    }

    let tax = 0;
    if (regime === 'new') {
      // Slab structure for FY 25-26 (Simulated based on budget updates)
      if (taxable <= 700000) tax = 0; 
      else if (taxable <= 300000) tax = 0;
      else if (taxable <= 600000) tax = (taxable - 300000) * 0.05;
      else if (taxable <= 900000) tax = 15000 + (taxable - 600000) * 0.10;
      else if (taxable <= 1200000) tax = 45000 + (taxable - 900000) * 0.15;
      else if (taxable <= 1500000) tax = 90000 + (taxable - 1200000) * 0.20;
      else tax = 150000 + (taxable - 1500000) * 0.30;
    } else {
      if (taxable <= 250000) tax = 0;
      else if (taxable <= 500000) tax = (taxable - 250000) * 0.05;
      else if (taxable <= 1000000) tax = 12500 + (taxable - 500000) * 0.20;
      else tax = 112500 + (taxable - 1000000) * 0.30;
    }
    
    return Math.round(tax * 1.04); // Including 4% Cess
  };

  const oldTax = calculateTax('old');
  const newTax = calculateTax('new');
  const savings = Math.abs(oldTax - newTax);
  const betterRegime = oldTax < newTax ? 'old' : 'new';

  const handleSaveComputation = () => {
    if (!user || !db) return;
    setIsSaving(true);

    const compData = {
      financialYear: fy,
      income,
      deductions,
      hra,
      oldTax,
      newTax,
      recommendedRegime: betterRegime,
      createdAt: serverTimestamp()
    };

    const compRef = collection(db, 'users', user.uid, 'computations');

    addDoc(compRef, compData)
      .then(() => {
        toast({
          title: "Computation Saved",
          description: "Your tax planning details have been stored securely."
        });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: compRef.path,
          operation: 'create',
          requestResourceData: compData
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <Badge variant="outline" className="bg-indigo-500/5 text-indigo-400 border-indigo-500/10 rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase mb-2">
            Tax Optimizer
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">Income Tax <span className="text-indigo-500">Assistant</span></h1>
          <p className="text-slate-400 text-base font-medium mt-1">Planning for FY {fy} (AY {ay}).</p>
        </div>
        <Button 
          variant="outline" 
          onClick={handleSaveComputation} 
          disabled={isSaving}
          className="bg-slate-900 border-white/5 rounded-xl h-12 px-6 font-bold uppercase text-[10px] tracking-widest text-slate-300"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          Save Planning
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 glass-card">
          <CardHeader className="border-b border-white/5 p-8">
            <CardTitle className="text-xl font-bold">Income & Deduction Details</CardTitle>
            <CardDescription className="text-slate-500">Enter your annual figures to see the tax impact under different regimes.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                  Gross Annual Income
                  <HelpCircle className="w-3 h-3" />
                </Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    type="number" 
                    value={income} 
                    onChange={(e) => setIncome(Number(e.target.value))}
                    className="pl-10 bg-slate-950 border-white/10 rounded-xl h-12 font-bold"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">HRA Exemption</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    type="number" 
                    value={hra} 
                    onChange={(e) => setHra(Number(e.target.value))}
                    className="pl-10 bg-slate-950 border-white/10 rounded-xl h-12 font-bold"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">80C Deductions (LIC, PPF, etc)</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    type="number" 
                    value={deductions} 
                    onChange={(e) => setDeductions(Math.min(150000, Number(e.target.value)))}
                    className="pl-10 bg-slate-950 border-white/10 rounded-xl h-12 font-bold"
                  />
                </div>
                <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Max limit: ₹1,50,000</p>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Other Deductions (80D, 80G)</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    type="number" 
                    placeholder="0"
                    className="pl-10 bg-slate-950 border-white/10 rounded-xl h-12 font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-white/5 flex gap-4">
              <Button className="flex-grow md:flex-none bg-indigo-600 hover:bg-indigo-500 rounded-xl px-10 h-14 font-bold text-[11px] uppercase tracking-widest shadow-xl shadow-indigo-600/20 transition-all">
                Recalculate Projections
              </Button>
              <Button variant="ghost" className="hidden md:flex h-14 rounded-xl px-6 font-bold text-[11px] uppercase tracking-widest text-slate-400 hover:text-white transition-all">
                <FileText className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className={`border-none ${betterRegime === 'new' ? 'bg-indigo-600' : 'bg-emerald-600'} text-white shadow-2xl overflow-hidden relative rounded-[40px]`}>
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <TrendingUp className="w-32 h-32" />
            </div>
            <CardContent className="p-10 relative z-10">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-80">Recommended Strategy</div>
              <div className="text-4xl font-black mb-8 leading-tight">{betterRegime === 'new' ? 'New Tax Regime' : 'Old Tax Regime'}</div>
              <div className="flex items-center gap-4 p-5 bg-white/10 rounded-3xl backdrop-blur-md border border-white/10 mb-10">
                <CheckCircle2 className="w-6 h-6 text-white shrink-0" />
                <span className="text-sm font-black uppercase tracking-widest">Save ₹{savings.toLocaleString()} annually!</span>
              </div>
              <Button 
                onClick={handleSaveComputation}
                className="w-full bg-white text-indigo-600 hover:bg-slate-100 rounded-2xl h-16 font-black uppercase tracking-widest text-[11px] shadow-2xl"
              >
                Apply & Save Strategy
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card p-8">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <History className="w-3 h-3" />
              Recent Scenarios
            </h3>
            <div className="space-y-3">
              {loadingHistory ? (
                <div className="flex justify-center p-4"><Loader2 className="w-4 h-4 animate-spin text-indigo-500" /></div>
              ) : recentComputations?.length === 0 ? (
                <p className="text-[10px] font-bold text-slate-600 uppercase text-center py-4 italic">No saved records</p>
              ) : (
                recentComputations?.map((comp: any, i) => (
                  <div key={comp.id} className="p-4 rounded-xl bg-white/[0.02] border border-white/5 flex justify-between items-center transition-all hover:border-white/10">
                    <div>
                      <div className="text-[11px] font-bold text-white">₹{(comp.income/100000).toFixed(1)}L Income</div>
                      <div className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">FY {comp.financialYear}</div>
                    </div>
                    <Badge variant="outline" className={`rounded-full px-3 py-0.5 text-[9px] font-black tracking-widest uppercase ${comp.recommendedRegime === 'new' ? 'border-indigo-500/20 text-indigo-400 bg-indigo-500/5' : 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5'}`}>
                      {comp.recommendedRegime}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      <Card className="glass-card p-8 border-white/[0.05]">
        <CardHeader className="p-0 mb-8">
          <CardTitle className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500">Regime Comparison Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="p-0 space-y-8">
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Old Regime Liability</div>
                <div className="text-2xl font-black text-white">₹{oldTax.toLocaleString()}</div>
              </div>
              {betterRegime === 'old' && <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-4 py-1 font-black text-[10px] uppercase tracking-widest">Optimal</Badge>}
            </div>
            <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-white/5 p-0.5">
              <div className="h-full bg-slate-700 rounded-full transition-all duration-1000" style={{ width: `${(oldTax / Math.max(oldTax, newTax)) * 100}%` }} />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">New Regime Liability</div>
                <div className="text-2xl font-black text-white">₹{newTax.toLocaleString()}</div>
              </div>
              {betterRegime === 'new' && <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-4 py-1 font-black text-[10px] uppercase tracking-widest">Optimal</Badge>}
            </div>
            <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-white/5 p-0.5">
              <div className="h-full bg-indigo-500 rounded-full transition-all duration-1000" style={{ width: `${(newTax / Math.max(oldTax, newTax)) * 100}%` }} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
