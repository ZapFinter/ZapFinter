'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  Lock, 
  ArrowRight, 
  Zap, 
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';

interface AuthViewProps {
  onLogin: () => void;
}

export default function AuthView({ onLogin }: AuthViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) throw error;
      // Note: Supabase OAuth uses redirects by default. onLogin will be handled by the session listener in Page.tsx
    } catch (err: any) {
      console.error(err);
      setError('Falha ao autenticar com Google.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      if (isRegistering) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setError('Conta criada! Verifique seu e-mail para confirmar o cadastro.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        onLogin();
      }
    } catch (err: any) {
      console.error(err);
      let message = err.message || 'Ocorreu um erro ao processar sua solicitação.';
      
      // Traduzir erros comuns do Supabase
      if (message === 'Invalid login credentials') {
        message = 'E-mail ou senha incorretos. Se você acabou de chegar, por favor, use a opção "Cadastrar-se".';
      } else if (message === 'User already registered') {
        message = 'Este e-mail já está cadastrado. Tente fazer login.';
      }
      
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-2xl rotate-3"><Zap size={32} /></div>
          <h1 className="text-3xl font-black">{isRegistering ? 'Criar Conta' : 'ZapFinter'}</h1>
          <p className="text-secondary mt-2">Suite CRM WhatsApp Enterprise</p>
        </div>

        <div className="bg-white border border-outline-variant p-8 rounded-3xl shadow-xl relative overflow-hidden">
          {isLoading && <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>}
          <form onSubmit={handleSubmit} className="space-y-6">
            <AnimatePresence mode="wait">{error && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-red-50 text-red-600 p-3 rounded-xl flex items-start gap-3 overflow-hidden text-xs font-medium"><AlertCircle size={18} /> {error}</motion.div>}</AnimatePresence>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-secondary tracking-widest ml-1">E-mail</label>
              <input type="email" className="w-full bg-surface border border-outline-variant rounded-2xl px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="seu@email.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-secondary tracking-widest ml-1">Senha</label>
              <input type="password" className="w-full bg-surface border border-outline-variant rounded-2xl px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="w-full bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:opacity-90">{isRegistering ? 'Criar Conta' : 'Acessar Painel'} <ArrowRight size={18} /></button>
          </form>

          <div className="mt-6 flex flex-col gap-4">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-outline-variant"></div></div>
              <span className="relative bg-white px-4 text-[10px] font-black uppercase text-secondary tracking-widest">ou</span>
            </div>

            <button 
              type="button"
              onClick={handleGoogleLogin}
              className="w-full border border-outline-variant py-3.5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-surface transition-all text-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continuar com Google
            </button>
          </div>
        </div>

        <p className="text-center text-secondary text-xs mt-8">
          {isRegistering ? 'Já tem uma conta?' : 'Não tem uma conta?'} {' '}
          <button type="button" onClick={() => setIsRegistering(!isRegistering)} className="text-primary font-bold hover:underline">{isRegistering ? 'Fazer Login' : 'Cadastrar-se'}</button>
        </p>
      </motion.div>
    </div>
  );
}
