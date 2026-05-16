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
  ShieldAlert
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';
import { updateUserProfile, UserProfileSchema } from '@/services/user-service';
import { logActivity } from '@/services/activity-service';

export default function SettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile, loading } = useDoc(userProfileRef);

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
      toast({
        title: "Validation Failed",
        description: validation.error.errors[0].message,
        variant: "destructive"
      });
      return;
    }

    setIsSaving(true);
    updateUserProfile(db, user.uid, formData);
    logActivity(db, user.uid, 'UPDATE_PROFILE', { businessName: formData.businessName });
    
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: "Records Updated",
        description: "Your organization profile has been synchronized successfully."
      });
    }, 500);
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
            Profile Node
          </Badge>
          <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tighter text-white">Entity <span className="text-indigo-500">Settings</span></h1>
          <p className="text-slate-400 text-base font-medium">Manage your statutory identification and contact records.</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-[10px] font-bold uppercase tracking-widest text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5" />
          Secure Transmission
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <form onSubmit={handleSave} className="space-y-8">
            <Card className="glass-card p-10">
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

            <Card className="glass-card p-10">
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
                      placeholder="accounts@company.in"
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
                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Web Dashboard (Optional)</Label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                    <Input 
                      value={formData.website}
                      onChange={(e) => setFormData({...formData, website: e.target.value})}
                      placeholder="www.company.in"
                      className="pl-12 bg-slate-950 border-white/5 rounded-xl h-14"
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
        </div>

        <div className="space-y-8">
          <Card className="bg-indigo-600/10 border border-indigo-500/20 p-8 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-20 h-20" />
            </div>
            <div className="relative z-10 space-y-8">
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-300">Authorization Status</h3>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[9px] font-bold uppercase text-slate-400 mb-1">Access Grade</div>
                  <div className="text-xl font-bold text-white tracking-tight">Enterprise Level</div>
                </div>
              </div>
              <p className="text-[10px] font-medium text-slate-400 leading-relaxed">
                All records are isolated and protected via enterprise-grade cloud security protocols.
              </p>
            </div>
          </Card>

          <Card className="glass-card p-8 rounded-3xl border-white/5">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-8 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-500" />
              Administrative
            </h3>
            <div className="space-y-5">
              <p className="text-[10px] font-medium text-slate-500 leading-relaxed uppercase tracking-wider">
                Access the central records console for raw data management.
              </p>
              <div className="space-y-2">
                <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-colors group">
                  <div className="flex items-center gap-3">
                    <UsersIcon className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Identity List</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-white transition-colors" />
                </a>
                <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-colors group">
                  <div className="flex items-center gap-3">
                    <Database className="w-4 h-4 text-sky-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Master Database</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-white transition-colors" />
                </a>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
