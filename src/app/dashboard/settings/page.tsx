
"use client"

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Save, 
  Loader2, 
  ShieldCheck,
  Globe,
  Smartphone,
  CheckCircle2,
  ExternalLink,
  Database,
  Users as UsersIcon,
  ShieldAlert,
  UserPlus,
  Trash2,
  Mail,
  Lock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useDoc, useCollection } from '@/firebase';
import { doc, collection, query } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { updateUserProfile, UserProfileSchema } from '@/services/user-service';
import { inviteCollaborator, removeCollaborator } from '@/services/collaboration-service';
import { logActivity } from '@/services/activity-service';

export default function SettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const collaboratorsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'users', user.uid, 'collaborators'));
  }, [db, user]);

  const { data: profile, loading } = useDoc(userProfileRef);
  const { data: collaborators } = useCollection(collaboratorsQuery);

  const [formData, setFormData] = useState({
    businessName: '',
    gstin: '',
    email: '',
    phone: '',
    website: ''
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        businessName: profile.businessName || '',
        gstin: profile.gstin || '',
        email: profile.email || user?.email || '',
        phone: profile.phone || '',
        website: profile.website || ''
      });
    } else if (user) {
      setFormData(prev => ({ ...prev, email: user.email || '' }));
    }
  }, [profile, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;

    const validation = UserProfileSchema.safeParse(formData);
    if (!validation.success) {
      toast({ title: "Validation Failed", description: validation.error.errors[0].message, variant: "destructive" });
      return;
    }

    setIsSaving(true);
    updateUserProfile(db, user.uid, formData);
    logActivity(db, user.uid, 'UPDATE_PROFILE', { businessName: formData.businessName });
    
    setTimeout(() => {
      setIsSaving(false);
      toast({ title: "Records Updated", description: "Your organization profile has been synchronized successfully." });
    }, 500);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !user || !db) return;
    
    inviteCollaborator(db, user.uid, { email: inviteEmail, role: 'auditor' });
    logActivity(db, user.uid, 'INVITE_CA', { email: inviteEmail });
    toast({ title: "Invite Sent", description: `Access request sent to ${inviteEmail}` });
    setInviteEmail('');
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Accessing secure profile...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <Badge variant="outline" className="bg-indigo-500/5 text-indigo-400 border-indigo-500/10 rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase">
            Control Center
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">Entity <span className="text-indigo-500">Settings</span></h1>
          <p className="text-slate-400 text-base font-medium">Manage your statutory identity and team access.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <form onSubmit={handleSave} className="space-y-8">
            <Card className="glass-card p-10 border-white/[0.05]">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-indigo-400 mb-10 flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Organization Records
              </h3>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Legal Business Name</Label>
                  <Input 
                    value={formData.businessName}
                    onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                    placeholder="e.g. Acme Services Private Limited"
                    className="bg-slate-950 border-white/5 rounded-xl h-14 font-medium"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Primary GSTIN</Label>
                  <Input 
                    value={formData.gstin}
                    onChange={(e) => setFormData({...formData, gstin: e.target.value})}
                    placeholder="e.g. 29AAAAA0000A1Z5"
                    className="bg-slate-950 border-white/5 rounded-xl h-14 font-mono uppercase tracking-widest"
                  />
                </div>
              </div>
            </Card>

            <Card className="glass-card p-10 border-white/[0.05]">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400 mb-10 flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                Communication Channels
              </h3>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Authorized Email</Label>
                    <Input 
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="bg-slate-950 border-white/5 rounded-xl h-14"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Direct Contact</Label>
                    <Input 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="+91 99999 99999"
                      className="bg-slate-950 border-white/5 rounded-xl h-14"
                    />
                  </div>
                </div>
              </div>
            </Card>

            <Button 
              type="submit"
              disabled={isSaving}
              className="w-full h-16 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold uppercase tracking-widest text-xs shadow-xl shadow-indigo-600/20"
            >
              {isSaving ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-3" />}
              Synchronize Profile
            </Button>
          </form>

          {/* CA COLLABORATION PORTAL */}
          <Card className="glass-card p-10 border-indigo-500/20 bg-indigo-500/[0.02]">
            <div className="flex justify-between items-start mb-10">
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-400 mb-2 flex items-center gap-2">
                  <UserPlus className="w-4 h-4" />
                  CA / Accountant Portal
                </h3>
                <p className="text-xs text-slate-500 font-medium">Invite your auditor for read-only statutory review.</p>
              </div>
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/10 uppercase text-[9px] font-black tracking-widest px-3 py-1">Enterprise Feature</Badge>
            </div>

            <form onSubmit={handleInvite} className="flex gap-4 mb-10">
              <div className="relative flex-grow">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <Input 
                  placeholder="CA Email Address"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="pl-12 bg-slate-950 border-white/5 h-14 rounded-xl"
                  required
                />
              </div>
              <Button type="submit" className="h-14 px-8 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-black uppercase text-[10px] tracking-widest">
                Invite CA
              </Button>
            </form>

            <div className="space-y-3">
              {!collaborators || collaborators.length === 0 ? (
                <div className="text-center py-10 border-2 border-dashed border-white/5 rounded-2xl">
                  <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">No active collaborators</p>
                </div>
              ) : collaborators.map((col: any) => (
                <div key={col.email} className="flex items-center justify-between p-5 rounded-2xl bg-white/[0.02] border border-white/5 group hover:border-emerald-500/20 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-emerald-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-200">{col.email}</div>
                      <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Role: {col.role} • Status: {col.status}</div>
                    </div>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => removeCollaborator(db, user!.uid, col.email)}
                    className="text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="bg-indigo-600/10 border border-indigo-500/20 p-8 rounded-3xl relative overflow-hidden group shadow-2xl">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-20 h-20" />
            </div>
            <div className="relative z-10 space-y-8">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-300">Security Grade</h3>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[9px] font-bold uppercase text-slate-400 mb-1">Data Residency</div>
                  <div className="text-xl font-bold text-white tracking-tight">INDIA (Mumbai)</div>
                </div>
              </div>
              <p className="text-[10px] font-medium text-slate-400 leading-relaxed uppercase tracking-wider">
                Encryption: AES-256 (At Rest) <br /> 
                Access: MFA Required
              </p>
              <div className="pt-4 border-t border-white/5">
                <a href="/trust" className="text-[9px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2 hover:text-indigo-300">
                  Zero Data-Sale Pledge
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          </Card>

          <Card className="glass-card p-8 rounded-3xl border-white/5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-8 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-500" />
              Administrative
            </h3>
            <div className="space-y-2">
              <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-colors group">
                <div className="flex items-center gap-3">
                  <UsersIcon className="w-4 h-4 text-indigo-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Identity List</span>
                </div>
                <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-white transition-colors" />
              </a>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
