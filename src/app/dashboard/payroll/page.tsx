"use client"

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calculator, 
  Plus, 
  Save, 
  Loader2, 
  TrendingUp,
  Building,
  History
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export default function PayrollPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [formData, setFormData] = useState({
    month: '',
    employeeCount: 5,
    totalWages: 100000,
  });

  // Hydration fix: Set dynamic dates only after component mounts on client
  useEffect(() => {
    const now = new Date();
    setFormData(prev => ({
      ...prev,
      month: now.toLocaleString('default', { month: 'long', year: 'numeric' }),
    }));
    setMounted(true);
  }, []);

  // Statutory Rates for India
  const epfRate = 0.12; // Employer share
  const esiRate = 0.0325; // Employer share
  const epfContribution = formData.totalWages * epfRate;
  const esiContribution = formData.totalWages * esiRate;

  const payrollQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'payroll'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: payrollHistory, loading } = useCollection(payrollQuery);

  const handleSave = async () => {
    if (!user || !db || formData.totalWages <= 0) {
      toast({ title: "Invalid Data", description: "Please enter valid wages.", variant: "destructive" });
      return;
    }
    setIsSaving(true);

    const payrollData = {
      ...formData,
      epfContribution,
      esiContribution,
      status: 'Pending',
      createdAt: serverTimestamp()
    };

    addDoc(collection(db, 'users', user.uid, 'payroll'), payrollData)
      .then(() => toast({ title: "Payroll Logged", description: "EPF/ESI contributions saved successfully." }))
      .catch(() => toast({ title: "Sync Error", description: "Could not save payroll record.", variant: "destructive" }))
      .finally(() => setIsSaving(false));
  };

  if (!mounted) return null;

  return (
    <div className="space-y-10 pb-20">
      <div>
        <Badge variant="outline" className="bg-rose-500/5 text-rose-400 border-rose-500/10 rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase mb-2">
          Statutory Compliance
        </Badge>
        <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">Payroll <span className="text-rose-500">Center</span></h1>
        <p className="text-slate-400 text-base font-medium mt-1">Manage monthly PF, ESI and wage records for your staff.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 glass-card">
          <CardHeader className="border-b border-white/5 p-8">
            <CardTitle className="text-xl font-bold">Monthly Contribution Calculator</CardTitle>
            <CardDescription className="text-slate-500">Calculates mandatory employer dues based on gross wages.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Reporting Period</Label>
                <Input value={formData.month} readOnly className="bg-slate-950 border-white/5 h-12 text-slate-300 font-bold" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Total Active Staff</Label>
                <Input 
                  type="number" 
                  value={formData.employeeCount} 
                  onChange={e => setFormData({...formData, employeeCount: Number(e.target.value)})} 
                  className="bg-slate-950 border-white/10 h-12" 
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Total Gross Wages (₹)</Label>
                <div className="relative">
                   <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">₹</span>
                   <Input 
                    type="number" 
                    value={formData.totalWages} 
                    onChange={e => setFormData({...formData, totalWages: Number(e.target.value)})} 
                    className="bg-slate-950 border-white/10 h-14 pl-10 text-lg font-black" 
                  />
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-white/5">
              <Button 
                onClick={handleSave} 
                disabled={isSaving} 
                className="w-full md:w-auto h-12 bg-rose-600 hover:bg-rose-500 text-white rounded-xl px-10 font-bold uppercase text-[10px] tracking-widest transition-all shadow-lg shadow-rose-600/20"
              >
                {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                Authorize Record
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="bg-rose-600 p-10 rounded-[40px] shadow-2xl border-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform">
              <Calculator className="w-24 h-24" />
            </div>
            <div className="relative z-10 space-y-10">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 text-white">Statutory Liability</h3>
              <div className="space-y-6">
                <div className="flex justify-between items-center opacity-90">
                  <span className="text-[10px] font-bold uppercase tracking-widest">EPF Share (12%)</span>
                  <span className="font-mono font-black text-lg text-white">₹{epfContribution.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center opacity-90">
                  <span className="text-[10px] font-bold uppercase tracking-widest">ESI Share (3.25%)</span>
                  <span className="font-mono font-black text-lg text-white">₹{esiContribution.toLocaleString()}</span>
                </div>
                <div className="h-px bg-white/20" />
                <div className="space-y-2">
                  <div className="text-[9px] font-black uppercase opacity-60 tracking-widest text-center">Total Payable</div>
                  <div className="text-4xl font-black tracking-tighter text-center text-white">₹{(epfContribution + esiContribution).toLocaleString()}</div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-8">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-6 flex items-center gap-2">
              <History className="w-3 h-3" />
              Recent Filings
            </h3>
            <div className="space-y-3">
              {loading ? (
                 <div className="flex justify-center py-4"><Loader2 className="w-4 h-4 animate-spin text-rose-500" /></div>
              ) : payrollHistory?.length === 0 ? (
                <p className="text-[10px] font-bold text-slate-600 uppercase text-center py-4">No records found</p>
              ) : payrollHistory?.slice(0, 5).map((p: any, i) => (
                <div key={i} className="flex justify-between items-center p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-rose-500/20 transition-all group">
                  <div>
                    <div className="text-[11px] font-bold text-slate-200">{p.month}</div>
                    <div className="text-[9px] text-slate-500 font-bold uppercase mt-0.5">₹{p.totalWages.toLocaleString()} Gross</div>
                  </div>
                  <Badge variant="outline" className="text-[9px] font-black uppercase rounded-full border-emerald-500/20 text-emerald-400 bg-emerald-500/5 px-3">
                    {p.status}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}