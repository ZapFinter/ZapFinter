'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Search, Stethoscope, X, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const emptyDoctor = {
  name: '',
  specialty: '',
  phone: '',
  email: '',
  color: '#2563eb',
  active: true,
};

export default function DoutoresView() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [form, setForm] = useState(emptyDoctor);

  const fetchDoctors = async () => {
    const { data } = await supabase
      .from('doctors')
      .select('*')
      .order('name');

    setDoctors(data || []);
  };

  useEffect(() => {
    fetchDoctors();

    const channel = supabase
      .channel('doctors-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'doctors' }, fetchDoctors)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const openCreate = () => {
    setSelectedDoctor(null);
    setForm(emptyDoctor);
    setShowModal(true);
  };

  const openEdit = (doctor: any) => {
    setSelectedDoctor(doctor);
    setForm({
      name: doctor.name || '',
      specialty: doctor.specialty || '',
      phone: doctor.phone || '',
      email: doctor.email || '',
      color: doctor.color || '#2563eb',
      active: doctor.active ?? true,
    });
    setShowModal(true);
  };

  const saveDoctor = async () => {
    if (!form.name.trim()) {
      alert('Informe o nome do doutor.');
      return;
    }

    if (selectedDoctor) {
      await supabase
        .from('doctors')
        .update({ ...form, updated_at: new Date().toISOString() })
        .eq('id', selectedDoctor.id);
    } else {
      await supabase.from('doctors').insert({
        ...form,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }

    setShowModal(false);
    fetchDoctors();
  };

  const deleteDoctor = async () => {
    if (!selectedDoctor) return;

    const ok = confirm(`Deseja excluir "${selectedDoctor.name}"?`);
    if (!ok) return;

    await supabase.from('doctors').delete().eq('id', selectedDoctor.id);

    setShowModal(false);
    fetchDoctors();
  };

  const filteredDoctors = doctors.filter((d) => {
    const term = search.toLowerCase();

    return (
      d.name?.toLowerCase().includes(term) ||
      d.specialty?.toLowerCase().includes(term) ||
      d.phone?.toLowerCase().includes(term) ||
      d.email?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">Doutores</h3>
          <p className="text-secondary text-sm">
            Cadastre médicos, especialidades e disponibilidade da clínica.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm"
        >
          <Plus size={18} />
          Novo Doutor
        </button>
      </div>

      <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b flex items-center gap-3">
          <Search size={18} className="text-secondary" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, especialidade, telefone ou e-mail..."
            className="w-full outline-none text-sm"
          />
        </div>

        <div>
          {filteredDoctors.length > 0 ? (
            filteredDoctors.map((doctor) => (
              <button
                key={doctor.id}
                onClick={() => openEdit(doctor)}
                className="w-full p-5 border-b flex items-center gap-4 hover:bg-surface-container-low text-left"
              >
                <div
                  className="w-11 h-11 rounded-xl text-white flex items-center justify-center font-bold"
                  style={{ backgroundColor: doctor.color || '#2563eb' }}
                >
                  <Stethoscope size={20} />
                </div>

                <div className="flex-1">
                  <p className="font-bold text-on-surface">{doctor.name}</p>
                  <p className="text-sm text-secondary">
                    {doctor.specialty || 'Sem especialidade'}
                  </p>
                </div>

                <div className="hidden md:block text-right">
                  <p className="text-sm font-bold">
                    {doctor.active ? 'Ativo' : 'Inativo'}
                  </p>
                  <p className="text-xs text-secondary">{doctor.email || 'Sem e-mail'}</p>
                </div>
              </button>
            ))
          ) : (
            <div className="p-8 text-center text-secondary text-sm">
              Nenhum doutor encontrado.
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold">
                {selectedDoctor ? 'Editar Doutor' : 'Novo Doutor'}
              </h3>

              <button onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3">
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nome do doutor"
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <input
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="Especialidade"
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Telefone"
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="E-mail"
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="w-14 h-11 rounded-xl border"
                />

                <span className="text-sm text-secondary">Cor na agenda</span>
              </div>

              <label className="flex items-center gap-3 text-sm font-bold">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Doutor ativo
              </label>
            </div>

            <div className="flex justify-between gap-3 mt-6">
              {selectedDoctor ? (
                <button
                  onClick={deleteDoctor}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-bold"
                >
                  <Trash2 size={16} />
                  Excluir
                </button>
              ) : (
                <div />
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl border text-sm font-bold"
                >
                  Cancelar
                </button>

                <button
                  onClick={saveDoctor}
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