'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Search, UserRound, X, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const emptyPatient = {
  name: '',
  phone: '',
  email: '',
  cpf: '',
  birth_date: '',
  health_insurance: '',
  notes: '',
};

export default function PacientesView() {
  const [patients, setPatients] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [form, setForm] = useState(emptyPatient);

  const fetchPatients = async () => {
    const { data } = await supabase
      .from('patients')
      .select('*')
      .order('created_at', { ascending: false });

    setPatients(data || []);
  };

  useEffect(() => {
    fetchPatients();

    const channel = supabase
      .channel('patients-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'patients' }, fetchPatients)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const openCreate = () => {
    setSelectedPatient(null);
    setForm(emptyPatient);
    setShowModal(true);
  };

  const openEdit = (patient: any) => {
    setSelectedPatient(patient);
    setForm({
      name: patient.name || '',
      phone: patient.phone || '',
      email: patient.email || '',
      cpf: patient.cpf || '',
      birth_date: patient.birth_date || '',
      health_insurance: patient.health_insurance || '',
      notes: patient.notes || '',
    });
    setShowModal(true);
  };

  const savePatient = async () => {
    if (!form.name.trim()) {
      alert('Informe o nome do paciente.');
      return;
    }

    if (selectedPatient) {
      await supabase
        .from('patients')
        .update({ ...form, updated_at: new Date().toISOString() })
        .eq('id', selectedPatient.id);
    } else {
      await supabase
        .from('patients')
        .insert({ ...form, source: 'manual' });
    }

    setShowModal(false);
    fetchPatients();
  };

  const deletePatient = async () => {
    if (!selectedPatient) return;

    const ok = confirm(`Deseja excluir o paciente "${selectedPatient.name}"?`);
    if (!ok) return;

    await supabase.from('patients').delete().eq('id', selectedPatient.id);

    setShowModal(false);
    fetchPatients();
  };

  const filteredPatients = patients.filter((p) => {
    const term = search.toLowerCase();
    return (
      p.name?.toLowerCase().includes(term) ||
      p.phone?.toLowerCase().includes(term) ||
      p.email?.toLowerCase().includes(term) ||
      p.cpf?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">Pacientes</h3>
          <p className="text-secondary text-sm">
            Cadastre e gerencie os pacientes da clínica.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm"
        >
          <Plus size={18} />
          Novo Paciente
        </button>
      </div>

      <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b flex items-center gap-3">
          <Search size={18} className="text-secondary" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, telefone, e-mail ou CPF..."
            className="w-full outline-none text-sm"
          />
        </div>

        <div>
          {filteredPatients.length > 0 ? (
            filteredPatients.map((patient) => (
              <button
                key={patient.id}
                onClick={() => openEdit(patient)}
                className="w-full p-5 border-b flex items-center gap-4 hover:bg-surface-container-low text-left"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                  <UserRound size={20} />
                </div>

                <div className="flex-1">
                  <p className="font-bold text-on-surface">{patient.name}</p>
                  <p className="text-sm text-secondary">{patient.phone || 'Sem telefone'}</p>
                </div>

                <div className="hidden md:block text-right">
                  <p className="text-sm font-bold">{patient.health_insurance || 'Particular'}</p>
                  <p className="text-xs text-secondary">{patient.email || 'Sem e-mail'}</p>
                </div>
              </button>
            ))
          ) : (
            <div className="p-8 text-center text-secondary text-sm">
              Nenhum paciente encontrado.
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold">
                {selectedPatient ? 'Editar Paciente' : 'Novo Paciente'}
              </h3>

              <button onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nome do paciente"
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Telefone / WhatsApp"
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="E-mail"
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <input
                value={form.cpf}
                onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                placeholder="CPF"
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <input
                type="date"
                value={form.birth_date}
                onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <input
                value={form.health_insurance}
                onChange={(e) => setForm({ ...form, health_insurance: e.target.value })}
                placeholder="Convênio / Particular"
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Observações"
                className="w-full border rounded-xl px-4 py-3 text-sm min-h-24"
              />
            </div>

            <div className="flex justify-between gap-3 mt-6">
              {selectedPatient ? (
                <button
                  onClick={deletePatient}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-bold"
                >
                  <Trash2 size={16} />
                  Excluir
                </button>
              ) : <div />}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl border text-sm font-bold"
                >
                  Cancelar
                </button>

                <button
                  onClick={savePatient}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-bold"
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}