
"use client"

import React, { useState } from 'react';
import { 
  Calculator, 
  AlertTriangle, 
  ArrowRight, 
  ExternalLink,
  ShieldAlert,
  Calendar,
  IndianRupee,
  Clock,
  Info
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { differenceInDays, parseISO } from 'date-fns';

export default function PenaltyCalculator() {
  const [returnType, setReturnType] = useState('GSTR-1');
  const [dueDate, setDueDate] = useState('');
  const [fileDate, setFileDate] = useState('');
  const [taxLiability, setTaxLiability] = useState(0);

  const calculate = () => {
    if (!dueDate || !fileDate) return null;
    
    const d1 = parseISO(dueDate);
    const d2 = parseISO(fileDate);
    const days = Math.max(0, differenceInDays(d2, d1));
    
    // GSTR Penalty Rules FY 25-26: ₹50/day (₹25 CGST + ₹25 SGST)
    // Interest: 18% p.a. on tax liability
    const lateFee = days * 50; 
    const interest = (taxLiability * 0.18 * days) / 365;
    
    return { days, lateFee, interest: Math.round(interest), total: Math.round(lateFee + interest) };
  };

  const results = calculate();

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="space-y-1">
        <Badge className="bg-rose-500/10 text-rose-400 border-rose-500/10 uppercase text-[9px] font-black tracking-widest px-3 py-1 rounded-full">Late Fee Tool</Badge>
        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">Penalty <span className="text-rose-500">Calculator</span></h1>
        <p className="text-slate-400 text-lg">Calculate fines and interest for late government filings for FY 2025-26.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 glass-card p-10 border-white/[0.05]">
          <div className="space-y-8">
            <div className="space-y-4">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Select What You Are Filing</Label>
              <Select value={returnType} onValueChange={setReturnType}>
                <SelectTrigger className="bg-slate-950 border-white/5 h-14 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-white/10 text-white rounded-2xl">
                  <SelectItem value="GSTR-1">GSTR-1 (Monthly Sales)</SelectItem>
                  <SelectItem value="GSTR-3B">GSTR-3B (Tax Payment)</SelectItem>
                  <SelectItem value="ITR">Income Tax Return (ITR)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Original Due Date</Label>
                <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="bg-slate-950 border-white/5 h-14 rounded-xl" />
              </div>
              <div className="space-y-4">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Actual Filing Date</Label>
                <Input type="date" value={fileDate} onChange={e => setFileDate(e.target.value)} className="bg-slate-950 border-white/5 h-14 rounded-xl" />
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Tax Amount Due</Label>
              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <Input 
                  type="number" 
                  value={taxLiability} 
                  onChange={e => setTaxLiability(Number(e.target.value))} 
                  placeholder="0.00"
                  className="pl-12 bg-slate-950 border-white/5 h-14 rounded-xl font-bold"
                />
              </div>
              <p className="text-[9px] text-slate-600 font-bold uppercase">Interest is only charged if you had tax to pay.</p>
            </div>
          </div>
        </Card>

        <div className="space-y-8">
          <Card className={`p-10 rounded-[40px] shadow-2xl border-none relative overflow-hidden transition-all duration-500 ${results && results.total > 0 ? 'bg-rose-600' : 'bg-emerald-600'}`}>
             <div className="absolute top-0 right-0 p-10 opacity-10">
               <ShieldAlert className="w-24 h-24" />
             </div>
             <div className="relative z-10 space-y-10 text-white">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 text-center">Your Summary</h3>
                
                {!results ? (
                  <div className="text-center py-10 opacity-60">
                    <Calculator className="w-12 h-12 mx-auto mb-4" />
                    <p className="text-[10px] font-black uppercase tracking-widest">Enter dates above</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center opacity-80">
                      <span className="text-[9px] font-black uppercase tracking-widest">Days Delayed</span>
                      <span className="font-bold">{results.days} Days</span>
                    </div>
                    <div className="flex justify-between items-center opacity-80">
                      <span className="text-[9px] font-black uppercase tracking-widest">Late Fee (GSTR)</span>
                      <span className="font-mono font-black">₹{results.lateFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center opacity-80">
                      <span className="text-[9px] font-black uppercase tracking-widest">Interest (18% p.a.)</span>
                      <span className="font-mono font-black">₹{results.interest.toLocaleString()}</span>
                    </div>
                    <div className="h-px bg-white/20" />
                    <div className="text-center">
                      <div className="text-[9px] font-black uppercase opacity-60 tracking-widest mb-2">Total Fine to Pay</div>
                      <div className="text-5xl font-black tracking-tighter">₹{results.total.toLocaleString()}</div>
                    </div>
                    <a href="https://services.gst.gov.in/services/login" target="_blank" rel="noreferrer">
                      <Button className="w-full h-14 bg-white text-rose-600 hover:bg-slate-100 rounded-2xl font-black uppercase text-[10px] tracking-widest mt-4">
                        File Now to Stop Fines
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </a>
                  </div>
                )}
             </div>
          </Card>

          <Card className="glass-card p-8 border-white/[0.05]">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <Clock className="w-3 h-3" />
              Standard Deadlines
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span className="text-slate-500 italic">GSTR-1</span>
                <span className="text-white">11th of Next Month</span>
              </div>
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span className="text-slate-500 italic">GSTR-3B</span>
                <span className="text-white">20th of Next Month</span>
              </div>
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span className="text-slate-500 italic">ITR-1/4</span>
                <span className="text-white">July 31st, 2026</span>
              </div>
            </div>
          </Card>
          
          <div className="flex items-start gap-3 p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
            <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p className="text-[9px] text-slate-500 font-bold uppercase leading-relaxed tracking-wider">
              Note: This calculator uses standard GST rules. Individual state rules or special tax slabs may vary.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
