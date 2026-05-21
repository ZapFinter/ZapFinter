'use client';

import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Trash2,
  Edit2,
  Mail, 
  Phone, 
  Calendar,
  UserPlus,
  Download,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

interface Contato {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'Lead' | 'Cliente' | 'Oportunidade' | 'Perdido';
  lastActivity: string;
  avatar?: string;
  createdAt: number;
}

const INITIAL_CONTATOS: Contato[] = [
  { id: '1', name: 'Ricardo Alencar', email: 'ricardo@empresa.com', phone: '(11) 98765-4321', status: 'Oportunidade', lastActivity: '2h atrás', avatar: 'https://picsum.photos/seed/p1/100/100', createdAt: Date.now() - 7200000 },
  { id: '2', name: 'Juliana Paes', email: 'juliana.p@gmail.com', phone: '(21) 99821-4433', status: 'Cliente', lastActivity: '1 dia atrás', avatar: 'https://picsum.photos/seed/p2/100/100', createdAt: Date.now() - 86400000 },
  { id: '3', name: 'Marcos Vinicius', email: 'marcos.v@tech.br', phone: '(41) 99123-5566', status: 'Lead', lastActivity: '15m atrás', avatar: 'https://picsum.photos/seed/p3/100/100', createdAt: Date.now() - 900000 },
  { id: '4', name: 'Ana Beatriz', email: 'anab@consultoria.com', phone: '(31) 98877-6655', status: 'Oportunidade', lastActivity: '3 dias atrás', avatar: 'https://picsum.photos/seed/p4/100/100', createdAt: Date.now() - 259200000 },
  { id: '5', name: 'Felipe Duarte', email: 'felipe@vendas.com', phone: '(11) 97766-5544', status: 'Perdido', lastActivity: '1 semana atrás', avatar: 'https://picsum.photos/seed/p5/100/100', createdAt: Date.now() - 604800000 },
];

interface ContatosViewProps {
  sharedContatos: Contato[];
  setSharedContatos: (contatos: Contato[]) => void;
}

