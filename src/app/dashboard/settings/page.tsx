
"use client"

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  CreditCard, 
  Save, 
  Loader2, 
  ShieldCheck,
  Globe,
  Mail,
  Smartphone
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';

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

    setIsSaving(true);
    const dataToSave = {
      ...formData,
      uid: user.uid,
      updatedAt: new Date().toISOString()
    };

    setDoc(doc(db, 'users', user.uid), dataToSave, { merge: true })
      .then(() => {
        toast({
          title: "Profile Updated",
          description: "Your business details have been saved successfully.",
        });
      })
      .catch((error) => {
        toast({
          title: "Save Failed",
          description: "Could not update profile. Please try again.",
          variant: "destructive"
        });
      })
      .finally(() => {
        setIsSaving(false);
      });
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Business Settings</h1>
        <p className="text-slate-400">Configure your business identity for invoices and tax filings.</p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-400" />
                Company Profile
              </CardTitle>
              <CardDescription>These details will appear on all generated GST invoices.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="businessName">Registered Business Name</Label>
                <Input 
                  id="businessName"
                  value={formData.businessName}
                  onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                  placeholder="e.g. Acme Solutions Pvt Ltd"
                  className="bg-slate-950 border-white/10 rounded-xl h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gstin">Your GSTIN</Label>
                <Input 
                  id="gstin"
                  value={formData.gstin}
                  onChange={(e) => setFormData({...formData, gstin: e.target.value})}
                  placeholder="e.g. 29AAAAA0000A1Z5"
                  className="bg-slate-950 border-white/10 rounded-xl h-12 font-mono uppercase"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-sky-400" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Public Email</Label>
                  <Input 
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="billing@company.com"
                    className="bg-slate-950 border-white/10 rounded-xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    placeholder="+91 98765 43210"
                    className="bg-slate-950 border-white/10 rounded-xl h-12"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input 
                    id="website"
                    value={formData.website}
                    onChange={(e) => setFormData({...formData, website: e.target.value})}
                    placeholder="www.company.com"
                    className="pl-10 bg-slate-950 border-white/10 rounded-xl h-12"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="text-sm">Account Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                <ShieldCheck className="w-5 h-5 text-indigo-400" />
                <div className="text-xs">
                  <div className="font-bold text-indigo-400">Pro Plan Active</div>
                  <div className="text-slate-500">Renews on Nov 15, 2024</div>
                </div>
              </div>
              <Button 
                className="w-full bg-indigo-500 hover:bg-indigo-600 h-12 rounded-xl font-bold shadow-lg shadow-indigo-500/20"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Save Settings
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-emerald-500/5 border-emerald-500/20">
            <CardContent className="p-4 space-y-2">
              <h4 className="text-sm font-bold text-emerald-400">Security Tip</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ensure your GSTIN is verified before filing GSTR-1. Mismatched GSTINs can lead to Input Tax Credit (ITC) blocks for your clients.
              </p>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
