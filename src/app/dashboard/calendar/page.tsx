"use client"

import React from 'react';
import { 
  Plus, 
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { cn, getFinancialYear } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function ComplianceCalendar() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const fy = getFinancialYear();

  const eventsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'events'), orderBy('date', 'asc'));
  }, [db, user]);

  const { data: userEvents, loading } = useCollection(eventsQuery);

  const handleToggleStatus = (eventId: string, currentStatus: string) => {
    if (!user || !db) return;
    const newStatus = currentStatus === 'Filed' ? 'Pending' : 'Filed';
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
      title: 'Monthly Tax Review',
      date: date,
      type: 'Internal',
      status: 'Pending',
      createdAt: serverTimestamp()
    };

    const eventsRef = collection(db, 'users', user.uid, 'events');
    addDoc(eventsRef, eventData)
      .then(() => toast({ title: "Schedule Updated", description: "Internal tax review node added." }))
      .catch(e => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ 
          path: eventsRef.path, 
          operation: 'create', 
          requestResourceData: eventData 
        }));
      });
  };

  const now = new Date();
  const monthName = now.toLocaleString('default', { month: 'long' });

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <Badge variant="outline" className="bg-indigo-500/5 text-indigo-400 border-indigo-500/10 rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase">
            Compliance Roadmap
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">Statutory <span className="text-indigo-500">Deadlines</span></h1>
          <p className="text-slate-400 text-base font-medium">Monitoring Indian GST, TDS, and ITR schedules for FY {fy}.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={addCustomEvent} className="bg-slate-900 border-white/5 h-12 rounded-xl px-5 font-bold uppercase tracking-widest text-[10px] text-slate-300">
            <Plus className="w-4 h-4 mr-2" />
            Add Reminder
          </Button>
          <Button className="h-12 rounded-xl px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-indigo-600/20">
            Sync Portal Data
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <Card className="lg:col-span-3 glass-card overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-white/5 p-8 bg-white/[0.01]">
            <div>
              <h2 className="text-xl font-bold tracking-tight">{monthName} {now.getFullYear()}</h2>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-1">Filing Cycle Active</p>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 hover:bg-white/5 rounded-lg"><ChevronLeft className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-500 hover:bg-white/5 rounded-lg"><ChevronRight className="w-4 h-4" /></Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-7 border-b border-white/5 text-center text-[9px] font-bold uppercase py-4 text-slate-500 tracking-widest">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {loading ? (
                <div className="col-span-7 h-80 flex flex-col items-center justify-center space-y-4">
                  <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Fetching schedules...</p>
                </div>
              ) : Array.from({ length: 31 }).map((_, i) => {
                const dayNum = i + 1;
                const dateStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${dayNum.toString().padStart(2, '0')}`;
                const dayEvents = userEvents?.filter(e => e.date === dateStr) || [];
                
                return (
                  <div key={i} className="min-h-[120px] p-3 border-r border-b border-white/[0.03] relative hover:bg-indigo-500/[0.01] transition-colors group">
                    <span className="text-xs font-bold text-slate-600 group-hover:text-indigo-400 transition-colors">{dayNum}</span>
                    <div className="mt-2 space-y-1.5">
                      {dayEvents.map((e: any) => (
                        <div 
                          key={e.id}
                          onClick={() => handleToggleStatus(e.id, e.status)}
                          className={cn(
                            "text-[8px] font-bold p-2 rounded-lg border cursor-pointer transition-all",
                            e.status === 'Filed' 
                              ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/10 opacity-50" 
                              : "bg-indigo-500/10 text-indigo-400 border-indigo-500/10"
                          )}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            {e.status === 'Filed' ? <CheckCircle2 className="w-2 h-2" /> : <Clock className="w-2 h-2" />}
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
          <Card className="glass-card p-6">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 mb-6 flex items-center gap-2">
              <CalendarIcon className="w-3 h-3" />
              Critical Alerts
            </h3>
            <div className="space-y-3">
              {!userEvents || userEvents?.filter(e => e.status !== 'Filed').length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-6 h-6 text-emerald-500/10 mx-auto mb-3" />
                  <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">No Immediate Deadlines</p>
                </div>
              ) : userEvents?.filter(e => e.status !== 'Filed').map((e: any) => (
                <div key={e.id} className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-indigo-500/20 transition-all">
                  <div className="w-10 h-10 rounded-lg bg-indigo-500/5 flex items-center justify-center text-[10px] font-bold text-indigo-400 border border-indigo-500/5">
                    {e.date.split('-')[2]}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="text-[11px] font-bold text-slate-200 truncate">{e.title}</div>
                    <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">{e.type}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="glass-card p-6">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-4">Display Filters</h3>
            <div className="space-y-1">
              {['GST Filings', 'Statutory Audit', 'TDS Records', 'Custom'].map((f, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 cursor-pointer transition-all">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{f}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}