export default function ContatosView({ sharedContatos, setSharedContatos }: ContatosViewProps) {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [contactToDelete, setContactToDelete] = useState<string | null>(null);
  const [editingContato, setEditingContato] = useState<Contato | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', status: 'Lead' as Contato['status'] });
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [filterStatus, setFilterStatus] = useState<Contato['status'] | 'Todos'>('Todos');
  const [isLoading, setIsLoading] = useState(false);

  // Inicializar dados do Supabase
  React.useEffect(() => {
    const fetchContatos = async () => {
      setIsLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setSharedContatos(INITIAL_CONTATOS);
        setIsLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar contatos:', error);
        setSharedContatos(INITIAL_CONTATOS);
      } else if (data && data.length > 0) {
        const mappedContatos: Contato[] = data.map(item => ({
          id: item.id,
          name: item.name,
          email: item.email || '',
          phone: item.phone || '',
          status: item.status as Contato['status'],
          lastActivity: 'Recentemente',
          avatar: item.avatar_url || `https://picsum.photos/seed/${item.id}/100/100`,
          createdAt: new Date(item.created_at).getTime()
        }));
        setSharedContatos(mappedContatos);
      } else {
        setSharedContatos(INITIAL_CONTATOS);
      }
      setIsLoading(false);
    };

    fetchContatos();
  }, [setSharedContatos]);

  const filteredContatos = sharedContatos
    .filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.email.toLowerCase().includes(search.toLowerCase()) || 
                          c.phone.includes(search);
      const matchesFilter = filterStatus === 'Todos' || c.status === filterStatus;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      return sortOrder === 'desc' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt;
    });

  const handleOpenModal = (contato?: Contato) => {
    if (contato) {
      setEditingContato(contato);
      setFormData({ name: contato.name, email: contato.email, phone: contato.phone, status: contato.status });
    } else {
      setEditingContato(null);
      setFormData({ name: '', email: '', phone: '', status: 'Lead' });
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    setIsLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      // Fallback for demo if not logged in
      if (editingContato) {
        setSharedContatos(sharedContatos.map(c => c.id === editingContato.id ? { ...c, ...formData } : c));
      } else {
        const newContato: Contato = {
          id: Math.random().toString(36).substr(2, 9),
          ...formData,
          lastActivity: 'Agora',
          avatar: `https://picsum.photos/seed/${Math.random()}/100/100`,
          createdAt: Date.now()
        };
        setSharedContatos([newContato, ...sharedContatos]);
      }
      setIsModalOpen(false);
      setIsLoading(false);
      return;
    }

    if (editingContato) {
      const { error } = await supabase
        .from('contacts')
        .update({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          status: formData.status,
        })
        .eq('id', editingContato.id);

      if (error) {
        console.error('Erro ao editar contato:', error);
      } else {
        setSharedContatos(sharedContatos.map(c => c.id === editingContato.id ? { ...c, ...formData } : c));
      }
    } else {
      const { data, error } = await supabase
        .from('contacts')
        .insert([{
          user_id: session.user.id,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          status: formData.status,
          avatar_url: `https://picsum.photos/seed/${Math.random()}/100/100`
        }])
        .select();

      if (error) {
        console.error('Erro ao salvar contato:', error);
      } else if (data && data[0]) {
        const newContato: Contato = {
          id: data[0].id,
          name: data[0].name,
          email: data[0].email || '',
          phone: data[0].phone || '',
          status: data[0].status as Contato['status'],
          lastActivity: 'Agora',
          avatar: data[0].avatar_url,
          createdAt: new Date(data[0].created_at).getTime()
        };
        setSharedContatos([newContato, ...sharedContatos]);
      }
    }
    setIsLoading(false);
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    setContactToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (contactToDelete) {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        const { error } = await supabase
          .from('contacts')
          .delete()
          .eq('id', contactToDelete);
        
        if (error) {
          console.error('Erro ao excluir contato:', error);
        } else {
          setSharedContatos(sharedContatos.filter(c => c.id !== contactToDelete));
        }
      } else {
        // Local delete for demo
        setSharedContatos(sharedContatos.filter(c => c.id !== contactToDelete));
      }
      
      setIsDeleteDialogOpen(false);
      setContactToDelete(null);
    }
  };

  const statusColors = {
    Lead: 'bg-blue-100 text-blue-600 border-blue-200',
    Cliente: 'bg-green-100 text-green-600 border-green-200',
    Oportunidade: 'bg-orange-100 text-orange-600 border-orange-200',
    Perdido: 'bg-gray-100 text-gray-400 border-gray-200',
  };

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-on-surface">Gestão de Contatos</h2>
          <p className="text-sm text-secondary">Crie, edite e acompanhe sua base de leads e clientes.</p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button 
            onClick={() => handleOpenModal()}
            className="flex-1 md:flex-none bg-primary text-white px-6 py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:opacity-90 transition-all"
          >
            <UserPlus size={18} /> Novo Contato
          </button>
        </div>
      </div>

      <div className="bg-white border border-outline-variant rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-outline-variant flex flex-col md:flex-row gap-4 items-center justify-between bg-surface-container-low/30">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
            <input 
              type="text" 
              placeholder="Buscar..." 
              className="w-full bg-white border border-outline-variant rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary outline-none transition-all shadow-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 border border-outline-variant rounded-lg text-xs font-bold text-secondary bg-white outline-none"
            >
              <option value="Todos">Status: Todos</option>
              <option value="Lead">Lead</option>
              <option value="Oportunidade">Oportunidade</option>
              <option value="Cliente">Cliente</option>
              <option value="Perdido">Perdido</option>
            </select>
            <button 
              onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
              className="px-3 py-2 border border-outline-variant rounded-lg text-xs font-bold text-secondary hover:bg-white"
            >
              Data: {sortOrder === 'desc' ? 'Decrescente' : 'Crescente'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-container-low/50 border-b border-outline-variant text-[10px] font-black uppercase tracking-widest text-secondary">
                <th className="px-6 py-4">Contato</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Telefone</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredContatos.map((contato) => (
                <tr key={contato.id} className="hover:bg-surface-container-low/30 transition-all group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full overflow-hidden border relative">
                        <Image src={contato.avatar || ''} alt={contato.name} fill className="object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-on-surface">{contato.name}</div>
                        <div className="text-xs text-secondary">{contato.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={cn("px-3 py-1 rounded-full text-[10px] font-bold border", statusColors[contato.status])}>
                      {contato.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm tracking-tight text-on-surface-variant font-medium">
                    {contato.phone}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-1 md:gap-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); handleOpenModal(contato); }} className="p-2 text-primary hover:bg-primary/10 rounded-lg" title="Editar"><Edit2 size={16} /></button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(contato.id); }} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" title="Excluir"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Re-implementation remains similar to previous turn but truncated for brevity in thought */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
               <h3 className="text-xl font-bold mb-4">{editingContato ? 'Editar' : 'Novo'} Contato</h3>
               <div className="space-y-4">
                 <input type="text" placeholder="Nome" className="w-full border rounded-lg p-2" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                 <input type="email" placeholder="Email" className="w-full border rounded-lg p-2" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                 <input type="text" placeholder="Telefone" className="w-full border rounded-lg p-2" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                 <select className="w-full border rounded-lg p-2" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})}>
                   <option value="Lead">Lead</option>
                   <option value="Oportunidade">Oportunidade</option>
                   <option value="Cliente">Cliente</option>
                   <option value="Perdido">Perdido</option>
                 </select>
               </div>
               <div className="mt-6 flex justify-end gap-3">
                 <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded-lg font-bold">Cancelar</button>
                 <button onClick={handleSave} className="px-4 py-2 bg-primary text-white rounded-lg font-bold">Salvar</button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isDeleteDialogOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsDeleteDialogOpen(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 text-center">
              <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={32} /></div>
              <h3 className="text-lg font-bold mb-2">Excluir?</h3>
              <p className="text-sm text-secondary mb-6">Esta ação não pode ser desfeita.</p>
              <div className="flex gap-3">
                <button onClick={() => setIsDeleteDialogOpen(false)} className="flex-1 px-4 py-2 border rounded-lg font-bold">Não</button>
                <button onClick={confirmDelete} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-bold">Excluir</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
