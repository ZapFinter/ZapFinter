'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Search, 
  MoreVertical, 
  Trash2, 
  Tag as TagIcon,
  X,
  Palette
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';

interface Label {
  id: string;
  name: string;
  color: string;
  count: number;
}

const COLORS = [
  '#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', 
  '#ec4899', '#64748b', '#000000', '#f97316', '#06b6d4'
];

interface EtiquetasViewProps {
  etiquetas: Label[];
  setEtiquetas: React.Dispatch<React.SetStateAction<Label[]>>;
}

export default function EtiquetasView({ etiquetas, setEtiquetas }: EtiquetasViewProps) {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLabel, setEditingLabel] = useState<Label | null>(null);
  const [formData, setFormData] = useState({ name: '', color: COLORS[3] });
  const [isLoading, setIsLoading] = useState(false);

  const filteredLabels = etiquetas.filter(l => 
    l.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (editingLabel) {
      const { error } = await supabase
        .from('labels')
        .update({ name: formData.name, color: formData.color })
        .eq('id', editingLabel.id);

      if (error) {
        console.error('Erro ao editar etiqueta:', error);
      } else {
        setEtiquetas(prev => prev.map(l => l.id === editingLabel.id ? { ...l, ...formData } : l));
      }
    } else {
      const { data, error } = await supabase
        .from('labels')
        .insert([{ name: formData.name, color: formData.color }])
        .select();

      if (error) {
        console.error('Erro ao criar etiqueta:', error);
      } else if (data && data[0]) {
        setEtiquetas(prev => [...prev, { ...data[0], count: 0 }]);
      }
    }

    setIsModalOpen(false);
    setEditingLabel(null);
    setFormData({ name: '', color: COLORS[3] });
    setIsLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta etiqueta?')) {
      const { error } = await supabase.from('labels').delete().eq('id', id);
      if (error) {
        console.error('Erro ao excluir etiqueta:', error);
      } else {
        setEtiquetas(prev => prev.filter(l => l.id !== id));
      }
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h3 className="text-2xl font-bold text-on-surface mb-1">Central de Etiquetas</h3>
          <p className="text-secondary text-sm">Organize seus leads e conversas com categorias personalizadas.</p>
        </div>
        <button 
          onClick={() => {
            setEditingLabel(null);
            setFormData({ name: '', color: COLORS[3] });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:scale-105 transition-all"
        >
          <Plus size={18} />
          Nova Etiqueta
        </button>
      </div>

      <div className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
        <input 
          type="text" 
          placeholder="Pesquisar etiquetas..." 
          className="w-full bg-white border border-outline-variant rounded-xl pl-10 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredLabels.length > 0 ? filteredLabels.map((label) => (
          <motion.div 
            key={label.id}
            layoutId={label.id}
            className="bg-white border border-outline-variant p-5 rounded-2xl shadow-sm hover:shadow-md transition-all group relative"
          >
            <div className="flex justify-between items-start mb-4">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg"
                style={{ backgroundColor: label.color }}
              >
                <TagIcon size={20} />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => {
                    setEditingLabel(label);
                    setFormData({ name: label.name, color: label.color });
                    setIsModalOpen(true);
                  }}
                  className="p-2 text-secondary hover:bg-surface-container rounded-lg"
                >
                  <Palette size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(label.id)}
                  className="p-2 text-error hover:bg-error-container rounded-lg"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <h4 className="font-bold text-on-surface mb-1">{label.name}</h4>
            <p className="text-xs font-bold text-secondary uppercase tracking-widest">
              {label.count || 0} leads vinculados
            </p>
          </motion.div>
        )) : (
          <div className="col-span-full p-12 text-center text-secondary italic bg-white border border-dashed border-outline-variant rounded-2xl">
            Nenhuma etiqueta encontrada.
          </div>
        )}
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
              <h3 className="text-lg font-bold">
                {editingLabel ? 'Editar Etiqueta' : 'Nova Etiqueta'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-surface-container rounded-xl transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-6">
              <div>
                <label className="block text-xs font-black text-secondary uppercase tracking-widest mb-3">Nome da Etiqueta</label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-surface-container-low border border-outline-variant rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all font-bold"
                  placeholder="Ex: Lead Quente, Suporte, etc"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-secondary uppercase tracking-widest mb-3">Identidade Visual (Cor)</label>
                <div className="grid grid-cols-5 gap-3">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({...formData, color})}
                      className={cn(
                        "w-full aspect-square rounded-xl transition-all relative overflow-hidden",
                        formData.color === color ? "ring-4 ring-primary/20 scale-110 z-10" : "hover:scale-105"
                      )}
                      style={{ backgroundColor: color }}
                    >
                      {formData.color === color && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <CheckCircle2 size={16} className="text-white" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex gap-3">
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
                  {isLoading ? 'Salvando...' : editingLabel ? 'Atualizar' : 'Criar Etiqueta'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function CheckCircle2({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
