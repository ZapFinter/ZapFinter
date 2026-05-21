'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  MessageSquare, 
  Zap, 
  ShieldCheck, 
  Settings2,
  Save,
  Rocket
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function IAConfigView() {
  const [activeTab, setActiveTab] = useState('prompt');
  
  const configTabs = [
    { id: 'prompt', label: 'Prompt Mestre', icon: MessageSquare },
    { id: 'comportamento', label: 'Comportamento', icon: Zap },
    { id: 'seguranca', label: 'Segurança & Filtros', icon: ShieldCheck },
  ];

  return (
    <div className="p-6 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">Cérebro Artificial (AI)</h3>
          <p className="text-secondary text-sm">Configure como a inteligência artificial responde e interage com seus leads.</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:scale-105 transition-all">
          <Rocket size={18} />
          Deploy Alterações
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Tabs */}
        <div className="lg:col-span-1 space-y-2">
          {configTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-4 rounded-2xl transition-all font-bold text-sm",
                activeTab === tab.id 
                  ? "bg-white border border-outline-variant text-primary shadow-sm" 
                  : "text-secondary hover:bg-surface-container-low"
              )}
            >
              <tab.icon size={18} className={activeTab === tab.id ? "text-blue-500" : ""} />
              {tab.label}
              {activeTab === tab.id && (
                <motion.div layoutId="ia-active" className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500" />
              )}
            </button>
          ))}
          
          <div className="mt-8 p-6 bg-blue-50 rounded-3xl border border-blue-100">
            <div className="flex items-center gap-2 text-blue-600 mb-3">
              <Sparkles size={16} />
              <span className="text-[10px] font-black uppercase tracking-widest">Status da AI</span>
            </div>
            <p className="text-blue-900 font-bold text-xs mb-4">Gemini 1.5 Pro está ativo e processando mensagens em tempo real.</p>
            <div className="w-full bg-blue-200 h-1.5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '85%' }}
                className="bg-blue-600 h-full"
              />
            </div>
          </div>
        </div>

        {/* Editor Area */}
        <div className="lg:col-span-3 bg-white border border-outline-variant rounded-3xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/30">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center text-white">
                <Settings2 size={20} />
              </div>
              <h4 className="font-bold">Configuração de Resposta</h4>
            </div>
            <button className="flex items-center gap-2 text-primary font-bold text-sm hover:underline">
              <Save size={16} />
              Salvar Rascunho
            </button>
          </div>
          
          <div className="p-8 flex-1">
            <div className="mb-6">
              <label className="block text-xs font-black text-secondary uppercase tracking-widest mb-3">Instruções do Sistema (System Prompt)</label>
              <textarea 
                className="w-full h-64 bg-surface-container-low border border-outline-variant rounded-2xl p-6 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 font-mono transition-all"
                placeholder="Você é um assistente de vendas da ZapFinter..."
                defaultValue={`Você é um assistente virtual altamente qualificado da ZapFinter. 
Seu objetivo é qualificar leads, responder dúvidas sobre CRM e agendar reuniões com o time comercial.

Tom de voz: Profissional, prestativo e ligeiramente informal.
Restrições: Não fale sobre preços sem antes qualificar o tamanho da equipe.`}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="block text-xs font-black text-secondary uppercase tracking-widest">Criatividade (Temperature)</label>
                <div className="flex items-center gap-4">
                  <input type="range" className="flex-1 accent-blue-500" min="0" max="100" />
                  <span className="text-sm font-bold text-on-surface">0.7</span>
                </div>
              </div>
              <div className="space-y-4">
                <label className="block text-xs font-black text-secondary uppercase tracking-widest">Tempo de Espera (Atraso Humano)</label>
                <div className="flex items-center gap-4">
                  <input type="range" className="flex-1 accent-blue-500" min="0" max="10" />
                  <span className="text-sm font-bold text-on-surface">3s</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-6 bg-surface-container-low/50 border-t border-outline-variant flex items-center justify-between">
            <p className="text-xs text-secondary font-medium">Último deploy: há 2 horas por Ricardo A.</p>
            <div className="flex gap-4">
              <button className="text-xs font-bold text-secondary hover:text-primary">Preview Chat</button>
              <button className="text-xs font-bold text-blue-600">Histórico de Versões</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
