
"use client"

import React, { useState } from 'react';
import { 
  Plus, 
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Calendar as CalendarIcon,
  Filter
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function ComplianceCalendar() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();

  const eventsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'events'), orderBy('date', 'asc'));
  }, [db, user]);

  const { data: userEvents, loading } = useCollection(eventsQuery);

  const handleToggleStatus = (eventId: string, currentStatus: string) => {
    if (!user || !db) return;
    const newStatus = currentStatus === 'Pending' ? 'Filed' : 'Pending';
    const eventRef = doc(db, 'users', user.uid, 'events', eventId);

    updateDoc(eventRef, { status: newStatus })
      .catch(e => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: eventRef.path,
          operation: 'update',
          requestResourceData: { status: newStatus }
        }));
      });
  };

  const addCustomEvent = () => {
    if (!user || !db) return;
    const date = new Date().toISOString().split('T')[0];
    const eventData = {
      title: 'Custom Tax Reminder',
      date: date,
      type: 'Custom',
      status: 'Pending',
      color: 'orange',
      createdAt: serverTimestamp()
    };

    const eventsRef = collection(db, 'users', user.uid, 'events');
    addDoc(eventsRef, eventData)
      .then(() => toast({ title: "Event Added", description: "Reminder saved to your roadmap." }))
      .catch(e => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ 
          path: eventsRef.path, 
          operation: 'create', 
          requestResourceData: eventData 
        }));
      });
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
            Orbital Roadmap
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter glow-text">Compliance <span className="text-indigo-500">Trajectory</span></h1>
          <p className="text-slate-400 text-lg">Predictive monitoring for your statutory deadlines.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" onClick={addCustomEvent} className="glass-card h-14 rounded-2xl px-6 border-white/10 hover:bg-white/5 font-black uppercase tracking-widest text-xs">
            <Plus className="w-4 h-4 mr-2" />
            New Node
          </Button>
          <Button className="h-14 rounded-2xl px-8 bg-gradient-to-r from-indigo-600 to-indigo-400 hover:scale-105 transition-all shadow-xl shadow-indigo-500/30 font-black uppercase tracking-widest">
            Sync External
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <Card className="lg:col-span-3 bg-slate-900 border-white/5 glass-card p-0 overflow-hidden neo-3d">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 p-8">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Active Matrix</h2>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">October 2024 Cycle</p>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-500 hover:bg-white/5"><ChevronLeft className="w-5 h-5" /></Button>
              <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-500 hover:bg-white/5"><ChevronRight className="w-5 h-5" /></Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-7 border-b border-white/5 text-center text-[10px] font-black uppercase py-6 text-slate-600 tracking-[0.3em]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {loading ? (
                <div className="col-span-7 h-96 flex flex-col items-center justify-center space-y-4">
                  <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Syncing Nodes...</p>
                </div>
              ) : Array.from({ length: 31 }).map((_, i) => {
                const dayNum = i + 1;
                const dateStr = `2024-10-${dayNum.toString().padStart(2, '0')}`;
                const dayEvents = userEvents?.filter(e => e.date === dateStr) || [];
                
                return (
                  <div key={i} className="min-h-[140px] p-4 border-r border-b border-white/[0.03] relative hover:bg-indigo-500/[0.02] transition-colors group">
                    <span className="text-sm font-black text-slate-600 group-hover:text-indigo-400 transition-colors">{dayNum}</span>
                    <div className="mt-3 space-y-2">
                      {dayEvents.map((e: any) => (
                        <div 
                          key={e.id}
                          onClick={() => handleToggleStatus(e.id, e.status)}
                          className={cn(
                            "text-[9px] font-black p-2.5 rounded-xl border cursor-pointer transition-all hover:scale-105",
                            e.status === 'Filed' 
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 opacity-60" 
                              : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-lg shadow-indigo-500/10"
                          )}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            {e.status === 'Filed' ? <CheckCircle2 className="w-2.5 h-2.5" /> : <Clock className="w-2.5 h-2.5" />}
                            {e.title}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="bg-slate-900 border-white/5 glass-card p-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 mb-8 flex items-center gap-3">
              <CalendarIcon className="w-4 h-4" />
              Critical Alerts
            </h3>
            <div className="space-y-4">
              {userEvents?.filter(e => e.status !== 'Filed').length === 0 ? (
                <div className="text-center py-10">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500/20 mx-auto mb-4" />
                  <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Trajectory Clear</p>
                </div>
              ) : userEvents?.filter(e => e.status !== 'Filed').map((e: any) => (
                <div key={e.id} className="flex items-start gap-4 p-5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/30 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-[10px] font-black text-indigo-400 border border-indigo-500/10">
                    {e.date.split('-')[2]}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="text-xs font-black text-white truncate">{e.title}</div>
                    <div className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">{e.type}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-slate-900 border-white/5 glass-card p-8">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6">Filter Protocols</h3>
            <div className="space-y-2">
              {['GST Filings', 'Income Tax', 'Statutory', 'Custom'].map((f, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 cursor-pointer transition-all border border-transparent hover:border-white/5">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{f}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,1)]" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
