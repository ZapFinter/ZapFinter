'use client';

import React, { useEffect, useState } from 'react';

import {
  Calendar,
  Clock,
  Plus,
  UserRound,
  Stethoscope,
  X,
  Trash2,
  Pencil,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';

const emptyForm = {
  patient_id: '',
  doctor_id: '',
  appointment_date: new Date().toISOString().split('T')[0],
  start_time: '08:00',
  end_time: '08:30',
  status: 'agendado',
  type: 'consulta',
  notes: '',
};

const statusOptions = [
  { value: 'agendado', label: 'Agendado' },
  { value: 'confirmado', label: 'Confirmado' },
  { value: 'em_atendimento', label: 'Em atendimento' },
  { value: 'finalizado', label: 'Finalizado' },
  { value: 'cancelado', label: 'Cancelado' },
];

export default function AgendaClinicaView() {
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);

  const [showModal, setShowModal] = useState(false);

  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  const [form, setForm] = useState(emptyForm);

  const fetchData = async () => {
    const { data: patientsData } = await supabase
      .from('patients')
      .select('*')
      .order('name');

    const { data: doctorsData } = await supabase
      .from('doctors')
      .select('*')
      .order('name');

    const { data: appointmentsData } = await supabase
      .from('appointments')
      .select('*, patients(name, phone), doctors(name, specialty, color)')
      .order('appointment_date', { ascending: true })
      .order('start_time', { ascending: true });

    setPatients(patientsData || []);
    setDoctors(doctorsData || []);
    setAppointments(appointmentsData || []);
  };

  useEffect(() => {
    fetchData();

    const channel = supabase
      .channel('agenda-clinica-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'appointments' },
        fetchData
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'patients' },
        fetchData
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'doctors' },
        fetchData
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const openCreateModal = () => {
    setSelectedAppointment(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (appointment: any) => {
    setSelectedAppointment(appointment);

    setForm({
      patient_id: appointment.patient_id || '',
      doctor_id: appointment.doctor_id || '',
      appointment_date:
        appointment.appointment_date ||
        new Date().toISOString().split('T')[0],
      start_time: appointment.start_time || '08:00',
      end_time: appointment.end_time || '08:30',
      status: appointment.status || 'agendado',
      type: appointment.type || 'consulta',
      notes: appointment.notes || '',
    });

    setShowModal(true);
  };

  const saveAppointment = async () => {
    if (!form.patient_id || !form.doctor_id) {
      alert('Selecione paciente e doutor.');
      return;
    }

    if (selectedAppointment) {
      const { error } = await supabase
        .from('appointments')
        .update({
          ...form,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedAppointment.id);

      if (error) {
        console.error(error);
        alert('Erro ao atualizar consulta.');
        return;
      }
    } else {
      const { error } = await supabase.from('appointments').insert({
        ...form,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error(error);
        alert('Erro ao criar consulta.');
        return;
      }
    }

    setShowModal(false);
    setSelectedAppointment(null);
    fetchData();
  };

  const updateStatus = async (
    appointmentId: string,
    status: string
  ) => {
    await supabase
      .from('appointments')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', appointmentId);

    fetchData();
  };

  const cancelAppointment = async () => {
    if (!selectedAppointment) return;

    const ok = confirm('Deseja cancelar esta consulta?');

    if (!ok) return;

    await supabase
      .from('appointments')
      .update({
        status: 'cancelado',
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedAppointment.id);

    setShowModal(false);
    fetchData();
  };

  const deleteAppointment = async () => {
    if (!selectedAppointment) return;

    const ok = confirm(
      'Deseja excluir definitivamente esta consulta?'
    );

    if (!ok) return;

    await supabase
      .from('appointments')
      .delete()
      .eq('id', selectedAppointment.id);

    setShowModal(false);
    fetchData();
  };

  const today = new Date().toISOString().split('T')[0];

  const todayAppointments = appointments.filter(
    (a) =>
      a.appointment_date === today &&
      a.status !== 'cancelado'
  );

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'confirmado':
        return 'bg-blue-100 text-blue-700';

      case 'em_atendimento':
        return 'bg-orange-100 text-orange-700';

      case 'finalizado':
        return 'bg-green-100 text-green-700';

      case 'cancelado':
        return 'bg-red-100 text-red-700';

      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">
            Agenda da Clínica
          </h3>

          <p className="text-secondary text-sm">
            Gerencie consultas, pacientes e doutores.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm"
        >
          <Plus size={18} />
          Novo Agendamento
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border rounded-2xl p-6 shadow-sm">
          <UserRound className="text-primary mb-3" />

          <p className="text-secondary text-xs font-bold uppercase">
            Pacientes
          </p>

          <h4 className="text-2xl font-black">
            {patients.length}
          </h4>
        </div>

        <div className="bg-white border rounded-2xl p-6 shadow-sm">
          <Stethoscope className="text-green-600 mb-3" />

          <p className="text-secondary text-xs font-bold uppercase">
            Doutores
          </p>

          <h4 className="text-2xl font-black">
            {doctors.length}
          </h4>
        </div>

        <div className="bg-white border rounded-2xl p-6 shadow-sm">
          <Calendar className="text-orange-600 mb-3" />

          <p className="text-secondary text-xs font-bold uppercase">
            Consultas Hoje
          </p>

          <h4 className="text-2xl font-black">
            {todayAppointments.length}
          </h4>
        </div>
      </div>

      <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b">
          <h4 className="font-bold">
            Próximos Agendamentos
          </h4>
        </div>

        <div>
          {appointments.length > 0 ? (
            appointments.map((item) => (
              <div
                key={item.id}
                className="p-5 border-b flex flex-col md:flex-row md:items-center md:justify-between gap-3 hover:bg-surface-container-low"
              >
                <div>
                  <p className="font-bold">
                    {item.patients?.name ||
                      'Paciente não informado'}
                  </p>

                  <p className="text-sm text-secondary">
                    {item.patients?.phone}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-bold">
                    {item.doctors?.name ||
                      'Doutor não informado'}
                  </p>

                  <p className="text-xs text-secondary">
                    {item.doctors?.specialty}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Calendar size={16} />
                  {item.appointment_date}
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Clock size={16} />
                  {item.start_time} - {item.end_time}
                </div>

                <select
                  value={item.status}
                  onChange={(e) =>
                    updateStatus(item.id, e.target.value)
                  }
                  className={`text-xs font-bold px-3 py-1 rounded-full border-0 outline-none ${getStatusClass(
                    item.status
                  )}`}
                >
                  {statusOptions.map((status) => (
                    <option
                      key={status.value}
                      value={status.value}
                    >
                      {status.label}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => openEditModal(item)}
                  className="flex items-center gap-2 text-xs font-bold text-primary border px-3 py-2 rounded-xl hover:bg-primary/5"
                >
                  <Pencil size={14} />
                  Editar
                </button>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-secondary text-sm">
              Nenhum agendamento encontrado.
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold">
                {selectedAppointment
                  ? 'Editar Agendamento'
                  : 'Novo Agendamento'}
              </h3>

              <button
                onClick={() => setShowModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3">

              <div className="relative">
                <input
                  value={
                    patients.find(
                      (p) => p.id === form.patient_id
                    )?.name || form.patient_id
                  }
                  onChange={(e) => {
                    setForm({
                      ...form,
                      patient_id: e.target.value,
                    });
                  }}
                  placeholder="Digite o nome do paciente"
                  className="w-full border rounded-xl px-4 py-3 text-sm"
                />

                {form.patient_id &&
                  !patients.find(
                    (p) => p.id === form.patient_id
                  ) && (
                    <div className="absolute z-50 mt-1 w-full bg-white border rounded-xl shadow-lg max-h-52 overflow-y-auto">
                      {patients
                        .filter((p) =>
                          p.name
                            ?.toLowerCase()
                            .includes(
                              form.patient_id.toLowerCase()
                            )
                        )
                        .map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                patient_id: p.id,
                              })
                            }
                            className="w-full text-left px-4 py-3 hover:bg-surface-container-low border-b last:border-b-0"
                          >
                            <p className="font-bold text-sm">
                              {p.name}
                            </p>

                            <p className="text-xs text-secondary">
                              {p.phone || 'Sem telefone'}
                            </p>
                          </button>
                        ))}
                    </div>
                  )}
              </div>

              <select
                value={form.doctor_id}
                onChange={(e) =>
                  setForm({
                    ...form,
                    doctor_id: e.target.value,
                  })
                }
                className="w-full border rounded-xl px-4 py-3 text-sm"
              >
                <option value="">
                  Selecione o doutor
                </option>

                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} - {d.specialty}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={form.appointment_date}
                onChange={(e) =>
                  setForm({
                    ...form,
                    appointment_date: e.target.value,
                  })
                }
                className="w-full border rounded-xl px-4 py-3 text-sm"
              />

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="time"
                  value={form.start_time}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      start_time: e.target.value,
                    })
                  }
                  className="w-full border rounded-xl px-4 py-3 text-sm"
                />

                <input
                  type="time"
                  value={form.end_time}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      end_time: e.target.value,
                    })
                  }
                  className="w-full border rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value,
                  })
                }
                className="w-full border rounded-xl px-4 py-3 text-sm"
              >
                {statusOptions.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </option>
                ))}
              </select>

              <textarea
                value={form.notes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notes: e.target.value,
                  })
                }
                placeholder="Observações"
                className="w-full border rounded-xl px-4 py-3 text-sm min-h-24"
              />
            </div>

            <div className="flex justify-between gap-3 mt-6">
              {selectedAppointment ? (
                <div className="flex gap-2">
                  <button
                    onClick={cancelAppointment}
                    className="px-4 py-2.5 rounded-xl border border-orange-200 text-orange-600 text-sm font-bold"
                  >
                    Cancelar
                  </button>

                  <button
                    onClick={deleteAppointment}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-bold"
                  >
                    <Trash2 size={16} />
                    Excluir
                  </button>
                </div>
              ) : (
                <div />
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl border text-sm font-bold"
                >
                  Fechar
                </button>

                <button
                  onClick={saveAppointment}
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