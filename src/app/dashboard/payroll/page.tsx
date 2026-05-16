
"use client"

import React, { useState } from 'react';
import { 
  Users, 
  Calculator, 
  Plus, 
  Save, 
  Loader2, 
  TrendingUp,
  Building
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

  const [formData, setFormData] = useState({
    month: 'October 2024',
    employeeCount: 10,
    totalWages: 500000,
  });

  // Simplified Statutory Rates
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
    if (!user || !db) return;
    setIsSaving(true);

    const payrollData = {
      ...formData,
      epfContribution,
      esiContribution,
      status: 'Pending',
      createdAt: serverTimestamp()
    };

    addDoc(collection(db, 'users', user.uid, 'payroll'), payrollData)
      .then(() => toast({ title: "Payroll Logged", description: "EPF/ESI contributions saved." }))
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Payroll Compliance</h1>
        <p className="text-slate-400">Manage EPF, ESI and monthly wage contributions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-slate-900 border-white/5">
          <CardHeader>
            <CardTitle>Calculate Monthly Contribution</CardTitle>
            <CardDescription> statutory dues are calculated based on gross wages.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Reporting Month</Label>
                <Input value={formData.month} readOnly className="bg-slate-950 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label>Total Employees</Label>
                <Input type="number" value={formData.employeeCount} onChange={e => setFormData({...formData, employeeCount: Number(e.target.value)})} className="bg-slate-950 border-white/10" />
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Gross Wages Subject to EPF/ESI (₹)</Label>
                <Input type="number" value={formData.totalWages} onChange={e => setFormData({...formData, totalWages: Number(e.target.value)})} className="bg-slate-950 border-white/10 h-12" />
              </div>
            </div>

            <div className="pt-6 border-t border-white/5 flex gap-4">
              <Button onClick={handleSave} disabled={isSaving} className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-8">
                {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2" />}
                Save Record
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-indigo-500 text-white shadow-2xl overflow-hidden relative border-none">
            <CardContent className="p-8">
              <h3 className="text-xs font-bold uppercase tracking-widest opacity-80 mb-4">Statutory Liability</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>EPF Share (12%)</span>
                  <span className="font-bold">₹{epfContribution.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>ESI Share (3.25%)</span>
                  <span className="font-bold">₹{esiContribution.toLocaleString()}</span>
                </div>
                <div className="h-px bg-white/20 my-4" />
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold">Total Liability</span>
                  <span className="text-2xl font-black">₹{(epfContribution + esiContribution).toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-white/5">
            <CardHeader><CardTitle className="text-sm">Recent Filings</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {payrollHistory?.map((p, i) => (
                <div key={i} className="flex justify-between items-center p-3 rounded-xl bg-slate-800/50 border border-white/5">
                  <div className="text-xs font-bold">{p.month}</div>
                  <Badge variant="outline" className="text-[10px]">{p.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
