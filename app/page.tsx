'use client';

import React, { useState, useEffect } from 'react';

import {
  LayoutDashboard,
  MessageSquare,
  Filter,
  Users,
  Tags,
  Sparkles,
  Settings,
  Bell,
  Search,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User,
  CalendarDays,
  Stethoscope
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '@/lib/supabase';

import DashboardView from '@/components/DashboardView';
import ConversasView from '@/components/ConversasView';
import FunilView from '@/components/FunilView';
import EquipeView from '@/components/EquipeView';
import EtiquetasView from '@/components/EtiquetasView';
import IAConfigView from '@/components/IAConfigView';
import AuthView from '@/components/AuthView';

import AgendaClinicaView from '@/components/AgendaClinicaView';
import PacientesView from '@/components/PacientesView';
import DoutoresView from '@/components/DoutoresView';

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const [contatos, setContatos] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [etiquetas, setEtiquetas] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      setIsLoggedIn(!!data.session);
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setIsLoggedIn(!!session);
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      try {
        const [
          { data: contatosData },
          { data: teamData },
          { data: chatsData },
          { data: labelsData },
          { data: msgsData }
        ] = await Promise.all([
          supabase.from('contacts').select('*'),
          supabase.from('team').select('*'),
          supabase.from('chats').select('*'),
          supabase.from('labels').select('*'),
          supabase
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(100)
        ]);

        setContatos(contatosData || []);
        setTeam(teamData || []);
        setChats(chatsData || []);
        setEtiquetas(labelsData || []);
        setMessages(msgsData || []);
      } catch (error) {
        console.error('Erro ao buscar dados:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },

    {
      id: 'agenda',
      label: 'Agenda Clínica',
      icon: CalendarDays,
    },

    {
      id: 'pacientes',
      label: 'Pacientes',
      icon: Users,
    },

    {
      id: 'doutores',
      label: 'Doutores',
      icon: Stethoscope,
    },

    {
      id: 'conversas',
      label: 'Mensagens',
      icon: MessageSquare,
      badge: chats.filter((c) => c.unread > 0).length || 0,
    },

    {
      id: 'funil',
      label: 'Funil',
      icon: Filter,
    },

    {
      id: 'equipe',
      label: 'Equipe',
      icon: Users,
    },

    {
      id: 'etiquetas',
      label: 'Etiquetas',
      icon: Tags,
    },

    {
      id: 'ia',
      label: 'Inteligência AI',
      icon: Sparkles,
    },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            contatos={contatos}
            team={team}
            chats={chats}
            messages={messages}
          />
        );

      case 'agenda':
        return <AgendaClinicaView />;

      case 'pacientes':
        return <PacientesView />;

      case 'doutores':
        return <DoutoresView />;

      case 'conversas':
        return (
          <ConversasView
            chats={chats}
            setChats={setChats}
          />
        );

      case 'funil':
        return <FunilView />;

      case 'equipe':
        return (
          <EquipeView
            team={team}
            setTeam={setTeam}
          />
        );

      case 'etiquetas':
        return (
          <EtiquetasView
            etiquetas={etiquetas}
            setEtiquetas={setEtiquetas}
          />
        );

      case 'ia':
        return <IAConfigView />;

      default:
        return (
          <DashboardView
            contatos={contatos}
            team={team}
            chats={chats}
            messages={messages}
          />
        );
    }
  };

  if (!isLoggedIn) {
    return <AuthView onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="flex h-screen bg-[#fafafa] overflow-hidden">
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-primary text-white flex flex-col z-50 shadow-2xl overflow-hidden shrink-0"
      >
        <div className="p-6 flex items-center justify-between mb-4">
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <Sparkles size={18} className="text-white" />
              </div>

              <span className="font-black text-xl tracking-tighter">
                ZAPFINTER
              </span>
            </motion.div>
          )}

          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors ml-auto"
          >
            {isSidebarOpen ? (
              <ChevronLeft size={18} />
            ) : (
              <ChevronRight size={18} />
            )}
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all group relative',
                activeTab === item.id
                  ? 'bg-white/10 text-white font-bold'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              )}
            >
              <item.icon
                size={20}
                className={cn(
                  'shrink-0',
                  activeTab === item.id
                    ? 'text-blue-400'
                    : 'group-hover:text-white transition-colors'
                )}
              />

              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="whitespace-nowrap text-sm"
                >
                  {item.label}
                </motion.span>
              )}

              {(item.badge ?? 0) > 0 && (
                <span
                  className={cn(
                    'ml-auto bg-error text-white text-[10px] font-black px-1.5 py-0.5 rounded-full',
                    !isSidebarOpen &&
                      'absolute top-2 right-2 border-2 border-primary'
                  )}
                >
                  {item.badge}
                </span>
              )}

              {activeTab === item.id && (
                <motion.div
                  layoutId="active-tab"
                  className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 space-y-1">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all">
            <Settings size={20} />

            {isSidebarOpen && (
              <span className="text-sm font-medium">
                Configurações
              </span>
            )}
          </button>

          <button
            onClick={async () => {
              await supabase.auth.signOut();
              setIsLoggedIn(false);
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all"
          >
            <LogOut size={20} />

            {isSidebarOpen && (
              <span className="text-sm font-medium">
                Sair
              </span>
            )}
          </button>
        </div>
      </motion.aside>

      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-outline-variant bg-white flex items-center justify-between px-6 shrink-0 relative z-40 shadow-sm">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full hidden md:block">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
                size={16}
              />

              <input
                type="text"
                placeholder="Pesquisar pacientes, consultas ou mensagens..."
                className="w-full bg-surface-container-low border border-outline-variant rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2.5 text-secondary hover:bg-surface-container rounded-xl relative transition-all hover:scale-105 active:scale-95">
              <Bell size={20} />

              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-error rounded-full border-2 border-white shadow-sm" />
            </button>

            <div className="h-8 w-px bg-outline-variant mx-2" />

            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-on-surface leading-none mb-1">
                  Clínica Dashboard
                </p>

                <p className="text-[10px] font-black text-secondary uppercase tracking-widest">
                  Plano Enterprise
                </p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold shadow-lg shadow-primary/20 cursor-pointer hover:rotate-3 transition-transform">
                <User size={20} />
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
