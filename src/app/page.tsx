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
  MessageSquare
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from '@/components/ui/accordion';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#0F172A] text-white">
      {/* Navbar */}
      <header className="fixed top-0 w-full z-50 bg-[#0F172A]/80 backdrop-blur-md border-b border-white/5">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#6366F1] rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <span className="text-2xl font-bold tracking-tight">TaxPilot</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
            <Link href="#features" className="hover:text-white transition-colors">Features</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link href="#testimonials" className="hover:text-white transition-colors">Success Stories</Link>
            <Link href="#faq" className="hover:text-white transition-colors">FAQ</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" className="hidden sm:inline-flex text-slate-300 hover:text-white hover:bg-white/5">Log in</Button>
            <Link href="/dashboard">
              <Button className="bg-[#6366F1] hover:bg-[#4F46E5] text-white rounded-full px-6 shadow-lg shadow-indigo-500/20">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow pt-20">
        {/* Hero Section */}
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-full pointer-events-none opacity-20">
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[120px]" />
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-sky-500 rounded-full blur-[120px]" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-8 animate-fade-in">
                <Zap className="w-4 h-4" />
                <span>Trusted by 2.3L+ Indian Businesses</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]">
                Stop Paying <span className="gradient-text">₹Lakhs</span> in GST Penalties. File in 60 Seconds.
              </h1>
              <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                India's most advanced AI-powered platform for GST, ITR, and Payroll. Your automated CA available 24/7.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto bg-[#6366F1] hover:bg-[#4F46E5] text-lg px-8 py-7 h-auto rounded-2xl group shadow-2xl shadow-indigo-500/20">
                    Start Free Trial — No Credit Card
                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="w-full sm:w-auto border-white/10 bg-white/5 hover:bg-white/10 text-lg px-8 py-7 h-auto rounded-2xl transition-all">
                  Book a Demo
                </Button>
              </div>
            </div>

            {/* Floating Dashboard Mockup */}
            <div className="relative max-w-5xl mx-auto animate-float">
              <div className="rounded-2xl border border-white/10 bg-slate-900 shadow-[0_0_100px_rgba(99,102,241,0.15)] overflow-hidden">
                <Image 
                  src="https://picsum.photos/seed/taxpilot-dash/1200/800"
                  alt="TaxPilot Dashboard"
                  width={1200}
                  height={800}
                  className="w-full h-auto opacity-90"
                  data-ai-hint="dashboard software"
                />
              </div>
              
              {/* Floating Stat Ticker */}
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4">
                <div className="bg-[#0F172A]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl flex items-center justify-around text-center">
                  <div>
                    <div className="text-2xl font-bold text-indigo-400">₹847 Cr</div>
                    <div className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Saved in Penalties</div>
                  </div>
                  <div className="w-px h-10 bg-white/10" />
                  <div>
                    <div className="text-2xl font-bold text-emerald-400">99.8%</div>
                    <div className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Accuracy Rate</div>
                  </div>
                  <div className="w-px h-10 bg-white/10" />
                  <div>
                    <div className="text-2xl font-bold text-sky-400">2.3L+</div>
                    <div className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Active Clients</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-24 bg-slate-900/50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold mb-6">Everything your business needs.</h2>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">One platform to handle every tax and compliance hurdle in India.</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                {
                  title: "AI Tax Advisor",
                  desc: "Get instant answers to GST and ITR queries from our advanced AI engine. Trained on 10,000+ Indian tax cases.",
                  icon: Bot,
                  color: "text-indigo-400",
                  bg: "bg-indigo-400/10"
                },
                {
                  title: "Smart GST Invoicing",
                  desc: "Create professional GST-ready invoices in seconds. Auto-calculate CGST, SGST, and IGST accurately.",
                  icon: FileText,
                  color: "text-emerald-400",
                  bg: "bg-emerald-400/10"
                },
                {
                  title: "GST Return Filing",
                  desc: "File GSTR-1 and GSTR-3B in minutes. Direct JSON downloads for portal or seamless integration.",
                  icon: ShieldCheck,
                  color: "text-sky-400",
                  bg: "bg-sky-400/10"
                },
                {
                  title: "ITR Assistant",
                  desc: "Optimize your tax liability. Compare old vs new regime and find the best way to save tax under 80C.",
                  icon: BarChart3,
                  color: "text-purple-400",
                  bg: "bg-purple-400/10"
                },
                {
                  title: "Deadline Tracker",
                  desc: "Never miss a due date again. Intelligent calendar for GST, TDS, EPF, and ESI deadlines with alerts.",
                  icon: Calendar,
                  color: "text-orange-400",
                  bg: "bg-orange-400/10"
                },
                {
                  title: "Payroll Compliance",
                  desc: "Automate EPF and ESI contributions. Generate ECR files and monthly challans with one click.",
                  icon: Users,
                  color: "text-rose-400",
                  bg: "bg-rose-400/10"
                }
              ].map((feature, idx) => (
                <Card key={idx} className="bg-slate-800/50 border-white/5 hover:border-indigo-500/30 transition-all hover:translate-y-[-4px] group">
                  <CardContent className="p-8">
                    <div className={`w-14 h-14 rounded-2xl ${feature.bg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                      <feature.icon className={`w-7 h-7 ${feature.color}`} />
                    </div>
                    <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                    <p className="text-slate-400 leading-relaxed">
                      {feature.desc}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold mb-6">Simple, transparent pricing.</h2>
              <p className="text-slate-400 text-lg">Pick the plan that fits your business scale.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {[
                {
                  name: "Free",
                  price: "₹0",
                  period: "forever",
                  desc: "Perfect for freelancers and solo founders.",
                  features: ["5 Invoices / Month", "1 GSTIN", "Basic Reports", "ITR-1 Assistant", "Deadline Calendar"],
                  cta: "Start Free",
                  highlighted: false
                },
                {
                  name: "Pro",
                  price: "₹999",
                  period: "per month",
                  desc: "The standard for growing Indian businesses.",
                  features: ["Unlimited Invoices", "3 GSTINs", "Full AI Advisor Access", "GSTR-1 & 3B Filing", "TDS Reminders", "Priority Support"],
                  cta: "Go Pro",
                  highlighted: true
                },
                {
                  name: "Business",
                  price: "₹2499",
                  period: "per month",
                  desc: "Designed for CAs and multi-entity firms.",
                  features: ["Unlimited GSTINs", "Multi-Client Management", "Bulk Data Export", "Custom Invoicing Layouts", "Employee ECR Generation", "Dedicated Relationship Manager"],
                  cta: "Contact Sales",
                  highlighted: false
                }
              ].map((plan, idx) => (
                <div 
                  key={idx} 
                  className={`relative p-8 rounded-3xl border ${plan.highlighted ? 'border-indigo-500 bg-indigo-500/5 shadow-[0_0_40px_rgba(99,102,241,0.2)]' : 'border-white/10 bg-slate-900/50'} flex flex-col`}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-xs font-bold uppercase tracking-widest px-4 py-1 rounded-full">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-slate-400">{plan.period}</span>
                  </div>
                  <p className="text-sm text-slate-400 mb-8">{plan.desc}</p>
                  <div className="space-y-4 mb-8 flex-grow">
                    {plan.features.map((f, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm">
                        <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                        <span>{f}</span>
                      </div>
                    ))}
                  </div>
                  <Button className={`w-full py-6 rounded-2xl font-bold transition-all ${plan.highlighted ? 'bg-indigo-500 hover:bg-indigo-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}>
                    {plan.cta}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section id="testimonials" className="py-24 bg-slate-900/50 overflow-hidden">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">Trusted by businesses across India</h2>
            <div className="flex animate-scroll gap-8">
              {[
                { name: "Rahul Sharma", company: "Sharma Logistics", text: "Filing GST was a nightmare until I found TaxPilot. Now it takes me 2 minutes." },
                { name: "Priya Patel", company: "Patel Tech Solutions", text: "The AI Advisor is incredible. It saved me over ₹40,000 in wrong ITC claims." },
                { name: "Ankit Gupta", company: "Gupta & Co (CAs)", text: "TaxPilot's client manager is a godsend. I can oversee 50 clients from one screen." },
                { name: "Deepak Mehra", company: "Mehra Textiles", text: "The payroll automation saved our HR team hours every month." }
              ].map((t, idx) => (
                <div key={idx} className="min-w-[350px] bg-slate-800/40 p-8 rounded-3xl border border-white/5">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center font-bold text-indigo-400">
                      {t.name[0]}
                    </div>
                    <div>
                      <div className="font-bold">{t.name}</div>
                      <div className="text-xs text-slate-400">{t.company}</div>
                    </div>
                  </div>
                  <p className="text-slate-300 italic">"{t.text}"</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-24">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
            <Accordion type="single" collapsible className="space-y-4">
              <AccordionItem value="item-1" className="border-white/10 bg-slate-900/50 rounded-2xl px-6">
                <AccordionTrigger className="text-left font-semibold text-lg hover:no-underline">Is my data secure?</AccordionTrigger>
                <AccordionContent className="text-slate-400">
                  Yes, we use bank-grade 256-bit encryption. Your data is stored on secure Google Cloud servers with multi-factor authentication.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2" className="border-white/10 bg-slate-900/50 rounded-2xl px-6">
                <AccordionTrigger className="text-left font-semibold text-lg hover:no-underline">Can I switch plans anytime?</AccordionTrigger>
                <AccordionContent className="text-slate-400">
                  Absolutely! You can upgrade or downgrade your plan at any time from your account settings.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="border-white/10 bg-slate-900/50 rounded-2xl px-6">
                <AccordionTrigger className="text-left font-semibold text-lg hover:no-underline">Do I need a CA to use TaxPilot?</AccordionTrigger>
                <AccordionContent className="text-slate-400">
                  TaxPilot is designed to be user-friendly for business owners. While our AI gives expert advice, we always recommend consulting a professional for final audits.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 bg-gradient-to-b from-slate-900 to-[#0F172A]">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-4xl md:text-6xl font-bold mb-8">Ready to automate your taxes?</h2>
            <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto">Join 2.3 Lakh+ businesses and take the stress out of compliance today.</p>
            <Link href="/dashboard">
              <Button size="lg" className="bg-[#6366F1] hover:bg-[#4F46E5] text-xl px-12 py-8 h-auto rounded-3xl shadow-2xl shadow-indigo-500/20 group">
                Start Free Trial
                <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 py-16 border-t border-white/5">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-[#6366F1] rounded-lg flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold tracking-tight">TaxPilot</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed">
                Automating Indian compliance for the next generation of businesses.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6">Product</h4>
              <ul className="space-y-4 text-slate-500 text-sm">
                <li><Link href="#" className="hover:text-white transition-colors">GST Invoicing</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">GST Filing</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">ITR Assistant</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Payroll (EPF/ESI)</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-slate-500 text-sm">
                <li><Link href="#" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Contact</h4>
              <ul className="space-y-4 text-slate-500 text-sm">
                <li>support@taxpilot.in</li>
                <li>+91 (800) 123-4567</li>
                <li className="flex gap-4 pt-4">
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 cursor-pointer transition-colors">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-slate-600 text-sm">© 2024 TaxPilot India. All rights reserved.</p>
            <div className="text-slate-600 text-sm">Made with ❤️ in Bengaluru</div>
          </div>
        </div>
      </footer>
    </div>
  );
}
