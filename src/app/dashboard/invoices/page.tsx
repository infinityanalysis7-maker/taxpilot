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
  ExternalLink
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

export default function InvoicesList() {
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
                  <th className="px-6 py-4">GST (Total)</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {[
                  { id: "INV-2024-001", client: "Zest Marketing", date: "Oct 24, 2024", amount: "₹12,400", gst: "₹2,232", status: "Paid", color: "emerald" },
                  { id: "INV-2024-002", client: "Peak Software Solutions", date: "Oct 22, 2024", amount: "₹85,000", gst: "₹15,300", status: "Overdue", color: "rose" },
                  { id: "INV-2024-003", client: "Urban Logistics", date: "Oct 20, 2024", amount: "₹42,120", gst: "₹7,581", status: "Sent", color: "sky" },
                  { id: "INV-2024-004", client: "Cloud Nine Co", date: "Oct 18, 2024", amount: "₹7,200", gst: "₹1,296", status: "Draft", color: "slate" },
                ].map((inv, i) => (
                  <tr key={i} className="group hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-6">
                      <div className="font-bold text-white mb-1">{inv.id}</div>
                      <div className="text-xs text-slate-500">{inv.date}</div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="font-medium text-slate-200">{inv.client}</div>
                      <div className="text-[10px] font-mono text-slate-500">GSTIN: 29AXXXXX0001Z5</div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="font-mono font-bold text-white">{inv.amount}</div>
                    </td>
                    <td className="px-6 py-6 text-slate-400 font-mono">{inv.gst}</td>
                    <td className="px-6 py-6">
                      <Badge variant="outline" className={`border-${inv.color}-500/30 text-${inv.color}-400 bg-${inv.color}-500/10 rounded-full font-bold px-3`}>
                        {inv.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10">
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10">
                          <Share2 className="w-4 h-4" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 hover:text-white">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-slate-900 border-white/10 text-white">
                            <DropdownMenuItem className="focus:bg-indigo-500/20 cursor-pointer">Edit Invoice</DropdownMenuItem>
                            <DropdownMenuItem className="focus:bg-indigo-500/20 cursor-pointer">Duplicate</DropdownMenuItem>
                            <DropdownMenuItem className="focus:bg-indigo-500/20 cursor-pointer">Mark as Paid</DropdownMenuItem>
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
          
          <div className="p-6 border-t border-white/5 flex items-center justify-between">
            <div className="text-sm text-slate-500">Showing 4 of 24 invoices</div>
            <div className="flex gap-2">
              <Button disabled variant="outline" className="bg-slate-900 border-white/5 rounded-xl h-9">Previous</Button>
              <Button variant="outline" className="bg-slate-900 border-white/5 rounded-xl h-9">Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
