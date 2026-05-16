
"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, Loader2, ArrowRight, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useAuth, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, updateProfile } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { updateUserProfile } from '@/services/user-service';
import Link from 'next/link';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;
    setLoading(true);

    try {
      // 1. Create Authentication Account
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Update Firebase Auth Profile (Metadata)
      await updateProfile(user, { displayName: businessName });

      // 3. Initialize User Profile in Firestore
      await updateUserProfile(db, user.uid, {
        businessName,
        email,
        gstin: '', // Initialized as empty for completion later
      });

      toast({
        title: "Node Activated",
        description: "Your professional tax orbit has been initialized.",
      });
      
      // 4. Redirect to Dashboard (Session is securely persisted by Firebase)
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        title: "Signup Failed",
        description: error.message || "Could not initialize account.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (!auth || !db) return;
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // Initialize Profile if it's a new user
      await updateUserProfile(db, result.user.uid, {
        businessName: result.user.displayName || 'New Business',
        email: result.user.email || '',
        gstin: '',
      });

      toast({
        title: "Identity Synced",
        description: "Google identity successfully linked to TaxPilot.",
      });

      router.push('/dashboard');
    } catch (error: any) {
      toast({
        title: "Google Sync Failed",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4 dreamy-bg">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-full pointer-events-none opacity-10">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-indigo-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-sky-500 rounded-full blur-[120px]" />
      </div>

      <Card className="w-full max-w-md bg-slate-900/50 border-white/5 shadow-2xl relative z-10 backdrop-blur-3xl rounded-[40px] neo-3d">
        <CardHeader className="space-y-4 text-center p-10">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-500/20">
              <ShieldCheck className="w-10 h-10 text-white" />
            </div>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-black tracking-tighter text-white uppercase tracking-widest">Initialize Orbit</CardTitle>
            <CardDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">TaxPilot Mission Onboarding</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 px-10 pb-10">
          <form onSubmit={handleSignup} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input 
                  placeholder="Business/Full Name" 
                  className="pl-12 bg-slate-950 border-white/10 rounded-2xl h-14 text-white"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input 
                  type="email" 
                  placeholder="Auth Email" 
                  className="pl-12 bg-slate-950 border-white/10 rounded-2xl h-14 text-white"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input 
                  type="password" 
                  placeholder="Security Key" 
                  className="pl-12 bg-slate-950 border-white/10 rounded-2xl h-14 text-white"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full bg-indigo-500 hover:bg-indigo-600 h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-500/20"
              disabled={loading}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : (
                <>
                  Deploy Node
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </form>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/5" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-black">
              <span className="bg-[#0F172A] px-4 text-slate-600 tracking-[0.3em]">Protocol Sync</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full border-white/10 bg-white/5 hover:bg-white/10 h-14 rounded-2xl font-bold text-white"
            onClick={handleGoogleSignup}
            disabled={loading}
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5 mr-3" alt="Google" />
            Sync via Google Cloud
          </Button>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center border-t border-white/5 p-8">
          <p className="text-sm text-slate-400 font-medium">
            Already in orbit? <Link href="/login" className="text-indigo-400 font-black hover:text-indigo-300 transition-colors uppercase text-xs tracking-widest ml-1">Sign In</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
