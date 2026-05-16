
"use client"

import React from 'react';
import { Logo } from '@/components/brand/logo';
import { ShieldCheck, Database, Lock, EyeOff, Trash2, Heart, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function TrustPage() {
  return (
    <div className="min-h-screen dreamy-bg text-white font-body selection:bg-indigo-500/30">
      <header className="h-24 border-b border-white/5 flex items-center px-8 lg:px-20 justify-between backdrop-blur-2xl sticky top-0 z-50 bg-slate-950/40">
        <Logo />
        <Link href="/dashboard">
          <Button variant="ghost" className="font-black uppercase tracking-widest text-[10px] text-slate-400 hover:text-white">Return to Hub</Button>
        </Link>
      </header>

      <main className="max-w-4xl mx-auto py-24 px-8 space-y-32">
        <section className="text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-[0.3em]">
            <ShieldCheck className="w-3 h-3" />
            Our Professional Pledge
          </div>
          <h1 className="text-6xl lg:text-8xl font-black tracking-tighter leading-none">Your Data. <br /> <span className="text-indigo-500">Zero Compromise.</span></h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
            In the tax and finance industry, trust is the only currency that matters. Here is exactly how we protect your business node.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            {
              title: "We Never Sell Data",
              desc: "TaxPilot is a subscription software service, not an ad platform. We pledge never to sell, rent, or share your financial data with third-party brokers.",
              icon: EyeOff,
              color: "emerald"
            },
            {
              title: "Stored in India",
              desc: "All statutory records are stored in Firebase's asia-south1 (Mumbai) region, ensuring compliance with Indian data localization guidelines.",
              icon: Database,
              color: "indigo"
            },
            {
              title: "AES-256 Encryption",
              desc: "Every invoice, payroll record, and activity log is encrypted at rest using industry-standard protocols, protected by Google Cloud infrastructure.",
              icon: Lock,
              color: "sky"
            },
            {
              title: "Delete Means Delete",
              desc: "When you delete a record or your account, we trigger a cascade deletion from our primary database immediately. We don't hide data.",
              icon: Trash2,
              color: "rose"
            }
          ].map((item, i) => (
            <div key={i} className="p-10 rounded-[40px] bg-white/[0.01] border border-white/5 hover:border-white/10 transition-all group">
              <div className={`w-14 h-14 rounded-2xl bg-${item.color}-500/10 flex items-center justify-center text-${item.color}-400 mb-8 group-hover:scale-110 transition-transform`}>
                <item.icon className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-black mb-4 uppercase tracking-tight">{item.title}</h3>
              <p className="text-slate-500 font-medium leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <section className="p-12 lg:p-20 rounded-[60px] bg-indigo-600 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 p-20 opacity-10">
             <Heart className="w-64 h-64" />
          </div>
          <div className="relative z-10 space-y-12">
            <h2 className="text-4xl lg:text-6xl font-black tracking-tighter">The TaxPilot <br /> Security Promise</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <ul className="space-y-4 text-[10px] font-black uppercase tracking-[0.2em]">
                <li className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4" /> Multi-Tenant Isolation</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4" /> End-to-End SSL/TLS</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4" /> SOC 2 Compatible Core</li>
              </ul>
              <ul className="space-y-4 text-[10px] font-black uppercase tracking-[0.2em]">
                <li className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4" /> ISO 27001 Infrastructure</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4" /> Regular Security Audits</li>
                <li className="flex items-center gap-3"><CheckCircle2 className="w-4 h-4" /> 99.9% Uptime SLA</li>
              </ul>
            </div>
            <div className="pt-8 border-t border-white/20">
              <p className="text-xs opacity-60 font-bold uppercase tracking-widest italic">Last Updated: October 2025 • Policy v2.0</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-24 border-t border-white/5 text-center">
        <Logo className="justify-center mb-8" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 italic">Enterprise Compliance Terminal</p>
      </footer>
    </div>
  );
}
