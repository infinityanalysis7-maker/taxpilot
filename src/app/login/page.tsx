
"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Mail, Lock, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, sendPasswordResetEmail } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: "Welcome Back", description: "Login successful." });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message || "Invalid email or password.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      // Ensure popup works in various environments
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
      toast({ title: "Success", description: "Signed in with Google." });
      router.push('/dashboard');
    } catch (error: any) {
      console.error("Auth Error:", error);
      toast({
        title: "Sign in Failed",
        description: error.code === 'auth/popup-blocked' 
          ? "The login popup was blocked. Please enable popups for this site." 
          : "Please check your Google account settings or authorized domains.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email to reset your password.",
        variant: "destructive"
      });
      return;
    }
    
    setResetting(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: "Email Sent",
        description: "Password reset link sent to your inbox."
      });
    } catch (error: any) {
      toast({
        title: "Request Failed",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setResetting(false);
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
            <CardTitle className="text-3xl font-black tracking-tighter text-white">Welcome Back</CardTitle>
            <CardDescription className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Secure Business Login</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 px-10 pb-10">
          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input 
                  type="email" 
                  placeholder="Email Address" 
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
                  placeholder="Password" 
                  className="pl-12 bg-slate-950 border-white/10 rounded-2xl h-14 text-white"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="flex justify-end">
              <button 
                type="button"
                onClick={handleForgotPassword}
                disabled={resetting}
                className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-indigo-400 transition-colors"
              >
                {resetting ? 'Sending Link...' : 'Forgot Password?'}
              </button>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-indigo-500 hover:bg-indigo-600 h-14 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-indigo-500/20"
              disabled={loading}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : (
                <>
                  Sign In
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
              <span className="bg-[#0F172A] px-4 text-slate-600 tracking-[0.3em]">Or continue with</span>
            </div>
          </div>

          <Button 
            variant="outline" 
            className="w-full border-white/10 bg-white/5 hover:bg-white/10 h-14 rounded-2xl font-bold text-white"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5 mr-3" alt="Google" />
            Sign in with Google
          </Button>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center border-t border-white/5 p-8">
          <p className="text-sm text-slate-400 font-medium">
            Don't have an account? <Link href="/signup" className="text-indigo-400 font-black hover:text-indigo-300 transition-colors uppercase text-xs tracking-widest ml-1">Create One</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
