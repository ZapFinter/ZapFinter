'use client';

import React from 'react';
import { motion } from 'motion/react';
import { 
  GitBranch, 
  Plus, 
  Trash2, 
  Play, 
  Settings, 
  MessageSquare, 
  Clock, 
  UserCheck,
  Zap,
  MoreVertical
} from 'lucide-react';
import { cn } from '@/lib/utils';

const workflows = [
  { id: '1', name: 'Boas-vindas Automatizado', status: 'Ativo', triggers: 1458, color: 'bg-green-500' },
  { id: '2', name: 'Recuperação de Carrinho', status: 'Ativo', triggers: 423, color: 'bg-blue-500' },
  { id: '3', name: 'Lembrete de Agendamento', status: 'Pausado', triggers: 0, color: 'bg-gray-400' },
  { id: '4', name: 'Filtro de Lead Qualificado', status: 'Ativo', triggers: 890, color: 'bg-purple-500' },
];

export default function AutomacaoView() {
  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-on-surface text-balance">Automação de Fluxos</h2>
          <p className="text-sm text-secondary">Crie jornadas automatizadas para seus clientes no WhatsApp.</p>
        </div>
        <button className="w-full md:w-auto bg-primary text-white px-6 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:opacity-90 transition-all">
          <Plus size={18} /> Novo Fluxo
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workflows.map((flow, i) => (
          <motion.div
            key={flow.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white border border-outline-variant rounded-2xl overflow-hidden hover:shadow-xl transition-all group"
          >
            <div className="p-5 border-b border-outline-variant flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className={cn("p-2.5 rounded-xl text-white shadow-sm", flow.color)}>
                  <Zap size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-on-surface line-clamp-1">{flow.name}</h4>
                  <div className="flex items-center gap-1.5">
                    <div className={cn("w-1.5 h-1.5 rounded-full", flow.status === 'Ativo' ? "bg-green-500" : "bg-gray-400")} />
                    <span className="text-[10px] text-secondary font-bold uppercase tracking-widest">{flow.status}</span>
                  </div>
                </div>
              </div>
              <button className="text-secondary hover:bg-surface-container p-1 rounded-lg">
                <MoreVertical size={18} />
              </button>
            </div>

            <div className="p-5 bg-surface-container-low/30 space-y-4">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-secondary">Disparos (30 dias)</span>
                <span className="text-on-surface font-bold">{flow.triggers.toLocaleString()}</span>
              </div>
              
              <div className="flex gap-2">
                <div className="flex-1 h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-primary" style={{ width: '65%' }} />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="w-8 h-8 rounded-lg bg-white border border-outline-variant flex items-center justify-center text-secondary" title="Mensagem">
                  <MessageSquare size={16} />
                </div>
                <div className="w-8 h-8 rounded-lg bg-white border border-outline-variant flex items-center justify-center text-secondary" title="Esperar">
                  <Clock size={16} />
                </div>
                <div className="w-8 h-8 rounded-lg bg-white border border-outline-variant flex items-center justify-center text-secondary" title="Condição">
                  <GitBranch size={16} />
                </div>
                <div className="w-8 h-8 rounded-lg bg-white border border-outline-variant flex items-center justify-center text-secondary" title="Ação">
                  <UserCheck size={16} />
                </div>
              </div>
            </div>

            <div className="p-3 bg-white flex gap-2 border-t border-outline-variant">
              <button className="flex-1 py-2 text-xs font-bold text-primary hover:bg-primary/5 rounded-xl transition-all border border-transparent hover:border-primary/10">
                Editar Workflow
              </button>
              <button className="px-3 py-2 text-secondary hover:bg-surface-container rounded-xl transition-all">
                <Play size={16} className="fill-secondary/20" />
              </button>
            </div>
          </motion.div>
        ))}

        <button className="min-h-[220px] bg-surface-container-low/30 border-2 border-dashed border-outline-variant rounded-2xl flex flex-col items-center justify-center gap-4 hover:bg-white hover:border-primary hover:shadow-lg transition-all group">
          <div className="w-12 h-12 rounded-full bg-white border border-outline-variant flex items-center justify-center text-secondary group-hover:text-primary group-hover:border-primary transition-all">
            <Plus size={24} />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-on-surface">Novo Modelo</p>
            <p className="text-xs text-secondary mt-1">Comece com um template pronto</p>
          </div>
        </button>
      </div>
    </div>
  );
}
