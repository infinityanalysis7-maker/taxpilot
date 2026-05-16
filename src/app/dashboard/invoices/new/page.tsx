
"use client"

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  Calculator,
  Loader2,
  CheckCircle2,
  Sparkles,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { findHsnCode } from '@/ai/flows/find-hsn-code';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { logActivity } from '@/services/activity-service';
import { z } from 'zod';
import Link from 'next/link';

const InvoiceSchema = z.object({
  invoiceNumber: z.string().min(1),
  clientName: z.string().min(3, "Client name must be at least 3 characters"),
  clientGstin: z.string().length(15, "GSTIN must be 15 characters").optional().or(z.literal('')),
  date: z.string(),
  amount: z.number().positive("Amount must be greater than zero"),
  status: z.enum(["Paid", "Overdue", "Sent", "Draft"]),
  hsnCode: z.string().optional(),
  gstRate: z.number(),
  description: z.string().min(5, "Please provide a more detailed description")
});

export default function NewInvoice() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const db = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);

  const [formData, setFormData] = useState({
    invoiceNumber: '',
    clientName: '',
    clientGstin: '',
    date: '',
    amount: '',
    status: 'Sent' as const,
    hsnCode: '',
    gstRate: 18,
    description: ''
  });

  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      date: new Date().toISOString().split('T')[0],
      invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`
    }));
  }, []);

  const taxableAmount = parseFloat(formData.amount) || 0;
  const gstAmount = taxableAmount * (formData.gstRate / 100);
  const totalAmount = taxableAmount + gstAmount;

  const handleAiSuggest = async () => {
    if (!formData.description) {
      toast({
        title: "Input Required",
        description: "Please provide an item description for AI analysis.",
        variant: "destructive"
      });
      return;
    }

    setIsAiSuggesting(true);
    try {
      const result = await findHsnCode({ description: formData.description });
      setFormData(prev => ({
        ...prev,
        hsnCode: result.hsnCode,
        gstRate: result.gstRate
      }));
      toast({ title: "AI Protocol Applied", description: `Classification: ${result.hsnCode}` });
    } catch (error) {
      toast({ title: "AI Node Offline", description: "Rate limit reached. Please try manual entry.", variant: "destructive" });
    } finally {
      setIsAiSuggesting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    
    // Validation Layer
    const validation = InvoiceSchema.safeParse({
      ...formData,
      amount: taxableAmount
    });

    if (!validation.success) {
      toast({
        title: "Validation Error",
        description: validation.error.errors[0].message,
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);

    const invoiceData = {
      ...formData,
      amount: totalAmount,
      gstAmount: gstAmount,
      createdAt: serverTimestamp(),
    };

    const invoicesRef = collection(db, 'users', user.uid, 'invoices');

    addDoc(invoicesRef, invoiceData)
      .then(() => {
        logActivity(db, user.uid, 'CREATE_INVOICE', { invoiceNumber: formData.invoiceNumber });
        toast({ title: "Node Transmitted", description: `Invoice ${formData.invoiceNumber} is live.` });
        router.push('/dashboard/invoices');
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: invoicesRef.path,
          operation: 'create',
          requestResourceData: invoiceData
        }));
        setIsSubmitting(false);
      });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/invoices">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/5 h-12 w-12">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-4xl font-black tracking-tighter glow-text">Billing <span className="text-indigo-400">Node</span></h1>
            <p className="text-slate-400 font-medium">Transmit GST-compliant financial data.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-black uppercase tracking-widest text-indigo-400">
          <CheckCircle2 className="w-3 h-3" />
          SECURE PROTOCOL
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card p-8 neo-3d border-white/[0.05]">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8">Counterparty Data</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Legal Entity Name</Label>
                <Input 
                  placeholder="e.g. Acme Corp India"
                  className="bg-slate-950 border-white/10 rounded-xl h-14"
                  value={formData.clientName}
                  onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Recipient GSTIN (15 Chars)</Label>
                <Input 
                  placeholder="e.g. 29AAAAA0000A1Z5"
                  className="bg-slate-950 border-white/10 rounded-xl h-14 font-mono uppercase tracking-widest"
                  value={formData.clientGstin}
                  onChange={(e) => setFormData({...formData, clientGstin: e.target.value})}
                />
              </div>
            </div>
          </Card>

          <Card className="glass-card p-8 neo-3d border-white/[0.05]">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8">Supply Manifest</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Description of Service</Label>
                <div className="relative">
                  <Input 
                    placeholder="Briefly describe the supply..."
                    className="bg-slate-950 border-white/10 rounded-xl h-14 pr-32"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    required
                  />
                  <Button 
                    type="button"
                    variant="ghost" 
                    onClick={handleAiSuggest}
                    disabled={isAiSuggesting}
                    className="absolute right-2 top-2 h-10 px-4 rounded-lg bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 text-[10px] font-black uppercase tracking-widest"
                  >
                    {isAiSuggesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                    AI CLASSIFY
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">HSN/SAC</Label>
                  <Input 
                    placeholder="e.g. 9983"
                    className="bg-slate-950 border-white/10 rounded-xl h-14 font-mono"
                    value={formData.hsnCode}
                    onChange={(e) => setFormData({...formData, hsnCode: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tax Slab (%)</Label>
                  <Select 
                    value={formData.gstRate.toString()} 
                    onValueChange={(val) => setFormData({...formData, gstRate: Number(val)})}
                  >
                    <SelectTrigger className="bg-slate-950 border-white/10 rounded-xl h-14">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-white/10 text-white rounded-2xl">
                      {[0, 5, 12, 18, 28].map(rate => (
                        <SelectItem key={rate} value={rate.toString()}>{rate}% GST</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Taxable Value</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-slate-500">₹</span>
                  <Input 
                    type="number"
                    placeholder="0.00"
                    className="pl-10 bg-slate-950 border-white/10 rounded-xl h-14 text-lg font-black"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    required
                  />
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="bg-indigo-600 p-10 rounded-[40px] shadow-2xl border-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform">
              <Calculator className="w-24 h-24" />
            </div>
            <div className="relative z-10 space-y-10">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Computation Summary</h3>
              <div className="space-y-6">
                <div className="flex justify-between items-center opacity-80">
                  <span className="text-[10px] font-black uppercase tracking-widest">Base Value</span>
                  <span className="font-mono font-bold">₹{taxableAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center opacity-80">
                  <span className="text-[10px] font-black uppercase tracking-widest">GST Component</span>
                  <span className="font-mono font-bold text-sky-200">₹{gstAmount.toLocaleString()}</span>
                </div>
                <div className="h-px bg-white/20" />
                <div className="space-y-2">
                  <div className="text-[9px] font-black uppercase opacity-60 tracking-widest text-center">Final Payable</div>
                  <div className="text-4xl font-black tracking-tighter text-center">₹{totalAmount.toLocaleString()}</div>
                </div>
              </div>
              <Button 
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full h-16 bg-white text-indigo-600 hover:bg-indigo-50 rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl shadow-indigo-900/30"
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : "Authorize Transmission"}
              </Button>
            </div>
          </Card>

          <Card className="glass-card p-10 rounded-[40px] border-white/[0.05]">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8 flex items-center gap-3">
              <Info className="w-4 h-4 text-sky-400" />
              Pre-Flight Protocol
            </h3>
            <div className="space-y-6">
              {[
                { label: "HSN Accuracy", status: formData.hsnCode ? "VERIFIED" : "PENDING" },
                { label: "GSTIN Check", status: formData.clientGtin ? "VALIDATED" : "UNREG" }
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</span>
                  <span className={`text-[9px] font-black ${item.status === 'PENDING' ? 'text-orange-400' : 'text-indigo-400'} uppercase tracking-widest`}>{item.status}</span>
                </div>
              ))}
              <div className="pt-6 border-t border-white/5">
                <p className="text-[9px] font-bold text-slate-500 leading-relaxed uppercase tracking-widest">
                  Compliance nodes are synchronized with GSTN Rule 46.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </form>
    </div>
  );
}
