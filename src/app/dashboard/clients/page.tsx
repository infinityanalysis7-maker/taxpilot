
"use client"

import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  Search, 
  MoreVertical, 
  ShieldCheck, 
  ShieldAlert,
  Loader2,
  Mail,
  Building
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { useToast } from '@/hooks/use-toast';

export default function ClientManager() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);

  const clientsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'clients'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: clients, loading } = useCollection(clientsQuery);

  const addClient = async () => {
    if (!user || !db) return;
    setIsAdding(true);
    const clientData = {
      name: 'Sample Business Ltd',
      gstin: '29AAAAA0000A1Z5',
      email: 'client@example.com',
      type: 'Pvt Ltd',
      complianceStatus: 'Healthy',
      createdAt: serverTimestamp()
    };

    addDoc(collection(db, 'users', user.uid, 'clients'), clientData)
      .then(() => toast({ title: "Client Added", description: "A new client was added to your portfolio." }))
      .finally(() => setIsAdding(false));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">CA Client Portfolio</h1>
          <p className="text-slate-400">Manage multiple business entities from a single dashboard.</p>
        </div>
        <Button onClick={addClient} disabled={isAdding} className="bg-indigo-500 hover:bg-indigo-600 rounded-xl px-6 shadow-lg shadow-indigo-500/20">
          {isAdding ? <Loader2 className="animate-spin mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
          Add Client
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 py-20 flex justify-center"><Loader2 className="w-10 h-10 animate-spin text-indigo-500" /></div>
        ) : clients?.length === 0 ? (
          <Card className="col-span-3 bg-slate-900 border-white/5 border-dashed py-12 text-center">
            <Users className="w-12 h-12 text-slate-700 mx-auto mb-4" />
            <h3 className="text-lg font-bold">No Clients Yet</h3>
            <p className="text-slate-500 text-sm mb-6">Start building your practice by adding your first client.</p>
            <Button variant="outline" onClick={addClient} className="rounded-xl">Quick Add Demo Client</Button>
          </Card>
        ) : clients?.map((client, i) => (
          <Card key={client.id} className="bg-slate-900 border-white/5 group hover:border-indigo-500/30 transition-all">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <Building className="w-6 h-6" />
              </div>
              <Badge variant="outline" className={cn(
                "rounded-full font-bold",
                client.complianceStatus === 'Healthy' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' : 'text-rose-400 border-rose-500/20 bg-rose-500/5'
              )}>
                {client.complianceStatus}
              </Badge>
            </CardHeader>
            <CardContent>
              <h3 className="text-lg font-bold text-white mb-1">{client.name}</h3>
              <p className="text-xs text-slate-500 mb-4">{client.type} • {client.gstin}</p>
              
              <div className="space-y-3 pt-4 border-t border-white/5">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Mail className="w-3 h-3" />
                  {client.email}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" className="w-full bg-slate-800 text-[10px] font-bold h-8 rounded-lg">View Profile</Button>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-500"><MoreVertical className="w-4 h-4" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
