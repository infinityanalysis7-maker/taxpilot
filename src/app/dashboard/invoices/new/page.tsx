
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
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import Link from 'next/link';

export default function NewInvoice() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const db = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    invoiceNumber: '', // Will be set on mount to avoid hydration mismatch
    clientName: '',
    clientGstin: '',
    date: new Date().toISOString().split('T')[0],
    amount: '',
    status: 'Sent'
  });

  useEffect(() => {
    // Set random ID only on client side
    setFormData(prev => ({
      ...prev,
      invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`
    }));
  }, []);

  const gstRate = 0.18; // Default 18% GST
  const taxableAmount = parseFloat(formData.amount) || 0;
  const gstAmount = taxableAmount * gstRate;
  const totalAmount = taxableAmount + gstAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    
    if (!formData.clientName || !formData.amount) {
      toast({
        title: "Missing Fields",
        description: "Please fill in all required fields.",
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
        toast({
          title: "Invoice Created",
          description: `Invoice ${formData.invoiceNumber} has been generated successfully.`,
        });
        router.push('/dashboard/invoices');
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: invoicesRef.path,
          operation: 'create',
          requestResourceData: invoiceData
        });
        errorEmitter.emit('permission-error', permissionError);
        setIsSubmitting(false);
      });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/invoices">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/5">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Create New Invoice</h1>
          <p className="text-slate-400">Generate a GST-compliant invoice for your client.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="text-lg">Client Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="clientName">Client Name *</Label>
                <Input 
                  id="clientName"
                  placeholder="e.g. Acme Corp India"
                  className="bg-slate-950 border-white/10 rounded-xl"
                  value={formData.clientName}
                  onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientGstin">Client GSTIN (Optional)</Label>
                <Input 
                  id="clientGstin"
                  placeholder="e.g. 29AAAAA0000A1Z5"
                  className="bg-slate-950 border-white/10 rounded-xl font-mono"
                  value={formData.clientGstin}
                  onChange={(e) => setFormData({...formData, clientGstin: e.target.value})}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="text-lg">Billing Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="invoiceNumber">Invoice #</Label>
                  <Input 
                    id="invoiceNumber"
                    className="bg-slate-950 border-white/10 rounded-xl font-bold text-indigo-400"
                    value={formData.invoiceNumber}
                    readOnly
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Invoice Date</Label>
                  <Input 
                    id="date"
                    type="date"
                    className="bg-slate-950 border-white/10 rounded-xl"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Taxable Amount (Excl. GST) *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-slate-500">₹</span>
                  <Input 
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    className="pl-8 bg-slate-950 border-white/10 rounded-xl"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData({...formData, status: value})}
                >
                  <SelectTrigger className="bg-slate-950 border-white/10 rounded-xl">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-900 border-white/10 text-white">
                    <SelectItem value="Sent">Sent</SelectItem>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-indigo-500 text-white shadow-2xl border-none overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Calculator className="w-24 h-24" />
            </div>
            <CardHeader>
              <CardTitle className="text-sm font-bold uppercase tracking-widest opacity-80">Invoice Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 relative z-10">
              <div className="flex justify-between items-center opacity-80">
                <span>Taxable Value</span>
                <span className="font-mono">₹{taxableAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center opacity-80">
                <span>GST (18%)</span>
                <span className="font-mono">₹{gstAmount.toLocaleString()}</span>
              </div>
              <div className="h-px bg-white/20 my-2" />
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold">Total Amount</span>
                <span className="text-2xl font-black font-mono">₹{totalAmount.toLocaleString()}</span>
              </div>

              <Button 
                className="w-full mt-6 bg-white text-indigo-600 hover:bg-indigo-50 rounded-xl h-14 font-black text-lg shadow-xl shadow-indigo-700/20"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    Save Invoice
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <div className="p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex gap-4">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-emerald-400">GST Compliance</h4>
              <p className="text-xs text-slate-400 mt-1">This invoice will include auto-generated HSN summaries and GST breakdown for your GSTR-1 filings.</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
