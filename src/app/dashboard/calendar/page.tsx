"use client"

import React from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  AlertCircle, 
  CheckCircle2,
  Clock,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const deadlines = [
  { date: 'Oct 7', title: 'TDS Payment', type: 'Payment', status: 'Filed', color: 'emerald' },
  { date: 'Oct 11', title: 'GSTR-1 Filing', type: 'Returns', status: 'Filed', color: 'emerald' },
  { date: 'Oct 15', title: 'EPF Payment', type: 'Payroll', status: 'Pending', color: 'orange' },
  { date: 'Oct 20', title: 'GSTR-3B Filing', type: 'Returns', status: 'Pending', color: 'rose' },
  { date: 'Oct 21', title: 'ESI Payment', type: 'Payroll', status: 'Pending', color: 'orange' },
  { date: 'Oct 31', title: 'TDS Return (Q2)', type: 'Returns', status: 'Upcoming', color: 'sky' },
];

export default function ComplianceCalendar() {
  const [currentDate] = React.useState(new Date());

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Compliance Roadmap</h1>
          <p className="text-slate-400">Never miss a critical tax deadline for your business.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="bg-slate-900 border-white/5 rounded-xl">
            <Plus className="w-4 h-4 mr-2" />
            Add Custom Event
          </Button>
          <Button className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-6 shadow-lg shadow-indigo-500/20">
            Export to Google Calendar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Calendar Grid */}
        <Card className="lg:col-span-3 bg-slate-900 border-white/5">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-6">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-black">October 2024</h2>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-white hover:bg-white/5"><ChevronLeft className="w-4 h-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-white hover:bg-white/5"><ChevronRight className="w-4 h-4" /></Button>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" className="bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 border-none rounded-lg font-bold">Month</Button>
              <Button variant="ghost" size="sm" className="text-slate-500 hover:text-white font-bold">Week</Button>
              <Button variant="ghost" size="sm" className="text-slate-500 hover:text-white font-bold">List</Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-7 border-b border-white/5">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-4 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">{day}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {Array.from({ length: 31 }).map((_, i) => {
                const dayNum = i + 1;
                const isDeadline = [7, 11, 15, 20, 21, 31].includes(dayNum);
                const deadlineData = deadlines.find(d => parseInt(d.date.split(' ')[1]) === dayNum);
                
                return (
                  <div key={i} className={cn(
                    "min-h-[120px] p-2 border-r border-b border-white/5 hover:bg-white/[0.02] transition-colors relative",
                    dayNum === 24 ? "bg-indigo-500/5 ring-1 ring-inset ring-indigo-500/20" : ""
                  )}>
                    <span className={cn(
                      "text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full mb-2",
                      dayNum === 24 ? "bg-indigo-500 text-white" : "text-slate-500"
                    )}>
                      {dayNum}
                    </span>
                    
                    {isDeadline && (
                      <div className={cn(
                        "text-[9px] font-bold p-1.5 rounded-lg border flex items-center gap-1 cursor-pointer",
                        deadlineData?.color === 'rose' ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : 
                        deadlineData?.color === 'emerald' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                        "bg-orange-500/10 text-orange-400 border-orange-500/20"
                      )}>
                        {deadlineData?.status === 'Filed' ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                        <span className="truncate">{deadlineData?.title}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Sidebar */}
        <div className="space-y-6">
          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Upcoming Due Dates</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1">
                {deadlines.filter(d => d.status !== 'Filed').map((d, i) => (
                  <div key={i} className="px-6 py-4 flex gap-4 hover:bg-white/[0.02] transition-colors group cursor-pointer border-b border-white/5 last:border-0">
                    <div className={cn(
                      "w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center font-bold text-xs",
                      d.color === 'rose' ? "bg-rose-500/10 text-rose-400" : "bg-orange-500/10 text-orange-400"
                    )}>
                      {d.date.split(' ')[1]}
                    </div>
                    <div className="flex-grow">
                      <div className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">{d.title}</div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{d.type}</div>
                    </div>
                    <AlertCircle className={cn(
                      "w-4 h-4 shrink-0 mt-1",
                      d.color === 'rose' ? "text-rose-400 animate-pulse" : "text-orange-400"
                    )} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-indigo-500/10 border-indigo-500/20 overflow-hidden">
            <CardContent className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
                <Info className="w-6 h-6" />
              </div>
              <h3 className="font-bold mb-2">Did you know?</h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Filing GSTR-3B after the 20th results in a late fee of ₹50/day. Avoid penalties by filing early!
              </p>
              <Button size="sm" variant="outline" className="w-full bg-slate-900 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20 rounded-xl text-xs font-bold">
                Learn about penalties
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
