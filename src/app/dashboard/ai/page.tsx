
"use client"

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Bot, User, Loader2, Save, Trash2, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { aiTaxAdvisorConversation } from '@/ai/flows/ai-tax-advisor-conversation';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type Message = {
  role: 'user' | 'model';
  content: string;
};

export default function AITaxAdvisor() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  
  const { user } = useUser();
  const db = useFirestore();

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
        chatHistory: messages
      });

      setMessages(prev => [...prev, { role: 'model', content: result.answer }]);
    } catch (error) {
      toast({
        title: "AI Error",
        description: "Failed to connect to TaxPilot AI. Please try again later.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    toast({
      title: "Chat Cleared",
      description: "Your conversation history has been reset."
    });
  };

  const saveAdvice = () => {
    if (!user || !db || messages.length < 2) {
      toast({
        title: "Cannot Save",
        description: "Please have a conversation before saving notes.",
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
          title: "Advice Saved",
          description: "This advice has been added to your tax notes."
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <Bot className="w-8 h-8 text-indigo-400" />
            TaxPilot AI Advisor
          </h1>
          <p className="text-slate-400 mt-1">Instant expert guidance on Indian GST and Income Tax laws.</p>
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
        {/* Chat Area */}
        <Card className="lg:col-span-3 bg-slate-900 border-white/5 flex flex-col overflow-hidden">
          <CardContent className="flex-grow overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800" ref={scrollRef}>
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 space-y-4">
                <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center text-indigo-400 mb-2">
                  <Bot className="w-10 h-10" />
                </div>
                <h2 className="text-2xl font-bold">Ask me anything about Indian Taxes</h2>
                <p className="text-slate-400 max-w-sm">"How do I claim ITC on my office furniture?" or "Am I eligible for ITR-4?"</p>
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
                      className="bg-slate-800 text-slate-300 border-white/5 hover:bg-indigo-500/20 hover:text-indigo-400 cursor-pointer py-2 px-4 rounded-full transition-all"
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
                  <div className={`w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center font-bold text-white shadow-lg ${msg.role === 'user' ? 'bg-indigo-500 shadow-indigo-500/20' : 'bg-slate-800 border border-white/10'}`}>
                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5 text-indigo-400" />}
                  </div>
                  <div className={`p-5 rounded-3xl text-sm leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-indigo-500 text-white shadow-xl shadow-indigo-500/10' : 'bg-slate-800/50 text-slate-200 border border-white/5'}`}>
                    {msg.content}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div className="bg-slate-800/50 p-5 rounded-3xl border border-white/5 flex items-center gap-3">
                    <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
                    <span className="text-xs font-medium text-slate-400 italic">Thinking...</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>

          {/* Input Area */}
          <div className="p-6 bg-slate-900/50 border-t border-white/5">
            <div className="relative group">
              <Textarea 
                placeholder="Type your tax query in English or Hindi..."
                className="min-h-[60px] max-h-[200px] bg-slate-950 border-white/10 rounded-2xl p-4 pr-14 focus-visible:ring-indigo-500 transition-all resize-none scrollbar-hide"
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
                className={`absolute right-2 bottom-2 w-10 h-10 rounded-xl p-0 transition-all ${input.trim() ? 'bg-indigo-500 hover:bg-indigo-600 scale-100' : 'bg-slate-800 scale-90 opacity-50'}`}
                onClick={handleSend}
                disabled={!input.trim() || loading}
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
            <p className="text-[10px] text-slate-500 mt-3 text-center uppercase tracking-widest font-bold">
              AI guidance is informative. Always consult a CA for final decisions.
            </p>
          </div>
        </Card>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Info className="w-4 h-4 text-sky-400" />
                Tips for users
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-4 text-slate-400 leading-relaxed">
              <p>• Be specific about your business type (e.g., Proprietorship, PVT LTD).</p>
              <p>• Mention the financial year to get accurate tax slab data.</p>
              <p>• Ask for section references (e.g., "What does Section 80C cover?").</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-900 border-white/5">
            <CardHeader>
              <CardTitle className="text-sm font-bold">Recommended Topics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                "Input Tax Credit Rules",
                "Reverse Charge Mechanism",
                "Late Fee Calculation",
                "HSN Code lookup",
                "Advance Tax Schedule"
              ].map((topic, i) => (
                <div 
                  key={i} 
                  className="p-3 rounded-xl bg-slate-800/30 hover:bg-indigo-500/10 hover:text-indigo-400 text-xs font-medium cursor-pointer transition-colors border border-white/5"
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
