
"use client"

import React, { useState, useRef } from 'react';
import { 
  Plus, 
  Upload, 
  Loader2, 
  Receipt, 
  Search, 
  Filter, 
  CheckCircle2, 
  Sparkles,
  Camera,
  MoreVertical,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { processReceipt } from '@/ai/flows/process-receipt';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { logActivity } from '@/services/activity-service';

export default function ExpensesTracker() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const expensesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'expenses'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: expenses, loading } = useCollection(expensesQuery);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !db) return;

    setIsProcessing(true);
    toast({ title: "Analysis Active", description: "AI is reading your receipt..." });

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUri = reader.result as string;
        
        // Call Genkit Flow
        const result = await processReceipt({ photoDataUri: dataUri });
        
        // Save to Firestore
        const expenseData = {
          ...result,
          createdAt: serverTimestamp(),
        };

        const expenseRef = collection(db, 'users', user.uid, 'expenses');
        addDoc(expenseRef, expenseData)
          .then(() => {
            logActivity(db, user.uid, 'SCAN_RECEIPT', { merchant: result.merchantName, amount: result.totalAmount });
            toast({ title: "Expense Saved", description: `Recorded ₹${result.totalAmount} from ${result.merchantName}` });
          })
          .catch(err => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: expenseRef.path,
              operation: 'create',
              requestResourceData: expenseData
            }));
          });
      };
      reader.readAsDataURL(file);
    } catch (error: any) {
      const isQuota = error.message?.includes('quota') || error.message?.includes('rate');
      toast({ 
        title: isQuota ? "AI Quota Reached" : "AI Sync Error", 
        description: isQuota ? "Please wait 60s for next scan." : "Could not read receipt data.", 
        variant: "destructive" 
      });
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const deleteExpense = (id: string) => {
    if (!user || !db) return;
    const expenseRef = doc(db, 'users', user.uid, 'expenses', id);
    deleteDoc(expenseRef)
      .then(() => {
        logActivity(db, user.uid, 'DELETE_EXPENSE', { id });
      })
      .catch(e => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: expenseRef.path,
          operation: 'delete'
        }));
      });
  };

  const totalGstCredit = expenses?.reduce((acc, exp) => acc + (exp.gstAmount || 0), 0) || 0;

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
            Tax Savings (ITC)
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter glow-text">Expense <span className="text-indigo-500">Scanner</span></h1>
          <p className="text-slate-400 text-lg">AI receipt scanning to claim your Input Tax Credit automatically.</p>
        </div>
        <div className="flex gap-4">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileUpload}
          />
          <Button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="h-14 rounded-2xl px-8 bg-indigo-600 hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-500/30 font-black uppercase tracking-widest"
          >
            {isProcessing ? <Loader2 className="animate-spin mr-3" /> : <Camera className="w-5 h-5 mr-3" />}
            Scan Receipt
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <Card className="lg:col-span-3 bg-slate-900 border-white/5 glass-card p-0 overflow-hidden neo-3d">
          <div className="p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input placeholder="Search merchant, category..." className="pl-12 bg-white/[0.03] border-white/10 rounded-xl" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 border-b border-white/5">
                <tr>
                  <th className="px-8 py-6">Merchant & Category</th>
                  <th className="px-8 py-6">Date</th>
                  <th className="px-8 py-6">Amount</th>
                  <th className="px-8 py-6">Tax Credit</th>
                  <th className="px-8 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-24 text-center">
                      <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Loading Expenses...</p>
                    </td>
                  </tr>
                ) : expenses?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-24 text-center">
                      <div className="max-w-sm mx-auto space-y-6">
                        <div className="w-20 h-20 bg-indigo-500/5 rounded-3xl flex items-center justify-center mx-auto text-indigo-500/20">
                          <Receipt className="w-10 h-10" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">No Expenses Added Yet</p>
                          <p className="text-xs text-slate-600 font-medium mb-8">Scan business receipts to automatically track your expenses and claim GST credits.</p>
                          <Button onClick={() => fileInputRef.current?.click()} className="rounded-2xl h-11 px-8 font-black uppercase text-[10px] tracking-widest bg-indigo-600 hover:bg-indigo-500 text-white border-none">Scan First Receipt</Button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : expenses?.map((exp) => (
                  <tr key={exp.id} className="group hover:bg-white/[0.01] transition-colors">
                    <td className="px-8 py-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 shadow-inner">
                          <Receipt className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-black text-white text-base tracking-tight">{exp.merchantName}</div>
                          <Badge variant="outline" className="mt-1 text-[9px] font-black uppercase tracking-widest bg-white/5 border-white/5 text-slate-400">{exp.category}</Badge>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="text-sm font-bold text-slate-400 font-mono">{exp.date}</div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="font-black text-white text-base font-mono">₹{exp.totalAmount.toLocaleString()}</div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="font-black text-emerald-400 text-base font-mono">₹{exp.gstAmount.toLocaleString()}</div>
                    </td>
                    <td className="px-8 py-8 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-slate-600 hover:text-white"><MoreVertical className="w-5 h-5" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-slate-950 border-white/10 text-white rounded-2xl p-2">
                          <DropdownMenuItem className="focus:bg-indigo-500/20 rounded-xl p-3 font-bold text-xs">View Receipt</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => deleteExpense(exp.id)} className="focus:bg-rose-500/20 text-rose-400 rounded-xl p-3 font-bold text-xs">Delete Record</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-8">
          <Card className="bg-indigo-600 p-10 rounded-[40px] shadow-2xl border-none relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform">
              <Sparkles className="w-24 h-24" />
            </div>
            <div className="relative z-10 space-y-10">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Tax Credit Summary</h3>
              <div className="space-y-6">
                <div>
                  <div className="text-[9px] font-black uppercase opacity-60 mb-2 tracking-widest">Available Credit (ITC)</div>
                  <div className="text-4xl font-black tracking-tighter">₹{totalGstCredit.toLocaleString()}</div>
                </div>
                <div className="pt-6 border-t border-white/10">
                  <p className="text-[10px] font-bold text-indigo-100 leading-relaxed uppercase tracking-widest">
                    This amount will be used to reduce your final GST payment in your monthly returns.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-10 rounded-[40px] neo-3d border-white/[0.05]">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              AI Status
            </h3>
            <div className="space-y-6">
              {[
                { label: "Merchant Reading", status: "Active" },
                { label: "Tax Extraction", status: "Active" },
                { label: "Auto Categorization", status: "Active" }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</span>
                  <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{item.status}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
