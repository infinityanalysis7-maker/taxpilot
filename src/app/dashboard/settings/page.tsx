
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
  Users as UsersIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
        title: "Validation Error",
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
        title: "Profile Transmitted",
        description: "Your business identity has been updated across the network."
      });
    }, 500);
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-400" />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Decrypting Identity Node...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tighter glow-text">Identity <span className="text-indigo-500">Node</span></h1>
          <p className="text-slate-400 mt-2">Configure your statutory business profile for the mission.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-black uppercase tracking-widest text-indigo-400">
          <CheckCircle2 className="w-3 h-3" />
          SECURE ENCRYPTION
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <form onSubmit={handleSave} className="space-y-8">
            <Card className="glass-card p-10 neo-3d border-white/[0.05]">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400 mb-10 flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Corporate Matrix
              </h3>
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Registered Business Name</Label>
                  <Input 
                    value={formData.businessName}
                    onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                    placeholder="e.g. Acme Solutions Pvt Ltd"
                    className="bg-slate-950 border-white/10 rounded-xl h-14"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Primary GSTIN</Label>
                  <Input 
                    value={formData.gstin}
                    onChange={(e) => setFormData({...formData, gstin: e.target.value})}
                    placeholder="e.g. 29AAAAA0000A1Z5"
                    className="bg-slate-950 border-white/10 rounded-xl h-14 font-mono uppercase tracking-widest"
                  />
                </div>
              </div>
            </Card>

            <Card className="glass-card p-10 neo-3d border-white/[0.05]">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-sky-400 mb-10 flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                Communication Array
              </h3>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Public Email</Label>
                    <Input 
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="billing@company.com"
                      className="bg-slate-950 border-white/10 rounded-xl h-14"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Direct Phone</Label>
                    <Input 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="+91 98765 43210"
                      className="bg-slate-950 border-white/10 rounded-xl h-14"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Digital Terminal (Website)</Label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input 
                      value={formData.website}
                      onChange={(e) => setFormData({...formData, website: e.target.value})}
                      placeholder="www.company.com"
                      className="pl-12 bg-slate-950 border-white/10 rounded-xl h-14"
                    />
                  </div>
                </div>
              </div>
            </Card>

            <Button 
              type="submit"
              disabled={isSaving}
              className="w-full h-16 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-2xl"
            >
              {isSaving ? <Loader2 className="animate-spin" /> : <Save className="w-4 h-4 mr-3" />}
              Sync Profile Node
            </Button>
          </form>
        </div>

        <div className="space-y-8">
          <Card className="bg-indigo-600 p-10 rounded-[40px] shadow-2xl border-none relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-24 h-24" />
            </div>
            <div className="relative z-10 space-y-10">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Node Authorization</h3>
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10">
                  <div className="text-[9px] font-black uppercase opacity-60 mb-2">Account Grade</div>
                  <div className="text-2xl font-black">Enterprise S-Level</div>
                </div>
              </div>
              <p className="text-[10px] font-bold text-indigo-100 leading-relaxed uppercase tracking-widest">
                All data is encrypted and isolated via Firebase Multi-Tenant Protocol.
              </p>
            </div>
          </Card>

          <Card className="glass-card p-10 rounded-[40px] border-white/[0.05]">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8 flex items-center gap-3">
              <Database className="w-4 h-4 text-emerald-500" />
              Admin Console
            </h3>
            <div className="space-y-6">
              <p className="text-[10px] font-bold text-slate-400 leading-relaxed uppercase tracking-widest">
                To manage all users and raw database records, visit your project headquarters.
              </p>
              <div className="space-y-3">
                <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                  <div className="flex items-center gap-3">
                    <UsersIcon className="w-4 h-4 text-indigo-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest">User List</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-white transition-colors" />
                </a>
                <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group">
                  <div className="flex items-center gap-3">
                    <Database className="w-4 h-4 text-sky-400" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Raw Database</span>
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
