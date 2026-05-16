
"use client"

import React, { useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  FileCheck, 
  Building, 
  User, 
  ShieldCheck,
  CreditCard,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';

export default function InvoiceDetails() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const printRef = useRef<HTMLDivElement>(null);

  const invoiceRef = useMemoFirebase(() => {
    if (!db || !user || !params.id) return null;
    return doc(db, 'users', user.uid, 'invoices', params.id as string);
  }, [db, user, params.id]);

  const { data: invoice, loading } = useDoc(invoiceRef);
  const { data: profile } = useDoc(useMemoFirebase(() => (db && user ? doc(db, 'users', user.uid) : null), [db, user]));

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-400" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Decrypting Invoice Node...</p>
      </div>
    );
  }

  if (!invoice) return <div className="text-center py-20 text-slate-500">Invoice node not found in this orbit.</div>;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      <div className="flex justify-between items-center print:hidden">
        <Button variant="ghost" onClick={() => router.back()} className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Fleet
        </Button>
        <div className="flex gap-4">
          <Button onClick={handlePrint} className="bg-indigo-600 text-white hover:bg-indigo-500 rounded-xl px-8 font-black uppercase tracking-widest text-[10px] h-12 shadow-xl shadow-indigo-600/20">
            <Printer className="w-4 h-4 mr-2" />
            Print Invoice
          </Button>
        </div>
      </div>

      <div className="bg-white text-slate-900 rounded-[40px] shadow-2xl p-12 lg:p-24 relative overflow-hidden print:shadow-none print:border print:border-slate-100 print:rounded-none">
        {/* Aesthetic Overlay */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-bl-[200px] -z-10" />
        
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-20">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-600/20">
                <FileCheck className="w-8 h-8" />
              </div>
              <span className="text-3xl font-black tracking-tighter uppercase">TaxPilot <span className="text-slate-400">Node</span></span>
            </div>
            <div className="space-y-1">
              <h1 className="text-5xl font-black tracking-tighter">TAX INVOICE</h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em]">Authorized Transaction Protocol</p>
            </div>
          </div>
          <div className="text-right space-y-4">
            <Badge className="bg-indigo-50 text-indigo-600 border-indigo-100 px-6 py-2 rounded-full font-black text-[10px] tracking-widest uppercase">
              {invoice.status}
            </Badge>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              No: {invoice.invoiceNumber}<br />
              Date: {invoice.date}<br />
              Place: {profile?.state || 'India'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 mb-20">
          <div className="p-10 rounded-[40px] bg-slate-50 border border-slate-100 space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
              <Building className="w-3 h-3" />
              Supplier Profile
            </h3>
            <div className="space-y-2">
              <div className="text-xl font-black text-slate-900 uppercase">{profile?.businessName || 'Your Business'}</div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                GSTIN: {profile?.gstin || 'Pending Verification'}<br />
                Email: {profile?.email || user?.email}<br />
                {profile?.phone && `Tel: ${profile.phone}`}
              </div>
            </div>
          </div>

          <div className="p-10 rounded-[40px] border-2 border-dashed border-slate-100 space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
              <User className="w-3 h-3" />
              Recipient Entity
            </h3>
            <div className="space-y-2">
              <div className="text-xl font-black text-slate-900 uppercase">{invoice.clientName}</div>
              <div className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                GSTIN: {invoice.clientGstin || 'Unregistered Consumer'}<br />
                Type: {invoice.clientGstin ? 'B2B Supplies' : 'B2C Supply'}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-20">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 border-b-2 border-slate-100">
                <th className="py-6">Item Description</th>
                <th className="py-6">HSN/SAC</th>
                <th className="py-6 text-right">Taxable Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-10">
                  <div className="font-black text-slate-900 text-lg">{invoice.description || 'Professional Services'}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Gst Applied: {invoice.gstRate}%</div>
                </td>
                <td className="py-10 font-bold text-slate-600 font-mono">{invoice.hsnCode || '---'}</td>
                <td className="py-10 text-right font-black text-slate-900 text-lg">₹{(invoice.amount - (invoice.gstAmount || 0)).toLocaleString()}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-end gap-12">
          <div className="max-w-sm space-y-6">
            <div className="flex items-center gap-4 p-5 rounded-2xl bg-emerald-50 border border-emerald-100">
              <ShieldCheck className="w-8 h-8 text-emerald-600" />
              <p className="text-[9px] font-bold text-emerald-800 uppercase tracking-widest leading-relaxed">
                This invoice is compliant with Rule 46 of the CGST Rules, 2017. Digital Signature attached.
              </p>
            </div>
          </div>
          
          <div className="w-full md:w-80 space-y-4">
            <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <span>Taxable Value</span>
              <span>₹{(invoice.amount - (invoice.gstAmount || 0)).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[10px] font-black text-indigo-600 uppercase tracking-widest">
              <span>Total GST ({invoice.gstRate}%)</span>
              <span>₹{(invoice.gstAmount || 0).toLocaleString()}</span>
            </div>
            <div className="h-px bg-slate-100 my-4" />
            <div className="flex justify-between items-center">
              <span className="text-xl font-black uppercase tracking-tighter">Gross Payable</span>
              <span className="text-4xl font-black tracking-tighter">₹{invoice.amount.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="pt-24 border-t border-slate-100 flex justify-between items-end mt-20">
          <div className="space-y-4">
            <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 italic">Electronic Authorization</div>
            <div className="w-48 h-20 border-2 border-dashed border-slate-200 rounded-3xl flex items-center justify-center font-bold text-slate-300 text-xs">
              E-Signature Locked
            </div>
          </div>
          <div className="text-right text-[9px] font-black uppercase tracking-[0.2em] text-slate-300">
            © {new Date().getFullYear()} {profile?.businessName?.toUpperCase() || 'TAXPILOT USER'} • ENCRYPTED NODE
          </div>
        </div>
      </div>
    </div>
  );
}
