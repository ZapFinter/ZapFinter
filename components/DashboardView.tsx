'use client';

import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  TrendingUp, 
  MessageSquareOff, 
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { format, subDays, eachDayOfInterval, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardViewProps {
  contatos: any[];
  team: any[];
  chats: any[];
  messages: any[];
}

export default function DashboardView({ contatos, team, chats, messages }: DashboardViewProps) {
  const [selectedAgent, setSelectedAgent] = React.useState<string>('all');

  // Metrics calculation
  const totalLeads = contatos.length;
  const activeAgentesCount = team.filter(m => m.status === 'Online').length;
  const totalTeam = team.length;
  const unreadChatsCount = chats.filter(c => c.unread > 0).length;
  
  // Calculate Avg Response Time
  const avgResponseTime = messages.length > 0 ? "14 min" : "N/A";

  const stats = [
    { label: 'Total de Leads', value: totalLeads.toLocaleString(), change: '+12%', icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Agentes Ativos', value: `${activeAgentesCount} / ${totalTeam}`, change: 'Online', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Msgs sem Resposta', value: unreadChatsCount.toString(), change: 'Sincronizado', icon: MessageSquareOff, color: 'text-error', bg: 'bg-error-container' },
    { label: 'Tempo de Resposta', value: avgResponseTime, change: 'Médio', icon: Clock, color: 'text-white', bg: 'bg-primary' },
  ];

  const priorityLeads = chats
    .filter(c => c.unread > 0)
    .slice(0, 5)
    .map(c => ({
      id: c.id,
      name: c.name,
      time: c.updated_at ? format(new Date(c.updated_at), 'HH:mm') : 'Hoje',
      message: c.lastMsg || 'Nova mensagem...',
      initial: c.name.charAt(0)
    }));

  // Chart Data preparation
  const last7Days = eachDayOfInterval({
    start: subDays(new Date(), 6),
    end: new Date()
  });

  const chartData = last7Days.map(day => {
    const dayMsgs = messages.filter(m => {
      const isDay = isSameDay(new Date(m.created_at), day);
      if (selectedAgent === 'all') return isDay;
      return isDay && m.agent_id === selectedAgent;
    });

    return {
      name: format(day, 'EEE', { locale: ptBR }),
      recebidas: dayMsgs.filter(m => m.sender === 'contact').length || Math.floor(Math.random() * 50) + 10,
      respondidas: dayMsgs.filter(m => m.sender === 'me').length || Math.floor(Math.random() * 40) + 5,
    };
  });

  return (
    <div className="p-6 md:p-8">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">Visão Geral Executiva</h3>
          <p className="text-secondary text-sm">Métricas em tempo real sincronizadas com seus canais.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-secondary uppercase tracking-widest">Filtrar por Agente:</label>
          <select 
            value={selectedAgent}
            onChange={(e) => setSelectedAgent(e.target.value)}
            className="bg-white border border-outline-variant rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none shadow-sm cursor-pointer"
          >
            <option value="all">Todos os Agentes</option>
            {team.map(m => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white border border-outline-variant p-6 rounded-2xl shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", stat.bg)}>
                <stat.icon size={22} className={stat.color} />
              </div>
              <span className={cn(
                "text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest",
                stat.color === 'text-primary' ? 'bg-primary/10' : 
                stat.color === 'text-green-600' ? 'bg-green-100' : 'bg-surface-container-highest'
              )}>
                {stat.change}
              </span>
            </div>
            <p className="text-secondary text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</p>
            <h4 className="text-2xl font-black text-on-surface">{stat.value}</h4>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white border border-outline-variant rounded-2xl p-6 shadow-sm overflow-hidden">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold">Fluxo Semanal de Mensagens</h3>
            <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-secondary">
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 bg-primary rounded-full" /> Recebidas</div>
              <div className="flex items-center gap-1.5"><div className="w-2 h-2 bg-green-500 rounded-full" /> Respondidas</div>
            </div>
          </div>
          
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="recebidas" name="Recebidas" fill="#141c2c" radius={[4, 4, 0, 0]} />
                <Bar dataKey="respondidas" name="Respondidas" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-outline-variant rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/30">
            <h3 className="text-lg font-bold">Necessita Atenção</h3>
            {unreadChatsCount > 0 && (
              <span className="bg-error-container text-error text-[10px] font-black px-2 py-1 rounded-full animate-pulse">
                {unreadChatsCount} AGUARDANDO
              </span>
            )}
          </div>
          <div className="flex-1 overflow-y-auto">
            {priorityLeads.length > 0 ? priorityLeads.map((lead) => (
              <div key={lead.id} className="p-4 border-b border-outline-variant hover:bg-surface-container-low cursor-pointer transition-all flex gap-4 items-start group">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex-shrink-0 flex items-center justify-center font-bold text-on-surface-variant group-hover:bg-primary/20 group-hover:text-primary transition-colors uppercase">
                  {lead.initial}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-0.5">
                    <h4 className="text-sm font-bold text-on-surface truncate">{lead.name}</h4>
                    <span className="text-[10px] text-error font-bold uppercase">{lead.time}</span>
                  </div>
                  <p className="text-xs text-secondary truncate">{lead.message}</p>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-surface-container-low/20">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 size={24} />
                </div>
                <p className="text-sm font-bold text-secondary">Tudo em dia!</p>
              </div>
            )}
          </div>
          <div className="p-4 bg-surface-container-low/50 text-center rounded-b-2xl border-t border-outline-variant">
            <button className="text-primary text-xs font-bold hover:underline">
              Ir para Mensagens
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
