
"use client"

import React, { useState } from 'react';
import { 
  Users, 
  UserPlus, 
  MoreVertical, 
  Loader2, 
  Mail, 
  Building, 
  Save 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { addClientNode, deleteClientNode } from '@/services/client-service';
import { logActivity } from '@/services/activity-service';

export default function ClientManager() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [open, setOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    gstin: '',
    email: '',
    type: 'Pvt Ltd',
    complianceStatus: 'Healthy' as const
  });

  const clientsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'clients'), orderBy('createdAt', 'desc'));
  }, [db, user]);

  const { data: clients, loading } = useCollection(clientsQuery);

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    setIsSubmitting(true);
    
    try {
      addClientNode(db, user.uid, formData);
      logActivity(db, user.uid, 'ADD_CLIENT', { name: formData.name });
      
      toast({ title: "Client Added", description: `${formData.name} added to your business list.` });
      setOpen(false);
      setFormData({ name: '', gstin: '', email: '', type: 'Pvt Ltd', complianceStatus: 'Healthy' });
    } catch (error) {
      toast({ title: "Sync Error", description: "Could not add client record.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClient = (id: string, name: string) => {
    if (!user || !db) return;
    deleteClientNode(db, user.uid, id);
    logActivity(db, user.uid, 'REMOVE_CLIENT', { name });
    toast({ title: "Client Removed", description: "Record has been deleted." });
  };

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase">
            CA Client Fleet
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter glow-text">Managed <span className="text-indigo-500">Clients</span></h1>
          <p className="text-slate-400 text-lg">Manage multiple business entities from a single professional dashboard.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="h-14 rounded-2xl px-8 bg-gradient-to-r from-indigo-600 to-indigo-400 hover:scale-105 transition-all shadow-xl shadow-indigo-500/30 font-black uppercase tracking-widest">
              <UserPlus className="w-5 h-5 mr-3" />
              Add Client
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-950 border-white/10 text-white rounded-[40px] max-w-xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black tracking-tighter uppercase mb-6">Add Business Client</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddClient} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Legal Business Name</Label>
                <Input 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="bg-slate-900 border-white/10 h-12"
                  placeholder="e.g. Acme Solutions"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">GSTIN (Optional)</Label>
                  <Input 
                    value={formData.gstin}
                    onChange={e => setFormData({...formData, gstin: e.target.value})}
                    className="bg-slate-900 border-white/10 h-12 font-mono uppercase"
                    placeholder="29AAAAA0000A1Z5"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Entity Type</Label>
                  <Input 
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value})}
                    className="bg-slate-900 border-white/10 h-12"
                    placeholder="Pvt Ltd / Proprietorship"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Contact Email</Label>
                <Input 
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  className="bg-slate-900 border-white/10 h-12"
                  placeholder="admin@client.com"
                  required
                />
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full h-14 bg-indigo-500 hover:bg-indigo-600 rounded-2xl font-black uppercase tracking-widest shadow-xl">
                {isSubmitting ? <Loader2 className="animate-spin w-5 h-5" /> : <Save className="w-5 h-5 mr-3" />}
                Save Client Record
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {loading ? (
          <div className="col-span-full py-24 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-12 h-12 animate-spin text-indigo-400" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Syncing Clients...</p>
          </div>
        ) : clients?.length === 0 ? (
          <Card className="col-span-full glass-card border-dashed py-24 text-center">
            <div className="max-w-md mx-auto space-y-8">
              <Users className="w-16 h-16 text-slate-800 mx-auto opacity-50" />
              <div>
                <h3 className="text-2xl font-black mb-2 text-white uppercase">Your Client List is Empty</h3>
                <p className="text-slate-500 font-medium mb-10 uppercase tracking-widest text-[10px]">Add your first client to start managing their GST, payroll, and compliance from one place.</p>
                <Button variant="outline" onClick={() => setOpen(true)} className="rounded-2xl h-12 px-8 font-black uppercase tracking-widest text-xs bg-indigo-600 hover:bg-indigo-500 text-white border-none">Add Your First Client</Button>
              </div>
            </div>
          </Card>
        ) : clients?.map((client) => (
          <Card key={client.id} className="glass-card neo-3d group p-8 hover:border-indigo-500/40 transition-all">
            <div className="flex items-start justify-between mb-8">
              <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 shadow-inner group-hover:scale-110 transition-transform">
                <Building className="w-8 h-8" />
              </div>
              <Badge variant="outline" className={cn(
                "rounded-full font-black text-[10px] tracking-widest uppercase px-4 py-1.5",
                client.complianceStatus === 'Healthy' ? 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' : 'text-rose-400 border-rose-500/30 bg-rose-500/10'
              )}>
                {client.complianceStatus}
              </Badge>
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white tracking-tight">{client.name}</h3>
              <p className="text-[10px] font-black font-mono text-slate-500 uppercase tracking-widest">{client.type} • GSTIN: {client.gstin || 'UNREGISTERED'}</p>
            </div>
              
            <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
              <div className="flex items-center gap-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <Mail className="w-4 h-4 text-indigo-400/50" />
                {client.email}
              </div>
              <div className="flex gap-3 pt-2">
                <Button variant="secondary" className="w-full bg-white/5 text-white hover:bg-white/10 text-[10px] font-black uppercase tracking-widest h-11 rounded-xl">Control Center</Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-11 w-11 p-0 text-slate-600 rounded-xl hover:bg-white/5"><MoreVertical className="w-5 h-5" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-slate-950 border-white/10 text-white rounded-2xl p-2 min-w-[160px]">
                    <DropdownMenuItem className="focus:bg-indigo-500/20 rounded-xl p-3 font-bold cursor-pointer text-xs">Edit Record</DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => handleDeleteClient(client.id, client.name)}
                      className="focus:bg-rose-500/20 text-rose-400 rounded-xl p-3 font-bold cursor-pointer text-xs"
                    >
                      Remove Client
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
