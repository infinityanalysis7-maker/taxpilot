import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  Bot, 
  FileText, 
  Calendar, 
  BarChart3,
  Users,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from '@/components/ui/accordion';

function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 bg-indigo-500 rounded-2xl blur-lg opacity-40" />
        <svg viewBox="0 0 100 100" className="relative w-full h-full text-white fill-none stroke-current stroke-[6]" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 30L50 15L80 30L80 70L50 85L20 70V30Z" fill="rgba(255,255,255,0.05)" />
          <path d="M30 45L50 60L70 45" stroke="white" strokeWidth="8" />
          <circle cx="50" cy="50" r="5" fill="white" stroke="none" />
        </svg>
      </div>
      <span className="text-3xl font-black tracking-tighter">
        TAX<span className="text-indigo-400">PILOT</span>
      </span>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen dreamy-bg text-white selection:bg-indigo-500/30">
      {/* Navbar */}
      <header className="fixed top-0 w-full z-50 bg-slate-950/20 backdrop-blur-3xl border-b border-white/5 h-24">
        <div className="container mx-auto px-6 h-full flex items-center justify-between">
          <Logo />
          <nav className="hidden lg:flex items-center gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            <Link href="#features" className="hover:text-white transition-colors">Nodes</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Access</Link>
            <Link href="#testimonials" className="hover:text-white transition-colors">Fleet Status</Link>
          </nav>
          <div className="flex items-center gap-6">
            <Link href="/login">
              <Button variant="ghost" className="hidden sm:inline-flex text-slate-400 hover:text-white hover:bg-white/5 font-black uppercase tracking-widest text-xs">Login</Button>
            </Link>
            <Link href="/dashboard">
              <Button className="bg-white text-black hover:bg-indigo-400 hover:text-white rounded-2xl px-8 h-12 font-black shadow-2xl shadow-white/5 transition-all text-xs uppercase tracking-widest">
                Start Mission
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
                <span>Next-Gen Compliance Protocol Activated</span>
              </div>
              <h1 className="text-6xl lg:text-9xl font-black tracking-tighter mb-10 leading-[0.9] glow-text animate-in fade-in slide-in-from-bottom-8 duration-700">
                TAX COMPLIANCE <br /> <span className="text-indigo-500">AUTOPILOT.</span>
              </h1>
              <p className="text-xl lg:text-2xl text-slate-400 mb-16 max-w-3xl mx-auto leading-relaxed font-medium animate-in fade-in duration-1000 delay-300">
                India's most advanced AI-powered layer for GST, ITR, and Payroll. Deploy your virtual CA and eliminate penalties forever.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
                <Link href="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-lg px-12 py-8 h-auto rounded-3xl group shadow-[0_20px_50px_rgba(79,70,229,0.3)] font-black uppercase tracking-widest">
                    Begin Free Protocol
                    <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-2 transition-transform" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="w-full sm:w-auto glass-card text-lg px-12 py-8 h-auto rounded-3xl font-black uppercase tracking-widest transition-all">
                  Request Tele-Demo
                </Button>
              </div>
            </div>

            {/* Futuristic Dashboard Image */}
            <div className="mt-24 relative max-w-6xl mx-auto group perspective-1000">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-sky-500 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              <div className="relative glass-card rounded-3xl overflow-hidden neo-3d">
                <Image 
                  src="https://picsum.photos/seed/taxpilot-futuristic/1200/800"
                  alt="TaxPilot Engine"
                  width={1200}
                  height={800}
                  className="w-full h-auto opacity-80"
                  data-ai-hint="futuristic software"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid with 3D effects */}
        <section id="features" className="py-32 bg-black/40">
          <div className="container mx-auto px-6">
            <div className="text-center mb-24 space-y-4">
              <h2 className="text-4xl md:text-6xl font-black tracking-tighter">ENGINE CORE <span className="text-indigo-500">MODULES</span></h2>
              <p className="text-slate-500 text-lg font-bold uppercase tracking-[0.2em]">High-Precision Compliance Infrastructure</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
              {[
                { title: "AI ADVISOR", desc: "Real-time legal intelligence powered by advanced LLMs.", icon: Bot, color: "indigo" },
                { title: "SMART LEDGER", desc: "GST-compliant invoicing with automatic HSN logic.", icon: FileText, color: "emerald" },
                { title: "GSTR PROTOCOL", desc: "Seamless filing engine with direct JSON generation.", icon: ShieldCheck, color: "sky" },
                { title: "ITR COMPUTE", desc: "Tax optimization engine with 80C deduction tracking.", icon: BarChart3, color: "purple" },
                { title: "DEADLINE SYNC", desc: "Predictive compliance calendar with orbital alerts.", icon: Calendar, color: "orange" },
                { title: "PAYROLL NODE", desc: "Statutory EPF/ESI automation with ECR generation.", icon: Users, color: "rose" }
              ].map((f, i) => (
                <Card key={i} className="glass-card p-10 group neo-3d border-white/[0.05] hover:border-indigo-500/30">
                  <div className={`w-16 h-16 rounded-3xl bg-${f.color}-500/10 flex items-center justify-center mb-8 shadow-inner group-hover:scale-110 transition-transform duration-500`}>
                    <f.icon className={`w-8 h-8 text-${f.color}-400`} />
                  </div>
                  <h3 className="text-2xl font-black mb-4 tracking-tight">{f.title}</h3>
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
          <Logo />
          <p className="text-slate-600 text-xs font-black uppercase tracking-[0.4em]">© 2024 TAXPILOT PROTOCOL • BENGALURU NODE</p>
        </div>
      </footer>
    </div>
  );
}
