
"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
  LogOut,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Truck,
  AlertTriangle,
  ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Logo } from '@/components/brand/logo';

const menuItems = [
  { icon: LayoutDashboard, label: 'Overview', href: '/dashboard' },
  { icon: FileText, label: 'Sales Invoices', href: '/dashboard/invoices' },
  { icon: Truck, label: 'E-Way Bills', href: '/dashboard/eway-bills' },
  { icon: Receipt, label: 'Expense Tracking', href: '/dashboard/expenses' },
  { icon: Send, label: 'GST Returns', href: '/dashboard/filing' },
  { icon: AlertTriangle, label: 'Penalty Calc', href: '/dashboard/compliance/penalty-calculator' },
  { icon: Calculator, label: 'Income Tax', href: '/dashboard/itr' },
  { icon: Users, label: 'Payroll Center', href: '/dashboard/payroll' },
  { icon: UserPlus, label: 'Managed Clients', href: '/dashboard/clients' },
  { icon: PieChart, label: 'Analytics', href: '/dashboard/reports' },
  { icon: Bot, label: 'AI Assistant', href: '/dashboard/ai' },
  { icon: CalendarIcon, label: 'Tax Calendar', href: '/dashboard/calendar' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);
  const { user } = useUser();
  const auth = useAuth();

  const handleLogout = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <aside 
      className={cn(
        "relative h-screen bg-slate-900/50 backdrop-blur-3xl border-r border-white/5 transition-all duration-300 ease-in-out flex flex-col z-40",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-6 mb-4">
        <Link href="/">
          <Logo collapsed={collapsed} size="sm" />
        </Link>
      </div>

      <nav className="flex-grow px-3 space-y-1 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative",
                  active 
                    ? "bg-indigo-600/10 text-white border border-indigo-500/10" 
                    : "text-slate-500 hover:text-slate-200 hover:bg-white/5"
                )}
              >
                <item.icon className={cn(
                  "w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                  active ? "text-indigo-400" : ""
                )} />
                {!collapsed && (
                  <span className="text-[13px] font-bold tracking-tight">{item.label}</span>
                )}
                {active && !collapsed && (
                  <div className="absolute right-4 w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto space-y-3">
        <div className="px-4 py-3 bg-white/[0.02] border border-white/5 rounded-2xl">
          <Link href="/trust" className="flex items-center gap-2 text-[9px] font-black text-slate-500 uppercase tracking-widest hover:text-indigo-400 transition-colors">
            <ShieldCheck className="w-3 h-3 text-emerald-500" />
            {!collapsed ? "Zero Data-Sale Pledge" : ""}
          </Link>
        </div>

        <div className="flex flex-col gap-1 border-t border-white/5 pt-4">
          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="w-full text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl h-11 justify-start px-4 transition-all"
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && <span className="ml-3 text-[11px] font-bold uppercase tracking-widest">Sign Out</span>}
          </Button>

          <Button 
            variant="ghost" 
            onClick={() => setCollapsed(!collapsed)}
            className="w-full text-slate-600 hover:text-white hover:bg-white/5 rounded-xl h-11 justify-center transition-all"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </aside>
  );
}
