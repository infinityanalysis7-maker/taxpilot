
"use client"

import React from 'react';
import { 
  Truck, 
  ArrowRight, 
  Clock, 
  MapPin, 
  AlertCircle,
  Plus,
  Search,
  MoreVertical,
  Loader2,
  Package,
  XCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { cn } from '@/lib/utils';
import { cancelEWayBill } from '@/services/eway-bill-service';
import { logActivity } from '@/services/activity-service';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function EWayBills() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const billsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'ewaybills'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: bills, loading } = useCollection(billsQuery);

  const handleCancel = (id: string, num: string) => {
    if (!db || !user) return;
    cancelEWayBill(db, user.uid, id);
    logActivity(db, user.uid, 'CANCEL_EWAY_BILL', { billNumber: num });
    toast({ title: "Bill Cancelled", description: `E-Way Bill ${num} has been cancelled.` });
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-sky-500/10 text-sky-400 border-sky-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
            Transport Records
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter glow-text">E-Way <span className="text-sky-400">Bills</span></h1>
          <p className="text-slate-400 text-lg">Manage your electronic way bills for goods movement.</p>
        </div>
        <Link href="/dashboard/invoices">
          <Button className="h-14 rounded-2xl px-8 bg-gradient-to-r from-sky-600 to-sky-400 hover:scale-105 transition-all shadow-xl shadow-sky-500/30 font-black uppercase tracking-widest">
            <Plus className="w-5 h-5 mr-3" />
            Generate E-Way Bill
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <Card className="lg:col-span-3 bg-slate-900 border-white/5 glass-card p-0 overflow-hidden neo-3d">
          <div className="p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="relative flex-grow max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input placeholder="Search bill #, vehicle, or destination..." className="pl-12 bg-white/[0.03] border-white/10 rounded-xl" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 border-b border-white/5">
                <tr>
                  <th className="px-8 py-6">Bill Details</th>
                  <th className="px-8 py-6">Vehicle Details</th>
                  <th className="px-8 py-6">Status</th>
                  <th className="px-8 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.03]">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-24 text-center">
                      <Loader2 className="w-10 h-10 animate-spin text-sky-400 mx-auto mb-4" />
                      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Loading Bills...</p>
                    </td>
                  </tr>
                ) : bills?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-24 text-center">
                      <div className="max-w-xs mx-auto space-y-6">
                        <Truck className="w-16 h-16 text-slate-800 mx-auto opacity-50" />
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600 mb-2">No Active E-Way Bills</p>
                          <p className="text-xs text-slate-700 font-medium mb-6">Select an invoice from your Sales list to generate a new movement bill.</p>
                          <Link href="/dashboard/invoices">
                            <Button variant="outline" className="rounded-xl h-10 px-6 font-black uppercase text-[9px] tracking-widest border-white/10 hover:bg-white/5 text-slate-400">View Invoices</Button>
                          </Link>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : bills?.map((bill) => (
                  <tr key={bill.id} className="group hover:bg-white/[0.01] transition-colors">
                    <td className="px-8 py-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-400 shadow-inner">
                          <Package className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="font-black text-white text-base tracking-tight">{bill.billNumber}</div>
                          <div className="flex items-center gap-2 mt-1 text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                            <MapPin className="w-3 h-3 text-sky-400" />
                            {bill.fromAddress} <ArrowRight className="w-3 h-3 mx-1" /> {bill.toAddress}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      <div className="font-black text-slate-300 font-mono text-sm">{bill.vehicleNumber}</div>
                      <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">ID: {bill.transporterId || 'NA'}</div>
                    </td>
                    <td className="px-8 py-8">
                      <Badge className={cn(
                        "rounded-full font-black text-[9px] tracking-widest uppercase px-3 py-1",
                        bill.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        bill.status === 'Cancelled' ? 'bg-slate-500/10 text-slate-400 border-slate-500/20' :
                        'bg-rose-500/10 text-rose-400 border-rose-500/20'
                      )}>
                        {bill.status}
                      </Badge>
                      <div className="flex items-center gap-1.5 mt-2 text-[9px] text-slate-500 font-bold">
                        <Clock className="w-3 h-3" />
                        Expires: {new Date(bill.expiryDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-8 py-8 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="text-slate-600 hover:text-white"><MoreVertical className="w-5 h-5" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-slate-950 border-white/10 text-white rounded-2xl p-2">
                          <DropdownMenuItem className="focus:bg-sky-500/20 rounded-xl p-3 font-bold cursor-pointer text-xs">View Document</DropdownMenuItem>
                          {bill.status === 'Active' && (
                            <DropdownMenuItem 
                              onClick={() => handleCancel(bill.id, bill.billNumber)}
                              className="focus:bg-rose-500/20 text-rose-400 rounded-xl p-3 font-bold cursor-pointer text-xs"
                            >
                              Cancel Bill
                            </DropdownMenuItem>
                          )}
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
          <Card className="bg-sky-600 p-10 rounded-[40px] shadow-2xl border-none relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform">
              <Truck className="w-24 h-24" />
            </div>
            <div className="relative z-10 space-y-10">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Bill Status</h3>
              <div className="space-y-6">
                <div>
                  <div className="text-[9px] font-black uppercase opacity-60 mb-2 tracking-widest">Active E-Way Bills</div>
                  <div className="text-4xl font-black tracking-tighter">{bills?.filter(b => b.status === 'Active').length || 0}</div>
                </div>
                <div className="pt-6 border-t border-white/10">
                  <p className="text-[10px] font-bold text-sky-100 leading-relaxed uppercase tracking-widest">
                    All your transport movements are currently within legal parameters.
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
