
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowRight, 
  ShieldCheck, 
  Bot, 
  FileText, 
  Calendar, 
  BarChart3,
  Users,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Logo } from '@/components/brand/logo';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen dreamy-bg text-white selection:bg-indigo-500/30">
      {/* Navbar */}
      <header className="fixed top-0 w-full z-50 bg-slate-950/20 backdrop-blur-3xl border-b border-white/5 h-24">
        <div className="container mx-auto px-6 h-full flex items-center justify-between">
          <Logo />
          <nav className="hidden lg:flex items-center gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            <Link href="#features" className="hover:text-white transition-colors">How it works</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link href="#testimonials" className="hover:text-white transition-colors">Help Center</Link>
          </nav>
          <div className="flex items-center gap-6">
            <Link href="/login">
              <Button variant="ghost" className="hidden sm:inline-flex text-slate-400 hover:text-white hover:bg-white/5 font-black uppercase tracking-widest text-xs">Login</Button>
            </Link>
            <Link href="/dashboard">
              <Button className="bg-white text-black hover:bg-indigo-400 hover:text-white rounded-2xl px-8 h-12 font-black shadow-2xl shadow-white/5 transition-all text-xs uppercase tracking-widest">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow pt-24">
        {/* Hero Section */}
        <section className="relative py-24 lg:py-40 overflow-hidden text-center">
          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-5xl mx-auto">
              <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/[0.03] border border-white/10 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mb-12 animate-in fade-in slide-in-from-top-4 duration-1000">
                <Sparkles className="w-3 h-3" />
                <span>Tax stress is officially over</span>
              </div>
              <h1 className="text-6xl lg:text-9xl font-black tracking-tighter mb-10 leading-[0.9] glow-text animate-in fade-in slide-in-from-bottom-8 duration-700">
                TAXPILOT. <br /> <span className="text-indigo-500">TAX MADE EASY.</span>
              </h1>
              <p className="text-xl lg:text-2xl text-slate-400 mb-16 max-w-3xl mx-auto leading-relaxed font-medium animate-in fade-in duration-1000 delay-300">
                The simplest way to handle GST, Payroll, and Income Tax in India. It's like having a smart tax expert in your pocket 24/7.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
                <Link href="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-lg px-12 py-8 h-auto rounded-3xl group shadow-[0_20px_50px_rgba(79,70,229,0.3)] font-black uppercase tracking-widest text-white">
                    Start Now - It's Free
                    <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-2 transition-transform" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="w-full sm:w-auto glass-card text-lg px-12 py-8 h-auto rounded-3xl font-black uppercase tracking-widest transition-all">
                  Watch Demo
                </Button>
              </div>
            </div>

            <div className="mt-24 relative max-w-6xl mx-auto group perspective-1000">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-sky-500 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              <div className="relative glass-card rounded-3xl overflow-hidden neo-3d">
                <Image 
                  src="https://picsum.photos/seed/taxpilot-easy/1200/800"
                  alt="TaxPilot Dashboard"
                  width={1200}
                  height={800}
                  className="w-full h-auto opacity-80"
                  data-ai-hint="business dashboard"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-32 bg-black/40">
          <div className="container mx-auto px-6">
            <div className="text-center mb-24 space-y-4">
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter">WHAT WE <span className="text-indigo-500">DO</span></h2>
              <p className="text-slate-500 text-lg font-bold uppercase tracking-[0.2em]">Everything you need to run your business in India</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
              {[
                { title: "AI TAX EXPERT", desc: "Ask any tax question in simple English. Get clear answers instantly.", icon: Bot, color: "indigo" },
                { title: "EASY INVOICES", desc: "Create GST-ready bills in seconds. We handle all the math for you.", icon: FileText, color: "emerald" },
                { title: "GST FILING", desc: "Download filing-ready files. No more manual data entry or stress.", icon: ShieldCheck, color: "sky" },
                { title: "TAX CALCULATOR", desc: "See exactly how much you can save under the New vs Old tax plans.", icon: BarChart3, color: "purple" },
                { title: "DUE DATE ALERTS", desc: "Never miss a government deadline again. We keep you on track.", icon: Calendar, color: "orange" },
                { title: "PAYROLL & PF", desc: "Handle staff salaries and benefits with just a few clicks.", icon: Users, color: "rose" }
              ].map((f, i) => (
                <Card key={i} className="glass-card p-10 group neo-3d border-white/[0.05] hover:border-indigo-500/30">
                  <div className={`w-16 h-16 rounded-3xl bg-${f.color}-500/10 flex items-center justify-center mb-8 shadow-inner group-hover:scale-110 transition-transform duration-500`}>
                    <f.icon className={`w-8 h-8 text-${f.color}-400`} />
                  </div>
                  <h3 className="text-2xl font-black mb-4 tracking-tight text-white uppercase">{f.title}</h3>
                  <p className="text-slate-400 leading-relaxed font-medium">
                    {f.desc}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-black py-24 border-t border-white/5">
        <div className="container mx-auto px-6 text-center space-y-12">
          <Logo className="justify-center" />
          <p className="text-slate-600 text-xs font-black uppercase tracking-[0.4em]">© 2024 TAXPILOT • SIMPLE BUSINESS TOOLS FOR INDIA</p>
        </div>
      </footer>
    </div>
  );
}
