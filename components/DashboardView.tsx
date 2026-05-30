'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  CalendarDays,
  Users,
  Stethoscope,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Clock,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { supabase } from '@/lib/supabase';

interface DashboardViewProps {
  contatos: any[];
  team: any[];
  chats: any[];
  messages: any[];
}

export default function DashboardView({ chats }: DashboardViewProps) {
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);

  const fetchClinicData = async () => {
    const { data: patientsData } = await supabase
      .from('patients')
      .select('*');

    const { data: doctorsData } = await supabase
      .from('doctors')
      .select('*');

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
    fetchClinicData();

    const channel = supabase
      .channel('dashboard-clinica-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'patients' }, fetchClinicData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'doctors' }, fetchClinicData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, fetchClinicData)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const today = new Date().toISOString().split('T')[0];

  const consultasHoje = appointments.filter(
    (a) => a.appointment_date === today && a.status !== 'cancelado'
  );

  const confirmadas = appointments.filter((a) => a.status === 'confirmado');
  const canceladas = appointments.filter((a) => a.status === 'cancelado');
  const finalizadas = appointments.filter((a) => a.status === 'finalizado');
  const emAtendimento = appointments.filter((a) => a.status === 'em_atendimento');

  const doutoresAtivos = doctors.filter((d) => d.active !== false);
  const conversasPendentes = chats.filter((c) => c.unread > 0).length;

  const stats = [
    {
      label: 'Consultas Hoje',
      value: consultasHoje.length.toLocaleString('pt-BR'),
      change: 'Agenda',
      icon: CalendarDays,
      color: 'text-primary',
      bg: 'bg-primary/10',
    },
    {
      label: 'Pacientes',
      value: patients.length.toLocaleString('pt-BR'),
      change: 'Cadastrados',
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-100',
    },
    {
      label: 'Doutores Ativos',
      value: doutoresAtivos.length.toLocaleString('pt-BR'),
      change: 'Equipe médica',
      icon: Stethoscope,
      color: 'text-green-600',
      bg: 'bg-green-100',
    },
    {
      label: 'Conversas Pendentes',
      value: conversasPendentes.toLocaleString('pt-BR'),
      change: 'WhatsApp',
      icon: MessageSquare,
      color: 'text-orange-600',
      bg: 'bg-orange-100',
    },
  ];

  const statusChartData = [
    {
      name: 'Agendado',
      quantidade: appointments.filter((a) => a.status === 'agendado').length,
    },
    {
      name: 'Confirmado',
      quantidade: confirmadas.length,
    },
    {
      name: 'Atendimento',
      quantidade: emAtendimento.length,
    },
    {
      name: 'Finalizado',
      quantidade: finalizadas.length,
    },
    {
      name: 'Cancelado',
      quantidade: canceladas.length,
    },
  ];

  const doctorChartData = doctors.map((doctor) => ({
    name: doctor.name,
    quantidade: appointments.filter((a) => a.doctor_id === doctor.id).length,
  }));

  const proximasConsultas = appointments
    .filter((a) => a.status !== 'cancelado')
    .slice(0, 6);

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
    <div className="p-6 md:p-8">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">
            Dashboard Clínico
          </h3>
          <p className="text-secondary text-sm">
            Métricas em tempo real da agenda, pacientes, doutores e WhatsApp.
          </p>
        </div>

        <div className="bg-white border border-outline-variant rounded-xl px-4 py-2 text-sm shadow-sm">
          <span className="font-bold text-on-surface">{confirmadas.length}</span>
          <span className="text-secondary"> confirmadas</span>
          <span className="mx-2 text-outline">•</span>
          <span className="font-bold text-on-surface">{canceladas.length}</span>
          <span className="text-secondary"> canceladas</span>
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
              <div
                className={cn(
                  'w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110',
                  stat.bg
                )}
              >
                <stat.icon size={22} className={stat.color} />
              </div>

              <span className="text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-widest bg-surface-container-highest text-secondary">
                {stat.change}
              </span>
            </div>

            <p className="text-secondary text-xs font-bold uppercase tracking-widest mb-1">
              {stat.label}
            </p>
            <h4 className="text-2xl font-black text-on-surface">
              {stat.value}
            </h4>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white border border-outline-variant rounded-2xl p-6 shadow-sm overflow-hidden">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold">
              Consultas por Status
            </h3>

            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-secondary">
              <Activity size={14} />
              Atualizado automaticamente
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                  }}
                />
                <Bar
                  dataKey="quantidade"
                  name="Consultas"
                  fill="#141c2c"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-outline-variant rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-low/30">
            <h3 className="text-lg font-bold">
              Próximas Consultas
            </h3>
            <Clock size={18} className="text-primary" />
          </div>

          <div className="flex-1 overflow-y-auto">
            {proximasConsultas.length > 0 ? (
              proximasConsultas.map((consulta) => (
                <div
                  key={consulta.id}
                  className="p-4 border-b border-outline-variant hover:bg-surface-container-low transition-all flex gap-4 items-start group"
                >
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex-shrink-0 flex items-center justify-center font-bold text-on-surface-variant group-hover:bg-primary/20 group-hover:text-primary transition-colors uppercase">
                    {consulta.patients?.name?.charAt(0) || 'P'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-0.5">
                      <h4 className="text-sm font-bold text-on-surface truncate">
                        {consulta.patients?.name || 'Paciente'}
                      </h4>

                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusClass(consulta.status)}`}>
                        {consulta.status}
                      </span>
                    </div>

                    <p className="text-xs text-secondary truncate">
                      {consulta.doctors?.name || 'Doutor não informado'}
                    </p>

                    <p className="text-xs font-bold text-primary mt-1">
                      {consulta.appointment_date} • {consulta.start_time}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-surface-container-low/20">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 size={24} />
                </div>
                <p className="text-sm font-bold text-secondary">
                  Nenhuma consulta próxima.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-lg font-bold">
            Consultas por Doutor
          </h3>

          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-secondary">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-primary rounded-full" />
              Agendamentos
            </div>
          </div>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={doctorChartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                contentStyle={{
                  borderRadius: '12px',
                  border: 'none',
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                }}
              />
              <Bar
                dataKey="quantidade"
                name="Consultas"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}