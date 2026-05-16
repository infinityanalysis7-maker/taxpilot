"use client"

import React from 'react';
import { Bell, Search, Info } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';

export function Topbar() {
  return (
    <header className="h-16 border-b border-white/5 bg-[#0F172A]/80 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-6 flex-grow max-w-xl">
        <div className="relative w-full group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
          <Input 
            placeholder="Search invoices, clients, or tax laws..." 
            className="pl-10 bg-slate-900/50 border-white/5 focus-visible:ring-indigo-500 h-10 rounded-xl"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden lg:flex flex-col items-end mr-4">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Business</div>
          <div className="text-sm font-bold text-white">TechnoSolutions Pvt Ltd</div>
          <div className="text-[10px] font-mono text-indigo-400">GSTIN: 29AAAAA0000A1Z5</div>
        </div>

        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-white/5 rounded-full relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#0F172A]" />
        </Button>

        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-white/5 rounded-full">
          <Info className="w-5 h-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="p-1 hover:bg-white/5 rounded-full transition-all">
              <div className="w-9 h-9 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
                JS
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 bg-slate-900 border-white/10 text-white p-2 rounded-2xl shadow-2xl">
            <DropdownMenuLabel className="font-bold text-lg">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem className="focus:bg-indigo-500/20 focus:text-indigo-400 rounded-xl p-3 cursor-pointer">Profile Settings</DropdownMenuItem>
            <DropdownMenuItem className="focus:bg-indigo-500/20 focus:text-indigo-400 rounded-xl p-3 cursor-pointer">Subscription Plan</DropdownMenuItem>
            <DropdownMenuItem className="focus:bg-indigo-500/20 focus:text-indigo-400 rounded-xl p-3 cursor-pointer">Business Profile</DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem className="focus:bg-rose-500/20 text-rose-400 rounded-xl p-3 cursor-pointer">Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
