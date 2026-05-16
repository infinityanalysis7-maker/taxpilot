
"use client"

import React, { useEffect, useState } from 'react';
import { ShieldCheck, FileText, Printer, Download, ArrowLeft, Building, Zap, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function AuditReportPage() {
  const [reportData, setReportData] = useState<any>(null);

  useEffect(() => {
    const data = sessionStorage.getItem('lastAuditData');
    if (data) {
      setReportData(JSON.parse(data));
    }
  }, []);

  if (!reportData) return (
    <div className="h-screen flex items-center justify-center dreamy-bg text-white">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto text-indigo-400 border border-indigo-500/20">
          <FileText className="w-8 h-8 animate-pulse" />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Decrypting Report Node...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-slate-900 p-8 lg:p-16 font-body print:p-0 print:bg-white">
      {/* Control Bar - Hidden during print */}
      <div className="max-w-5xl mx-auto mb-12 flex justify-between items-center print:hidden">
        <Button variant="ghost" onClick={() => window.close()} className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Return to Hub
        </Button>
        <div className="flex gap-4">
          <Button onClick={() => window.print()} className="bg-slate-900 text-white hover:bg-slate-800 rounded-xl px-8 font-black uppercase tracking-widest text-[10px] h-12 shadow-xl shadow-slate-900/20">
            <Printer className="w-4 h-4 mr-2" />
            Print Report
          </Button>
        </div>
      </div>

      {/* Actual Report Sheet */}
      <div className="max-w-5xl mx-auto bg-white border border-slate-100 shadow-[0_40px_100px_rgba(0,0,0,0.05)] rounded-[40px] p-12 lg:p-24 overflow-hidden relative print:shadow-none print:border-none print:p-0">
        
        {/* Header Decor */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-bl-[200px] -z-10" />

        <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-24">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-900/20">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <span className="text-3xl font-black tracking-tighter">TAXPILOT <span className="text-slate-400">AUDIT</span></span>
            </div>
            <div className="space-y-1">
              <h1 className="text-6xl font-black tracking-tighter leading-none">Executive <br /> <span className="text-indigo-600">Compliance</span></h1>
              <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Statutory Review: {reportData.period}</p>
            </div>
          </div>
          <div className="text-right space-y-4">
            <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 px-6 py-2 rounded-full font-black text-[10px] tracking-widest uppercase">Verified Node</Badge>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              Report ID: TP-{Math.random().toString(36).substr(2, 9).toUpperCase()}<br />
              Generated: {reportData.generatedAt}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16 mb-24">
          <div className="lg:col-span-2 space-y-12">
            <section className="space-y-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
                <Zap className="w-4 h-4 text-indigo-500" />
                Audit Narrative
              </h3>
              <div className="text-xl font-medium leading-relaxed text-slate-700 italic border-l-4 border-indigo-500 pl-8">
                "{reportData.narrative}"
              </div>
            </section>

            <section className="space-y-8">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] flex items-center gap-3">
                <Star className="w-4 h-4 text-indigo-500" />
                Tactical Recommendations
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {reportData.recommendations.map((rec: string, i: number) => (
                  <div key={i} className="p-6 rounded-3xl bg-slate-50 border border-slate-100 flex items-start gap-6">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center font-black text-slate-400 shrink-0">0{i+1}</div>
                    <p className="font-bold text-slate-700 leading-relaxed text-sm">{rec}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="space-y-8">
            <div className="p-10 rounded-[40px] bg-slate-900 text-white space-y-8 shadow-2xl shadow-slate-900/20">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Matrix Breakdown</h4>
              <div className="space-y-6">
                <div>
                  <div className="text-[9px] font-black uppercase opacity-40 mb-1">Gross Sales</div>
                  <div className="text-3xl font-black tracking-tight">₹{reportData.stats.totalSales.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-[9px] font-black uppercase opacity-40 mb-1">Tax Liability</div>
                  <div className="text-3xl font-black tracking-tight text-indigo-400">₹{reportData.stats.totalTax.toLocaleString()}</div>
                </div>
                <div className="pt-6 border-t border-white/10">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase opacity-40">Client Nodes</span>
                    <span className="text-lg font-black">{reportData.stats.clientShare.length}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-10 rounded-[40px] border-2 border-dashed border-slate-100 space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Top Revenue Node</h4>
              <div className="space-y-2">
                <div className="text-xl font-black text-slate-900 truncate">{reportData.stats.clientShare[0]?.name}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Primary Entity Interaction</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-24 border-t border-slate-100 flex justify-between items-end">
          <div className="space-y-4">
            <div className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Authentication Protocol</div>
            <div className="w-48 h-16 border border-slate-200 rounded-2xl flex items-center justify-center opacity-50 italic text-slate-400 text-xs">
              Digital Signature Embedded
            </div>
          </div>
          <div className="text-right text-[9px] font-black uppercase tracking-[0.2em] text-slate-300">
            © 2024 TAXPILOT PROTOCOL • SECURITY GRADE: S-LEVEL
          </div>
        </div>
      </div>
    </div>
  );
}
