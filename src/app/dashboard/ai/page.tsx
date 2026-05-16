"use client"

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Save, Trash2, Info, Volume2, VolumeX, AlertTriangle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { aiTaxAdvisorConversation } from '@/ai/flows/ai-tax-advisor-conversation';
import { aiTaxAdvisorSpeech } from '@/ai/flows/ai-tax-advisor-speech';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser, useDoc } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useMemoFirebase } from '@/firebase/use-memo-firebase';

type Message = {
  role: 'user' | 'model';
  content: string;
  audio?: string;
  isSpeaking?: boolean;
};

export default function AITaxAdvisor() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();
  
  const { user } = useUser();
  const db = useFirestore();

  const profileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(profileRef);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const result = await aiTaxAdvisorConversation({
        question: input,
        context: {
          businessName: profile?.businessName,
          gstin: profile?.gstin,
        },
        chatHistory: messages.map(m => ({ role: m.role, content: m.content }))
      });

      if (!result || !result.answer) throw new Error("Empty AI response");

      setMessages(prev => [...prev, { role: 'model', content: result.answer }]);
    } catch (error: any) {
      const isQuotaError = error.message?.toLowerCase().includes('quota') || error.message?.toLowerCase().includes('rate limit');
      
      toast({
        title: isQuotaError ? "AI Engine on Standby" : "AI Interface Error",
        description: isQuotaError 
          ? "The free-tier quota has been reached. Please wait 60 seconds."
          : "Could not establish connection to the Advisor engine.",
        variant: "destructive"
      });
      
      if (isQuotaError) {
        setMessages(prev => [...prev, { 
          role: 'model', 
          content: "System Warning: Engine is momentarily offline due to API rate limits. Please re-attempt in 60 seconds." 
        }]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = async (index: number) => {
    const msg = messages[index];
    if (msg.role !== 'model' || speakingIdx === index) return;

    if (msg.audio) {
      playAudio(msg.audio, index);
      return;
    }

    try {
      setSpeakingIdx(index);
      const { audioUri } = await aiTaxAdvisorSpeech({ text: msg.content });
      
      const updatedMessages = [...messages];
      updatedMessages[index].audio = audioUri;
      setMessages(updatedMessages);
      
      playAudio(audioUri, index);
    } catch (error) {
      setSpeakingIdx(null);
      toast({
        title: "Voice Error",
        description: "Could not generate speech for this response.",
        variant: "destructive"
      });
    }
  };

  const playAudio = (uri: string, index: number) => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(uri);
    audioRef.current = audio;
    audio.onended = () => setSpeakingIdx(null);
    audio.play();
    setSpeakingIdx(index);
  };

  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setSpeakingIdx(null);
  };

  const clearChat = () => {
    stopSpeaking();
    setMessages([]);
    toast({
      title: "Chat Cleared",
      description: "Conversation history has been reset."
    });
  };

  const saveAdvice = () => {
    if (!user || !db || messages.length < 2) {
      toast({
        title: "Cannot Save",
        description: "Please have a conversation before saving records.",
        variant: "destructive"
      });
      return;
    }

    const lastModelMessage = [...messages].reverse().find(m => m.role === 'model');
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');

    if (!lastModelMessage || !lastUserMessage) return;

    const noteRef = collection(db, 'users', user.uid, 'taxNotes');
    const noteData = {
      question: lastUserMessage.content,
      answer: lastModelMessage.content,
      createdAt: serverTimestamp()
    };

    addDoc(noteRef, noteData)
      .then(() => {
        toast({
          title: "Guidance Saved",
          description: "This advice has been added to your business records."
        });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: noteRef.path,
          operation: 'create',
          requestResourceData: noteData
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <Bot className="w-8 h-8 text-indigo-400" />
            TaxPilot AI Advisor
          </h1>
          <p className="text-slate-400 mt-1">Personalized expert guidance for {profile?.businessName || 'your business'}.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={clearChat} className="bg-slate-900 border-white/5 hover:bg-white/5 rounded-xl">
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
          <Button variant="outline" onClick={saveAdvice} className="bg-slate-900 border-white/5 hover:bg-white/5 rounded-xl">
            <Save className="w-4 h-4 mr-2" />
            Save Advice
          </Button>
        </div>
      </div>

      <div className="flex-grow grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
        <Card className="lg:col-span-3 bg-slate-900 border-white/5 flex flex-col overflow-hidden glass-card">
          <CardContent className="flex-grow overflow-y-auto p-6 space-y-8 scrollbar-thin scrollbar-thumb-slate-800" ref={scrollRef}>
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-4">
                <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center text-indigo-400 mb-2 relative">
                  <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse" />
                  <Bot className="w-10 h-10 relative z-10" />
                </div>
                <h2 className="text-2xl font-black">Ask me about your tax obligations</h2>
                <p className="text-slate-400 max-w-sm uppercase text-[10px] font-bold tracking-[0.2em]">Personalized Legal Guidance Active</p>
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {[
                    "Composition scheme eligibility",
                    "Section 80C deductions",
                    "GSTR-1 vs GSTR-3B",
                    "Tax slabs for FY 24-25"
                  ].map((q, i) => (
                    <Badge 
                      key={i} 
                      variant="secondary" 
                      className="bg-slate-800/50 text-slate-300 border-white/5 hover:bg-indigo-500/20 hover:text-indigo-400 cursor-pointer py-2.5 px-6 rounded-full transition-all text-[10px] font-black uppercase tracking-widest"
                      onClick={() => setInput(q)}
                    >
                      {q}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex gap-4 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center font-bold text-white shadow-lg ${msg.role === 'user' ? 'bg-indigo-500 shadow-indigo-500/20' : 'bg-slate-800 border border-white/10'}`}>
                    {msg.role === 'user' ? <User className="w-6 h-6" /> : <Bot className="w-6 h-6 text-indigo-400" />}
                  </div>
                  <div className={`p-6 rounded-3xl text-sm leading-relaxed whitespace-pre-wrap relative group/msg ${msg.role === 'user' ? 'bg-indigo-500 text-white shadow-xl shadow-indigo-500/10' : 'bg-slate-800/50 text-slate-200 border border-white/5'}`}>
                    {msg.content}
                    
                    {msg.role === 'model' && (
                      <div className="absolute -bottom-2 -right-2 flex gap-1">
                        {speakingIdx === i ? (
                          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-lg" onClick={stopSpeaking}>
                            <VolumeX className="w-4 h-4" />
                          </Button>
                        ) : (
                          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg opacity-0 group-hover/msg:opacity-100 transition-opacity" onClick={() => handleSpeak(i)}>
                            <Volume2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center">
                    <Bot className="w-6 h-6 text-indigo-400 animate-pulse" />
                  </div>
                  <div className="bg-slate-800/50 p-6 rounded-3xl border border-white/5 flex items-center gap-4">
                    <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] italic">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>

          <div className="p-8 bg-black/40 border-t border-white/5">
            <div className="relative group">
              <Textarea 
                placeholder="Type your tax query..."
                className="min-h-[80px] max-h-[200px] bg-slate-950/50 border-white/10 rounded-2xl p-6 pr-20 focus-visible:ring-indigo-500 transition-all resize-none scrollbar-hide text-white"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
              <Button 
                className={`absolute right-3 bottom-3 w-14 h-14 rounded-xl p-0 transition-all ${input.trim() ? 'bg-indigo-500 hover:bg-indigo-600 scale-100' : 'bg-slate-800 scale-90 opacity-50'}`}
                onClick={handleSend}
                disabled={!input.trim() || loading}
              >
                <Send className="w-6 h-6" />
              </Button>
            </div>
            <p className="text-[10px] text-slate-600 mt-4 text-center uppercase tracking-[0.3em] font-black flex items-center justify-center gap-2">
              <Sparkles className="w-3 h-3 text-indigo-400" />
              AI Advisor is trained on the latest Indian Tax updates.
            </p>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="bg-slate-900 border-white/5 glass-card">
            <CardContent className="p-6 space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-sky-400 flex items-center gap-2">
                <Info className="w-3 h-3" />
                Advisor Context
              </h3>
              <div className="text-[10px] space-y-4 text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
                <p>• Knowledge: Income Tax (FY 24-25)</p>
                <p>• Knowledge: GST Rules (2024)</p>
                <p>• Learning: Your business activity</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-white/5 glass-card">
            <CardContent className="p-6 space-y-3">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Quick Topics</h3>
              {[
                "Input Tax Credit Rules",
                "Reverse Charge Mechanism",
                "Late Fee Calculation",
                "HSN Code lookup"
              ].map((topic, i) => (
                <div 
                  key={i} 
                  className="p-4 rounded-xl bg-white/[0.02] hover:bg-indigo-500/10 hover:text-indigo-400 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all border border-white/5"
                  onClick={() => setInput(`Explain ${topic}`)}
                >
                  {topic}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
