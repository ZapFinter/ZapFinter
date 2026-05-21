'use client';

import React, { useState, useEffect } from 'react';
import { motion, Reorder } from 'motion/react';
import { 
  MoreVertical, 
  Plus, 
  Clock, 
  Building2,
  DollarSign
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FunilViewProps {
  contatos: any[];
}

export default function FunilView({ contatos }: FunilViewProps) {
  const [columns, setColumns] = useState([
    {
      id: 'novo',
      title: 'Novos Leads',
      color: 'bg-blue-500',
      cards: contatos.map(c => ({
        id: c.id,
        title: c.name,
        value: 'Sob Consulta',
        user: 'Auto',
        days: 1
      }))
    },
    {
      id: 'contato',
      title: 'Em Contato',
      color: 'bg-orange-500',
      cards: []
    },
    {
      id: 'proposta',
      title: 'Proposta Enviada',
      color: 'bg-purple-500',
      cards: []
    },
    {
      id: 'fechamento',
      title: 'Fechamento',
      color: 'bg-green-500',
      cards: []
    }
  ]);

  useEffect(() => {
    // Basic sync: update 'Novos Leads' when contatos change if they are not in other columns
    setColumns(prev => prev.map(col => {
      if (col.id === 'novo') {
        const otherCardsIds = prev.filter(c => c.id !== 'novo').flatMap(c => c.cards).map(card => card.id);
        const newLeads = contatos
          .filter(c => !otherCardsIds.includes(c.id))
          .map(c => ({
            id: c.id,
            title: c.name,
            value: 'Sob Consulta',
            user: 'Auto',
            days: 1
          }));
        return { ...col, cards: newLeads };
      }
      return col;
    }));
  }, [contatos]);

  return (
    <div className="p-6 md:p-8 h-full flex flex-col overflow-hidden">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">Funil de Vendas</h3>
          <p className="text-secondary text-sm">Visualize e gerencie o progresso das suas oportunidades.</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all hover:scale-105">
          <Plus size={18} />
          Novo Card
        </button>
      </div>

      <div className="flex-1 overflow-x-auto custom-scrollbar">
        <div className="flex h-full gap-6 min-w-[1000px] pb-4">
          {columns.map((column) => (
            <div key={column.id} className="w-80 flex flex-col shrink-0">
              <div className="flex items-center justify-between mb-4 px-2 shrink-0">
                <div className="flex items-center gap-3">
                  <div className={cn("w-2 h-6 rounded-full", column.color)} />
                  <h4 className="font-bold text-on-surface uppercase tracking-tight text-sm">{column.title}</h4>
                  <span className="bg-surface-container-highest text-secondary text-[10px] font-black px-2 py-0.5 rounded-full">
                    {column.cards.length}
                  </span>
                </div>
                <button className="text-secondary hover:bg-surface-container p-1 rounded-lg">
                  <MoreVertical size={16} />
                </button>
              </div>

              <div className="flex-1 bg-surface-container-low/40 rounded-2xl p-3 space-y-3 overflow-y-auto custom-scrollbar border border-outline-variant/30">
                {column.cards.map((card) => (
                  <motion.div 
                    key={card.id}
                    layoutId={card.id}
                    className="bg-white p-4 rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing group"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h5 className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">{card.title}</h5>
                      <button className="text-outline hover:text-on-surface transition-colors">
                        <MoreVertical size={14} />
                      </button>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs font-bold text-on-surface mb-4">
                      <DollarSign size={14} className="text-green-500" />
                      {card.value}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-outline-variant/50">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-secondary uppercase tracking-widest">
                        <Clock size={12} />
                        {card.days} dias
                      </div>
                      <div className="w-7 h-7 rounded-lg bg-surface-container-highest flex items-center justify-center text-[10px] font-black text-on-surface-variant overflow-hidden uppercase">
                        {card.user}
                      </div>
                    </div>
                  </motion.div>
                ))}
                
                {column.cards.length === 0 && (
                  <div className="h-20 border-2 border-dashed border-outline-variant/30 rounded-xl flex items-center justify-center text-secondary text-xs italic">
                    Vazio
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
