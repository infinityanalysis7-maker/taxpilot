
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
  Truck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useAuth, useUser } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Logo } from '@/components/brand/logo';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: FileText, label: 'Sales Invoices', href: '/dashboard/invoices' },
  { icon: Truck, label: 'E-Way Bills', href: '/dashboard/eway-bills' },
  { icon: Receipt, label: 'Expense Tracking', href: '/dashboard/expenses' },
  { icon: Send, label: 'GST Returns', href: '/dashboard/filing' },
  { icon: Calculator, label: 'Tax Calculator', href: '/dashboard/itr' },
  { icon: Users, label: 'Payroll', href: '/dashboard/payroll' },
  { icon: UserPlus, label: 'Clients & Customers', href: '/dashboard/clients' },
  { icon: PieChart, label: 'Reports', href: '/dashboard/reports' },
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
      console.error("Logout error", error);
    }
  };

  return (
    <aside 
      className={cn(
        "relative h-screen bg-slate-950/40 backdrop-blur-3xl border-r border-white/5 transition-all duration-500 ease-in-out flex flex-col z-40",
        collapsed ? "w-20" : "w-64"
      )}
    >
      {/* Brand */}
      <div className="p-6 mb-8">
        <Link href="/">
          <Logo collapsed={collapsed} />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-grow px-4 space-y-1.5 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group relative",
                  active 
                    ? "bg-indigo-500/10 text-white shadow-[0_0_20px_rgba(99,102,241,0.1)]" 
                    : "text-slate-400 hover:text-white hover:bg-white/[0.03]"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 shrink-0 transition-all duration-300 group-hover:scale-110",
                  active ? "text-indigo-400 drop-shadow-[0_0_8px_rgba(129,140,248,0.5)]" : ""
                )} />
                {!collapsed && (
                  <span className="text-sm font-bold tracking-tight">{item.label}</span>
                )}
                {active && (
                  <div className="absolute left-0 w-1 h-6 bg-indigo-500 rounded-r-full shadow-[0_0_15px_rgba(99,102,241,0.8)]" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="p-6 mt-auto border-t border-white/5 bg-black/20">
        {!collapsed && user && (
          <div className="mb-6 p-4 rounded-3xl bg-white/[0.03] border border-white/5 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center gap-3 relative z-10">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-sky-500 flex items-center justify-center font-black text-white text-sm shadow-xl">
                {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-grow overflow-hidden">
                <div className="text-xs font-black text-white truncate uppercase tracking-widest">{user.displayName || 'Business User'}</div>
                <div className="text-[10px] text-slate-500 truncate font-medium">{user.email}</div>
              </div>
            </div>
          </div>
        )}
        
        <div className="flex flex-col gap-2">
          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="w-full text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-2xl h-12 justify-start px-4 transition-all"
          >
            <LogOut className="w-5 h-5" />
            {!collapsed && <span className="ml-3 text-sm font-bold uppercase tracking-widest">Sign Out</span>}
          </Button>

          <Button 
            variant="ghost" 
            onClick={() => setCollapsed(!collapsed)}
            className="w-full text-slate-600 hover:text-white hover:bg-white/5 rounded-2xl h-12 justify-center transition-all"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </Button>
        </div>
      </div>
    </aside>
  );
}
