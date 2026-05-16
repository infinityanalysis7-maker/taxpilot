
"use client"

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  AlertCircle, 
  CheckCircle2,
  Clock,
  Info,
  ChevronLeft,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// Standard Indian deadlines to pre-populate if empty (simplified)
const SYSTEM_DEADLINES = [
  { date: '2024-10-07', title: 'TDS Payment', type: 'Payment', status: 'Filed', color: 'emerald' },
  { date: '2024-10-11', title: 'GSTR-1 Filing', type: 'Returns', status: 'Filed', color: 'emerald' },
  { date: '2024-10-20', title: 'GSTR-3B Filing', type: 'Returns', status: 'Pending', color: 'rose' },
];

export default function ComplianceCalendar() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const eventsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'events'), orderBy('date', 'asc'));
  }, [db, user]);

  const { data: userEvents, loading } = useCollection(eventsQuery);

  const addCustomEvent = () => {
    if (!user || !db) return;
    const date = new Date().toISOString().split('T')[0];
    const eventData = {
      title: 'Custom Reminder',
      date: date,
      type: 'Custom',
      status: 'Pending',
      color: 'orange',
      createdAt: serverTimestamp()
    };

    const eventsRef = collection(db, 'users', user.uid, 'events');
    addDoc(eventsRef, eventData)
      .then(() => toast({ title: "Event Added", description: "Reminder saved to your calendar." }))
      .catch(e => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: eventsRef.path, operation: 'create', requestResourceData: eventData }));
      });
  };

  const allEvents = [...SYSTEM_DEADLINES, ...(userEvents || [])];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Compliance Roadmap</h1>
          <p className="text-slate-400">Never miss a critical tax deadline for your business.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={addCustomEvent} className="bg-slate-900 border-white/5 rounded-xl">
            <Plus className="w-4 h-4 mr-2" />
            Quick Reminder
          </Button>
          <Button className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-6 shadow-lg shadow-indigo-500/20">
            Export Calendar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <Card className="lg:col-span-3 bg-slate-900 border-white/5">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 pb-6">
            <h2 className="text-2xl font-black">October 2024</h2>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500"><ChevronLeft className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500"><ChevronRight className="w-4 h-4" /></Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-7 border-b border-white/5 text-center text-[10px] font-bold uppercase py-4 text-slate-500">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {loading ? (
                <div className="col-span-7 h-64 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                </div>
              ) : Array.from({ length: 31 }).map((_, i) => {
                const dayNum = i + 1;
                const dateStr = `2024-10-${dayNum.toString().padStart(2, '0')}`;
                const dayEvent = allEvents.find(e => e.date === dateStr);
                
                return (
                  <div key={i} className="min-h-[100px] p-2 border-r border-b border-white/5 relative hover:bg-white/[0.02]">
                    <span className="text-xs font-bold text-slate-500">{dayNum}</span>
                    {dayEvent && (
                      <div className={cn(
                        "mt-2 text-[9px] font-bold p-1 rounded-lg border flex items-center gap-1",
                        dayEvent.color === 'emerald' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                        dayEvent.color === 'rose' ? "bg-rose-500/10 text-rose-400 border-rose-500/20" :
                        "bg-orange-500/10 text-orange-400 border-orange-500/20"
                      )}>
                        {dayEvent.status === 'Filed' ? <CheckCircle2 className="w-2 h-2" /> : <Clock className="w-2 h-2" />}
                        <span className="truncate">{dayEvent.title}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-slate-900 border-white/5">
            <CardHeader><CardTitle className="text-sm">Upcoming</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {allEvents.filter(e => e.status !== 'Filed').map((e, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/50 border border-white/5">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-[10px] font-bold text-indigo-400">
                    {e.date.split('-')[2]}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">{e.title}</div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-widest">{e.type}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
