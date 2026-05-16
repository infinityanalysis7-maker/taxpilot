"use client"

import React, { useState } from 'react';
import { 
  Calculator, 
  ArrowRight, 
  HelpCircle, 
  CheckCircle2, 
  TrendingUp,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';

export default function ITRAssistant() {
  const [income, setIncome] = useState(1200000);
  const [deductions, setDeductions] = useState(150000);
  const [hra, setHra] = useState(50000);

  // Simplified calculation for FY 24-25
  const calculateTax = (regime: 'old' | 'new') => {
    let taxable = income;
    if (regime === 'old') {
      taxable = Math.max(0, income - deductions - hra - 50000); // Standard deduction included
    } else {
      taxable = Math.max(0, income - 75000); // Standard deduction increased for new regime FY 24-25
    }

    // Simplified slab calculation
    let tax = 0;
    if (regime === 'new') {
      if (taxable <= 700000) tax = 0; // Rebate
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">ITR Filing Assistant</h1>
        <p className="text-slate-400">Optimize your taxes for FY 2024-25 (AY 2025-26).</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form */}
        <Card className="lg:col-span-2 bg-slate-900 border-white/5">
          <CardHeader>
            <CardTitle>Income & Deduction Details</CardTitle>
            <CardDescription className="text-slate-500">Enter your annual figures to see the tax impact.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-slate-400 flex items-center gap-2">
                  Gross Annual Salary
                  <HelpCircle className="w-3 h-3" />
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    type="number" 
                    value={income} 
                    onChange={(e) => setIncome(Number(e.target.value))}
                    className="pl-8 bg-slate-950 border-white/10 rounded-xl"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-400">HRA Exemption</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    type="number" 
                    value={hra} 
                    onChange={(e) => setHra(Number(e.target.value))}
                    className="pl-8 bg-slate-950 border-white/10 rounded-xl"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-400">80C Deductions (LIC, PPF, etc)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    type="number" 
                    value={deductions} 
                    onChange={(e) => setDeductions(Math.min(150000, Number(e.target.value)))}
                    className="pl-8 bg-slate-950 border-white/10 rounded-xl"
                  />
                </div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Max limit: ₹1,50,000</p>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-400">Other Deductions (80D, 80G)</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    type="number" 
                    placeholder="0"
                    className="pl-8 bg-slate-950 border-white/10 rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-white/5 flex gap-4">
              <Button className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-8 h-12 shadow-lg shadow-indigo-500/20">
                Update Tax Calculation
              </Button>
              <Button variant="outline" className="bg-slate-900 border-white/5 rounded-xl h-12">
                <FileText className="w-4 h-4 mr-2" />
                Download Computation
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Sidebar */}
        <div className="space-y-6">
          <Card className={`border-none ${betterRegime === 'new' ? 'bg-indigo-500' : 'bg-emerald-500'} text-white shadow-2xl overflow-hidden relative`}>
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <TrendingUp className="w-32 h-32" />
            </div>
            <CardContent className="p-8 relative z-10">
              <div className="text-xs font-bold uppercase tracking-[0.2em] mb-2 opacity-80">Recommended Regime</div>
              <div className="text-4xl font-black mb-6">{betterRegime === 'new' ? 'New Tax Regime' : 'Old Tax Regime'}</div>
              <div className="flex items-center gap-2 p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10 mb-8">
                <CheckCircle2 className="w-5 h-5 text-white" />
                <span className="text-sm font-bold">You save ₹{savings.toLocaleString()} yearly!</span>
              </div>
              <Button className="w-full bg-white text-[#0F172A] hover:bg-white/90 rounded-2xl h-14 font-black">
                Select This Regime
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-500">Regime Comparison</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <div className="text-xs text-slate-500 mb-1">Old Regime Tax</div>
                  <div className="text-xl font-bold">₹{oldTax.toLocaleString()}</div>
                </div>
                {betterRegime === 'old' && <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/20 mb-1">WINNER</Badge>}
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-slate-600" style={{ width: `${(oldTax / Math.max(oldTax, newTax)) * 100}%` }} />
              </div>
              
              <div className="flex justify-between items-end pt-2">
                <div>
                  <div className="text-xs text-slate-500 mb-1">New Regime Tax</div>
                  <div className="text-xl font-bold">₹{newTax.toLocaleString()}</div>
                </div>
                {betterRegime === 'new' && <Badge className="bg-indigo-500/20 text-indigo-400 border-indigo-500/20 mb-1">WINNER</Badge>}
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500" style={{ width: `${(newTax / Math.max(oldTax, newTax)) * 100}%` }} />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Regime Explained */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-indigo-400" />
            Why New Regime? (FY 24-25)
          </h3>
          <ul className="space-y-2 text-slate-400 text-sm">
            <li>• Standard deduction increased to ₹75,000.</li>
            <li>• No tax on income up to ₹7,00,000 (Section 87A rebate).</li>
            <li>• Simpler filing, no need to keep deduction receipts.</li>
          </ul>
        </div>
        <div className="space-y-4">
          <h3 className="text-xl font-bold flex items-center gap-2 text-rose-400">
            <AlertTriangle className="w-5 h-5" />
            Important Note
          </h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            The Old Regime is better only if your total deductions (80C, HRA, Medical Insurance) exceed ₹3,75,000 for a salary of ₹12,00,000. Check your rent receipts and LIC premiums carefully.
          </p>
        </div>
      </div>
    </div>
  );
}
