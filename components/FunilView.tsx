'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { MoreVertical, Plus, Clock, DollarSign, X, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';

const stages = [
  { id: 'novo_lead', title: 'Novos Leads', color: 'bg-blue-500' },
  { id: 'em_atendimento', title: 'Em Atendimento', color: 'bg-orange-500' },
  { id: 'proposta_enviada', title: 'Proposta Enviada', color: 'bg-purple-500' },
  { id: 'fechado', title: 'Fechado', color: 'bg-green-500' },
  { id: 'perdido', title: 'Perdido', color: 'bg-red-500' },
];

const emptyLead = {
  name: '',
  phone: '',
  email: '',
  value: '',
  responsible: '',
  notes: '',
};

export default function FunilView() {
  const [leads, setLeads] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [newLead, setNewLead] = useState(emptyLead);
  const [editLead, setEditLead] = useState(emptyLead);

  const fetchLeads = async () => {
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) setLeads(data);
  };

  useEffect(() => {
    fetchLeads();

    const channel = supabase
      .channel('leads-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, fetchLeads)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const changeStatus = async (leadId: string, status: string) => {
    await supabase
      .from('leads')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', leadId);

    fetchLeads();
  };

  const createLead = async () => {
    if (!newLead.name.trim()) {
      alert('Informe o nome do lead.');
      return;
    }

    const { error } = await supabase.from('leads').insert({
      ...newLead,
      value: Number(newLead.value || 0),
      status: 'novo_lead',
      source: 'manual',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    if (error) {
      alert('Erro ao criar lead.');
      console.error(error);
      return;
    }

    setNewLead(emptyLead);
    setShowModal(false);
    fetchLeads();
  };

  const openEditModal = (card: any) => {
    setSelectedLead(card);
    setEditLead({
      name: card.name || '',
      phone: card.phone || '',
      email: card.email || '',
      value: card.value || '',
      responsible: card.responsible || '',
      notes: card.notes || '',
    });
    setShowEditModal(true);
  };

  const updateLead = async () => {
    if (!selectedLead) return;

    if (!editLead.name.trim()) {
      alert('Informe o nome do lead.');
      return;
    }

    const { error } = await supabase
      .from('leads')
      .update({
        ...editLead,
        value: Number(editLead.value || 0),
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedLead.id);

    if (error) {
      alert('Erro ao atualizar lead.');
      console.error(error);
      return;
    }

    setShowEditModal(false);
    setSelectedLead(null);
    fetchLeads();
  };

  const deleteLead = async () => {
    if (!selectedLead) return;

    const confirmed = confirm(`Deseja excluir o lead "${selectedLead.name}"?`);
    if (!confirmed) return;

    const { error } = await supabase
      .from('leads')
      .delete()
      .eq('id', selectedLead.id);

    if (error) {
      alert('Erro ao excluir lead.');
      console.error(error);
      return;
    }

    setShowEditModal(false);
    setSelectedLead(null);
    fetchLeads();
  };

  const LeadForm = ({ type }: { type: 'create' | 'edit' }) => {
    const data = type === 'create' ? newLead : editLead;
    const setData = type === 'create' ? setNewLead : setEditLead;

    return (
      <div className="space-y-3">
        <input
          value={data.name}
          onChange={(e) => setData({ ...data, name: e.target.value })}
          placeholder="Nome do cliente"
          className="w-full border rounded-xl px-4 py-3 text-sm"
        />

        <input
          value={data.phone}
          onChange={(e) => setData({ ...data, phone: e.target.value })}
          placeholder="Telefone"
          className="w-full border rounded-xl px-4 py-3 text-sm"
        />

        <input
          value={data.email}
          onChange={(e) => setData({ ...data, email: e.target.value })}
          placeholder="E-mail"
          className="w-full border rounded-xl px-4 py-3 text-sm"
        />

        <input
          value={data.value}
          onChange={(e) => setData({ ...data, value: e.target.value })}
          placeholder="Valor da oportunidade"
          type="number"
          className="w-full border rounded-xl px-4 py-3 text-sm"
        />

        <input
          value={data.responsible}
          onChange={(e) => setData({ ...data, responsible: e.target.value })}
          placeholder="Responsável"
          className="w-full border rounded-xl px-4 py-3 text-sm"
        />

        <textarea
          value={data.notes}
          onChange={(e) => setData({ ...data, notes: e.target.value })}
          placeholder="Observações"
          className="w-full border rounded-xl px-4 py-3 text-sm min-h-24"
        />
      </div>
    );
  };

  return (
    <div className="p-6 md:p-8 h-full flex flex-col overflow-hidden">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">Funil de Vendas</h3>
          <p className="text-secondary text-sm">
            Visualize e gerencie o progresso das suas oportunidades.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all hover:scale-105"
        >
          <Plus size={18} />
          Novo Card
        </button>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-on-surface">Novo Lead</h3>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-lg hover:bg-surface-container">
                <X size={20} />
              </button>
            </div>

            <LeadForm type="create" />

            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl border text-sm font-bold">
                Cancelar
              </button>

              <button onClick={createLead} className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold">
                Salvar Lead
              </button>
            </div>
          </div>
        </div>
      )}

      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-on-surface">Editar Lead</h3>
              <button onClick={() => setShowEditModal(false)} className="p-2 rounded-lg hover:bg-surface-container">
                <X size={20} />
              </button>
            </div>

            <LeadForm type="edit" />

            <div className="flex justify-between gap-3 mt-6">
              <button
                onClick={deleteLead}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-bold"
              >
                <Trash2 size={16} />
                Excluir
              </button>

              <div className="flex gap-3">
                <button onClick={() => setShowEditModal(false)} className="px-5 py-2.5 rounded-xl border text-sm font-bold">
                  Cancelar
                </button>

                <button onClick={updateLead} className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold">
                  Salvar Alterações
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-x-auto custom-scrollbar">
        <div className="flex h-full gap-6 min-w-[1200px] pb-4">
          {stages.map((stage) => {
            const cards = leads.filter((lead) => lead.status === stage.id);

            return (
              <div key={stage.id} className="w-80 flex flex-col shrink-0">
                <div className="flex items-center justify-between mb-4 px-2 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className={cn('w-2 h-6 rounded-full', stage.color)} />
                    <h4 className="font-bold text-on-surface uppercase tracking-tight text-sm">
                      {stage.title}
                    </h4>
                    <span className="bg-surface-container-highest text-secondary text-[10px] font-black px-2 py-0.5 rounded-full">
                      {cards.length}
                    </span>
                  </div>

                  <button className="text-secondary hover:bg-surface-container p-1 rounded-lg">
                    <MoreVertical size={16} />
                  </button>
                </div>

                <div className="flex-1 bg-surface-container-low/40 rounded-2xl p-3 space-y-3 overflow-y-auto custom-scrollbar border border-outline-variant/30">
                  {cards.map((card) => (
                    <motion.div
                      key={card.id}
                      layoutId={card.id}
                      className="bg-white p-4 rounded-xl border border-outline-variant shadow-sm hover:shadow-md transition-all group"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h5 className="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">
                            {card.name}
                          </h5>
                          <p className="text-xs text-secondary mt-1">{card.phone}</p>
                        </div>

                        <button
                          onClick={() => openEditModal(card)}
                          className="text-outline hover:text-on-surface transition-colors"
                        >
                          <MoreVertical size={14} />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-xs font-bold text-on-surface mb-3">
                        <DollarSign size={14} className="text-green-500" />
                        R$ {Number(card.value || 0).toLocaleString('pt-BR')}
                      </div>

                      <p className="text-xs text-secondary mb-4 line-clamp-2">
                        {card.notes || 'Sem observação'}
                      </p>

                      <div className="flex items-center justify-between pt-3 border-t border-outline-variant/50">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-secondary uppercase tracking-widest">
                          <Clock size={12} />
                          {card.source || 'manual'}
                        </div>

                        <select
                          value={card.status}
                          onChange={(e) => changeStatus(card.id, e.target.value)}
                          className="text-xs border rounded-lg px-2 py-1 bg-white"
                        >
                          {stages.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </motion.div>
                  ))}

                  {cards.length === 0 && (
                    <div className="h-20 border-2 border-dashed border-outline-variant/30 rounded-xl flex items-center justify-center text-secondary text-xs italic">
                      Vazio
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}