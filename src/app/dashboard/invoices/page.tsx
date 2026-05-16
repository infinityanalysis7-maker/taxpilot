
"use client"

import React from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Download, 
  MoreVertical,
  Filter,
  Loader2,
  Truck,
  Eye,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';

export default function InvoicesList() {
  const { user } = useUser();
  const db = useFirestore();

  const invoicesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'invoices'),
      orderBy('createdAt', 'desc')
    );
  }, [db, user]);

  const { data: invoices, loading } = useCollection(invoicesQuery);

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
            Billing Records
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter glow-text">GST <span className="text-indigo-500">Invoices</span></h1>
          <p className="text-slate-400 text-lg font-medium">Create and manage your professional business bills.</p>
        </div>
        <Link href="/dashboard/invoices/new">
          <Button className="h-14 rounded-2xl px-8 bg-gradient-to-r from-indigo-600 to-indigo-400 hover:scale-105 transition-all shadow-xl shadow-indigo-500/30 font-black uppercase tracking-widest">
            <Plus className="w-5 h-5 mr-3" />
            Create First Invoice
          </Button>
        </Link>
      </div>

      <Card className="glass-card neo-3d border-white/[0.05] p-0 overflow-hidden">
        <CardContent className="p-0">
          <div className="p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center gap-6">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input 
                placeholder="Search invoice #, client, or GSTIN..." 
                className="pl-12 bg-white/[0.03] border-white/10 rounded-xl h-12"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="rounded-xl border-white/10 h-12 px-6 font-black uppercase tracking-widest text-[10px] text-slate-400">
                <Filter className="w-4 h-4 mr-2" />
                Filter
              </Button>
              <Button variant="outline" className="rounded-xl border-white/10 h-12 px-6 font-black uppercase tracking-widest text-[10px] text-slate-400">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 border-b border-white/5">
                <tr>
                  <th className="px-8 py-6">Invoice details</th>
                  <th className="px-8 py-6">Recipient Entity</th>
                  <th className="px-8 py-6">Amount</th>
                  <th className="px-8 py-6">Status</th>
                  <th className="px-8 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03] text-sm">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-24 text-center">
                      <Loader2 className="w-10 h-10 animate-spin text-indigo-400 mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Loading Invoices...</p>
                    </td>
                  </tr>
                ) : invoices?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-24 text-center">
                      <div className="max-w-sm mx-auto space-y-6">
                        <div className="w-20 h-20 bg-indigo-500/5 rounded-3xl flex items-center justify-center mx-auto text-indigo-500/20">
                          <FileText className="w-10 h-10" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">No Invoices Added Yet</p>
                          <p className="text-xs text-slate-600 font-medium mb-8">Create your first GST-compliant invoice to see it listed here in your digital ledger.</p>
                          <Link href="/dashboard/invoices/new">
                            <Button variant="secondary" className="rounded-2xl h-11 px-8 font-black uppercase text-[10px] tracking-widest bg-indigo-600 hover:bg-indigo-500 text-white border-none">Create Your First Invoice</Button>
                          </Link>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : invoices?.map((inv) => (
                  <tr key={inv.id} className="group hover:bg-white/[0.01] transition-colors">
                    <td className="px-8 py-8">
                      <div className="font-black text-white text-base tracking-tight mb-1">{inv.invoiceNumber}</div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{inv.date}</div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="font-black text-slate-200 uppercase tracking-tight mb-1">{inv.clientName}</div>
                      <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">GSTIN: {inv.clientGstin || 'Unregistered'}</div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="font-black text-white text-lg font-mono tracking-tighter">₹{inv.amount?.toLocaleString()}</div>
                      <div className="text-[9px] font-bold text-sky-400/60 uppercase tracking-widest">Inc. {inv.gstRate}% Tax</div>
                    </td>
                    <td className="px-8 py-8">
                      <Badge 
                        variant="outline" 
                        className={`rounded-full font-black px-4 py-1.5 text-[9px] tracking-widest uppercase ${
                          inv.status === 'Paid' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' :
                          inv.status === 'Overdue' ? 'border-rose-500/30 text-rose-400 bg-rose-500/10' :
                          'border-sky-500/30 text-sky-400 bg-sky-500/10'
                        }`}
                      >
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="px-8 py-8 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link href={`/dashboard/invoices/${inv.id}`}>
                          <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-500 hover:text-white hover:bg-indigo-500/10 rounded-xl" title="View PDF">
                            <Eye className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Link href={`/dashboard/invoices/eway-bill/${inv.id}`}>
                           <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-500 hover:text-sky-400 hover:bg-sky-500/10 rounded-xl" title="Generate E-Way Bill">
                            <Truck className="w-4 h-4" />
                          </Button>
                        </Link>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-500 hover:text-white rounded-xl">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-slate-950 border-white/10 text-white rounded-2xl p-2 min-w-[140px]">
                            <DropdownMenuItem className="focus:bg-indigo-500/20 p-3 rounded-xl font-bold cursor-pointer text-xs">Edit Invoice</DropdownMenuItem>
                            <DropdownMenuItem className="focus:bg-rose-500/20 text-rose-400 p-3 rounded-xl font-bold cursor-pointer text-xs">Delete Record</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
