'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  UserPlus, 
  Mail, 
  Shield, 
  MoreVertical, 
  CheckCircle2, 
  Clock,
  Key,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

interface EquipeViewProps {
  team: any[];
  setTeam: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function EquipeView({ team, setTeam }: EquipeViewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Atendente',
    status: 'Online'
  });

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { data, error } = await supabase
      .from('team')
      .insert([formData])
      .select();

    if (error) {
      console.error('Erro ao convidar membro:', error);
    } else if (data && data[0]) {
      setTeam(prev => [...prev, data[0]]);
      setIsModalOpen(false);
      setFormData({ name: '', email: '', role: 'Atendente', status: 'Online' });
    }
    setIsLoading(false);
  };

  return (
    <div className="p-6 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">Gestão de Equipe</h3>
          <p className="text-secondary text-sm">Gerencie operadores, supervisores e permissões de acesso.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:scale-105 transition-all"
        >
          <UserPlus size={18} />
          Convidar Membro
        </button>
      </div>

      <div className="bg-white border border-outline-variant rounded-2xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-outline-variant">
          {team.length > 0 ? team.map((member) => (
            <div key={member.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-container-low transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl overflow-hidden border border-outline-variant relative shrink-0 bg-surface-container-highest flex items-center justify-center">
                  {member.avatar ? (
                    <Image src={member.avatar} alt={member.name} fill className="object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <Users className="text-secondary" size={24} />
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-on-surface">{member.name}</h4>
                  <div className="flex items-center gap-2 text-xs text-secondary font-medium">
                    <Mail size={12} />
                    {member.email}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-6 md:gap-12">
                <div className="flex flex-col items-center md:items-start min-w-[100px]">
                  <span className="text-[10px] font-black text-secondary uppercase tracking-widest mb-1">Cargo</span>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-on-surface">
                    <Shield size={14} className="text-blue-500" />
                    {member.role}
                  </div>
                </div>

                <div className="flex flex-col items-center md:items-start min-w-[100px]">
                  <span className="text-[10px] font-black text-secondary uppercase tracking-widest mb-1">Status</span>
                  <div className={cn(
                    "flex items-center gap-1.5 text-xs font-bold px-2 py-1 rounded-full",
                    member.status === 'Online' ? "text-green-600 bg-green-100" : 
                    member.status === 'Offline' ? "text-secondary bg-surface-container-highest" : "text-orange-600 bg-orange-100"
                  )}>
                    {member.status === 'Online' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                    {member.status}
                  </div>
                </div>

                <button className="p-2 text-secondary hover:bg-surface-container rounded-lg transition-colors">
                  <MoreVertical size={18} />
                </button>
              </div>
            </div>
          )) : (
            <div className="p-12 text-center text-secondary italic">Nenhum membro na equipe ainda.</div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-primary/40 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden"
          >
            <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/50">
              <h3 className="text-lg font-bold">Convidar para a Equipe</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-surface-container rounded-xl transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleInvite} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-black text-secondary uppercase tracking-widest mb-2">Nome Completo</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="Ex: João Silva"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-secondary uppercase tracking-widest mb-2">E-mail Corporativo</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
                  <input 
                    required
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="joao@empresa.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-secondary uppercase tracking-widest mb-2">Cargo / Acesso</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
                  <select 
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full bg-surface-container-low border border-outline-variant rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none appearance-none transition-all cursor-pointer"
                  >
                    <option>Atendente</option>
                    <option>Supervisor</option>
                    <option>Gerente Comercial</option>
                    <option>Administrador</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 font-bold text-secondary hover:bg-surface-container rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 bg-primary text-white py-3 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                >
                  {isLoading ? 'Enviando...' : 'Convidar'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
