"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  FileText, 
  Send, 
  Calculator, 
  Users, 
  UserPlus, 
  PieChart, 
  Bot, 
  Calendar as CalendarIcon, 
  Settings,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: FileText, label: 'Invoice Generator', href: '/dashboard/invoices' },
  { icon: Send, label: 'GST Filing', href: '/dashboard/filing' },
  { icon: Calculator, label: 'ITR Filing', href: '/dashboard/itr' },
  { icon: Users, label: 'EPF / ESI', href: '/dashboard/payroll' },
  { icon: UserPlus, label: 'Clients (CA)', href: '/dashboard/clients' },
  { icon: PieChart, label: 'Reports & Analytics', href: '/dashboard/reports' },
  { icon: Bot, label: 'AI Tax Advisor', href: '/dashboard/ai' },
  { icon: CalendarIcon, label: 'Deadline Calendar', href: '/dashboard/calendar' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);

  return (
    <aside 
      className={cn(
        "relative h-screen bg-[#0F172A] border-r border-white/5 transition-all duration-300 flex flex-col",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Brand */}
      <div className="p-6 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          {!collapsed && (
            <span className="text-xl font-bold tracking-tight text-white">TaxPilot</span>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-grow px-3 space-y-1">
        {menuItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl transition-all group",
                  active 
                    ? "bg-indigo-500/10 text-indigo-400" 
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 shrink-0 transition-transform group-hover:scale-110",
                  active ? "text-indigo-400" : "text-slate-400"
                )} />
                {!collapsed && (
                  <span className="text-sm font-medium tracking-wide">{item.label}</span>
                )}
                {active && !collapsed && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.5)]" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile / Collapse */}
      <div className="p-4 border-t border-white/5">
        {!collapsed && (
          <div className="mb-4 p-3 rounded-2xl bg-slate-900/50 border border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-sky-500 flex items-center justify-center font-bold text-white text-sm">
                JS
              </div>
              <div className="flex-grow overflow-hidden">
                <div className="text-sm font-bold text-white truncate">Jay Sharma</div>
                <div className="text-[10px] text-slate-500 truncate">PRO PLAN</div>
              </div>
            </div>
          </div>
        )}
        
        <Button 
          variant="ghost" 
          onClick={() => setCollapsed(!collapsed)}
          className="w-full text-slate-400 hover:text-white hover:bg-white/5 rounded-xl h-10"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          {!collapsed && <span className="ml-2 text-sm font-medium">Collapse</span>}
        </Button>
      </div>
    </aside>
  );
}
