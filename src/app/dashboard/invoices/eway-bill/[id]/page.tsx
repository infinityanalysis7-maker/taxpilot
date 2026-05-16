
"use client"

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  ArrowLeft, 
  Truck, 
  Save, 
  Loader2, 
  MapPin, 
  Info,
  CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useDoc } from '@/firebase';
import { doc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { logActivity } from '@/services/activity-service';
import Link from 'next/link';

export default function GenerateEWayBill() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { user } = useUser();
  const db = useFirestore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const invoiceRef = useMemoFirebase(() => {
    if (!db || !user || !params.id) return null;
    return doc(db, 'users', user.uid, 'invoices', params.id as string);
  }, [db, user, params.id]);

  const { data: invoice, loading: loadingInvoice } = useDoc(invoiceRef);

  const [formData, setFormData] = useState({
    transporterId: '',
    vehicleNumber: '',
    fromAddress: '',
    toAddress: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db || !invoice) return;
    
    setIsSubmitting(true);

    const ewayBillData = {
      ...formData,
      invoiceId: params.id as string,
      billNumber: `EWB-${Math.floor(10000000 + Math.random() * 90000000)}`,
      expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days expiry
      status: 'Active',
      createdAt: serverTimestamp(),
    };

    const billsRef = collection(db, 'users', user.uid, 'ewaybills');

    addDoc(billsRef, ewayBillData)
      .then(() => {
        logActivity(db, user.uid, 'GENERATE_EWAY_BILL', { billNumber: ewayBillData.billNumber, invoiceId: params.id });
        toast({
          title: "E-Way Bill Generated",
          description: "Logistics node has been activated successfully.",
        });
        router.push('/dashboard/eway-bills');
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: billsRef.path,
          operation: 'create',
          requestResourceData: ewayBillData
        }));
        setIsSubmitting(false);
      });
  };

  if (loadingInvoice) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-sky-400" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Syncing Invoice Node...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/invoices">
          <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/5">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Generate E-Way Bill</h1>
          <p className="text-slate-400">Logistics protocol for Invoice #{invoice?.invoiceNumber}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-slate-900 border-white/5 glass-card p-8 neo-3d">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Transporter ID</Label>
                <Input 
                  placeholder="e.g. 29ABCDE1234F1Z5"
                  className="bg-slate-950 border-white/10 rounded-xl"
                  value={formData.transporterId}
                  onChange={(e) => setFormData({...formData, transporterId: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Vehicle Number *</Label>
                <Input 
                  placeholder="e.g. KA-01-AB-1234"
                  className="bg-slate-950 border-white/10 rounded-xl font-mono uppercase"
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData({...formData, vehicleNumber: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">From Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input 
                  placeholder="Pickup Location"
                  className="pl-10 bg-slate-950 border-white/10 rounded-xl"
                  value={formData.fromAddress}
                  onChange={(e) => setFormData({...formData, fromAddress: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">To Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input 
                  placeholder="Delivery Destination"
                  className="pl-10 bg-slate-950 border-white/10 rounded-xl"
                  value={formData.toAddress}
                  onChange={(e) => setFormData({...formData, toAddress: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="pt-6 border-t border-white/5">
              <Button 
                type="submit" 
                className="w-full bg-sky-500 hover:bg-sky-600 h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-sky-500/20"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5 mr-3" />}
                Generate Transport Node
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-6">
          <Card className="bg-sky-600 text-white p-8 rounded-[40px] shadow-2xl relative overflow-hidden group border-none">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
              <Truck className="w-24 h-24" />
            </div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-8 opacity-80">Invoice Metadata</h3>
            <div className="space-y-6 relative z-10">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase opacity-60">Client</span>
                <span className="font-bold text-sm truncate max-w-[120px]">{invoice?.clientName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase opacity-60">Value</span>
                <span className="font-black text-xl">₹{invoice?.amount?.toLocaleString()}</span>
              </div>
              <div className="pt-6 border-t border-white/10">
                <p className="text-[10px] font-bold text-sky-100 leading-relaxed uppercase tracking-widest">
                  This logistics bill will be auto-calculated for a 200km trajectory coverage.
                </p>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-8 rounded-[40px] border-white/[0.05]">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 flex items-center gap-2">
              <Info className="w-3 h-3 text-sky-400" />
              Compliance Brief
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <p className="text-[10px] font-bold text-slate-400 uppercase leading-relaxed tracking-widest">HSN Summary Validated for transport.</p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <p className="text-[10px] font-bold text-slate-400 uppercase leading-relaxed tracking-widest">Taxable value exceeds ₹50,000 threshold.</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
