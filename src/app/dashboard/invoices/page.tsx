
"use client"

import React from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Download, 
  Share2, 
  MoreVertical,
  Filter,
  ArrowUpRight,
  Loader2,
  Truck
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
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">GST Invoices</h1>
          <p className="text-slate-400">Generate, track, and manage all your GST-compliant invoices.</p>
        </div>
        <Link href="/dashboard/invoices/new">
          <Button className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-6 h-12 shadow-lg shadow-indigo-500/20">
            <Plus className="w-4 h-4 mr-2" />
            New Invoice
          </Button>
        </Link>
      </div>

      <Card className="bg-slate-900 border-white/5">
        <CardContent className="p-0">
          <div className="p-6 border-b border-white/5 flex flex-col md:flex-row md:items-center gap-4">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input 
                placeholder="Search by client name, invoice number, or GSTIN..." 
                className="pl-10 bg-slate-950 border-white/10 rounded-xl"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="bg-slate-900 border-white/5 rounded-xl">
                <Filter className="w-4 h-4 mr-2" />
                Filters
              </Button>
              <Button variant="outline" className="bg-slate-900 border-white/5 rounded-xl">
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] font-bold uppercase tracking-widest text-slate-500 border-b border-white/5">
                <tr>
                  <th className="px-6 py-4">Invoice Details</th>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {loading && (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mx-auto mb-4" />
                      <p className="text-slate-500">Loading your invoices...</p>
                    </td>
                  </tr>
                )}
                
                {!loading && invoices?.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-20 text-center">
                      <p className="text-slate-400 mb-4">No invoices found. Create your first one!</p>
                      <Link href="/dashboard/invoices/new">
                        <Button variant="secondary" className="rounded-xl">Create Invoice</Button>
                      </Link>
                    </td>
                  </tr>
                )}

                {invoices?.map((inv, i) => (
                  <tr key={inv.id} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-6">
                      <div className="font-bold text-white mb-1">{inv.invoiceNumber}</div>
                      <div className="text-xs text-slate-500">{new Date(inv.createdAt?.seconds * 1000).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="font-medium text-slate-200">{inv.clientName}</div>
                      <div className="text-[10px] font-mono text-slate-500">GSTIN: {inv.clientGstin || 'Unregistered'}</div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="font-mono font-bold text-white">₹{inv.amount?.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-6">
                      <Badge 
                        variant="outline" 
                        className={`rounded-full font-bold px-3 ${
                          inv.status === 'Paid' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10' :
                          inv.status === 'Overdue' ? 'border-rose-500/30 text-rose-400 bg-rose-500/10' :
                          'border-sky-500/30 text-sky-400 bg-sky-500/10'
                        }`}
                      >
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/dashboard/invoices/eway-bill/${inv.id}`}>
                           <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 hover:text-sky-400 hover:bg-sky-500/10" title="Generate E-Way Bill">
                            <Truck className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10">
                          <Download className="w-4 h-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 hover:text-white">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-slate-900 border-white/10 text-white">
                            <DropdownMenuItem className="focus:bg-indigo-500/20 cursor-pointer">Edit</DropdownMenuItem>
                            <DropdownMenuItem className="focus:bg-rose-500/20 text-rose-400 cursor-pointer">Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {!loading && invoices && invoices.length > 0 && (
            <div className="p-6 border-t border-white/5 flex items-center justify-between">
              <div className="text-sm text-slate-500">Showing {invoices.length} invoices</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
