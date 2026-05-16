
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
  History,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, limit } from 'firebase/firestore';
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

  const calculateTax = (regime: 'old' | 'new') => {
    let taxable = income;
    if (regime === 'old') {
      taxable = Math.max(0, income - deductions - hra - 50000); 
    } else {
      taxable = Math.max(0, income - 75000); 
    }

    let tax = 0;
    if (regime === 'new') {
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
    
    return Math.round(tax * 1.04); 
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
          title: "Plan Saved",
          description: "Your tax planning details have been stored securely."
        });
      })
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <Badge variant="outline" className="bg-indigo-500/5 text-indigo-400 border-indigo-500/10 rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase mb-2">
            Tax Savings Plan
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">ITR <span className="text-indigo-500">Assistant</span></h1>
          <p className="text-slate-400 text-base font-medium mt-1">Comparing Old vs New Regime for FY {fy}.</p>
        </div>
        <Button 
          variant="outline" 
          onClick={handleSaveComputation} 
          disabled={isSaving}
          className="bg-slate-900 border-white/5 rounded-xl h-12 px-6 font-bold uppercase text-[10px] tracking-widest text-slate-300"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
          Save Calculation
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 glass-card">
          <CardHeader className="border-b border-white/5 p-8">
            <CardTitle className="text-xl font-bold uppercase">Tax Calculator</CardTitle>
            <CardDescription className="text-slate-500">Enter your annual figures to see your estimated tax liability.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                  Total Yearly Income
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
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Rent Savings (HRA)</Label>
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
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Standard Savings (80C)</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    type="number" 
                    value={deductions} 
                    onChange={(e) => setDeductions(Math.min(150000, Number(e.target.value)))}
                    className="pl-10 bg-slate-950 border-white/10 rounded-xl h-12 font-bold"
                  />
                </div>
                <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Max limit: ₹1.5 Lakhs</p>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Insurance & Others (80D/G)</Label>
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
                Recalculate Savings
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
              <div className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-80">Best Plan for You</div>
              <div className="text-4xl font-black mb-8 leading-tight">{betterRegime === 'new' ? 'New Tax Regime' : 'Old Tax Regime'}</div>
              <div className="flex items-center gap-4 p-5 bg-white/10 rounded-3xl backdrop-blur-md border border-white/10 mb-10">
                <CheckCircle2 className="w-6 h-6 text-white shrink-0" />
                <span className="text-sm font-black uppercase tracking-widest">SAVE ₹{savings.toLocaleString()} ANNUALLY!</span>
              </div>
              <Button 
                onClick={handleSaveComputation}
                className="w-full bg-white text-indigo-600 hover:bg-slate-100 rounded-2xl h-16 font-black uppercase tracking-widest text-[11px] shadow-2xl"
              >
                Use This Plan
              </Button>
            </CardContent>
          </Card>
          
          <div className="flex items-start gap-4 p-6 bg-amber-500/5 border border-amber-500/10 rounded-3xl">
            <Info className="w-5 h-5 text-amber-500 shrink-0" />
            <p className="text-[10px] text-amber-500/80 font-bold uppercase leading-relaxed tracking-widest">
              Disclaimer: This is an estimate based on the values provided. For final tax filing, please consult a Chartered Accountant.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function useToast() {
  const { toast } = require('@/hooks/use-toast');
  return { toast };
}
