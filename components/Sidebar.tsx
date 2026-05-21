'use client';

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Columns3, 
  MessageSquare, 
  Tag, 
  GitBranch, 
  Cpu, 
  Users, 
  HelpCircle, 
  Settings, 
  Plus,
  Contact2,
  Menu,
  X,
  LogOut
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { supabase } from '@/lib/supabase';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'funil', label: 'Funil', icon: Columns3 },
    { id: 'contatos', label: 'Contatos', icon: Contact2 },
    { id: 'conversas', label: 'Conversas', icon: MessageSquare },
    { id: 'etiquetas', label: 'Etiquetas', icon: Tag },
    { id: 'automacao', label: 'Fluxos', icon: GitBranch },
    { id: 'ia', label: 'IA Config', icon: Cpu },
    { id: 'equipe', label: 'Equipe', icon: Users },
  ];

  const handleTabClick = (id: string) => {
    setActiveTab(id);
    if (isMobile) setIsOpen(false);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  return (
    <>
      {isMobile && (
        <div className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-outline-variant flex items-center justify-between px-4 z-[60]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary/20">Z</div>
            <h1 className="text-lg font-bold text-on-surface">ZapFinter</h1>
          </div>
          <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-secondary hover:bg-surface-container rounded-lg">
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      )}

      {isMobile && isOpen && <div className="fixed inset-0 bg-black/50 z-[55]" onClick={() => setIsOpen(false)} />}

      <nav className={cn(
        "w-64 h-full fixed left-0 top-0 bg-white border-r border-outline-variant flex flex-col py-6 z-50 transition-transform duration-300",
        isMobile && !isOpen && "-translate-x-full",
        isMobile && "h-screen"
      )}>
        <div className="px-6 mb-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary/20">Z</div>
          <div>
            <h1 className="text-lg font-bold text-on-surface leading-tight">ZapFinter</h1>
            <p className="text-xs text-secondary">Enterprise Suite</p>
          </div>
        </div>

        <div className="px-4 mb-6">
          <button className="w-full flex items-center justify-center gap-2 bg-primary text-white font-semibold rounded-lg py-2.5 px-4 hover:opacity-90 shadow-md shadow-primary/10">
            <Plus size={18} /> Nova Transmissão
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.id}>
                <button onClick={() => handleTabClick(item.id)} className={cn(
                  "w-full flex items-center gap-3 px-4 py-2.5 transition-all rounded-lg group",
                  activeTab === item.id ? "bg-primary/10 text-primary border-l-4 border-primary" : "text-secondary hover:bg-surface-container"
                )}>
                  <item.icon size={20} className={activeTab === item.id ? "fill-primary/20" : ""} />
                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto px-2 pt-4 border-t border-outline-variant">
          <ul className="space-y-1 text-secondary">
            <li><button className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-surface-container rounded-lg text-sm font-medium"><Settings size={20} />Configurações</button></li>
            <li><button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 text-red-600 rounded-lg text-sm font-bold"><LogOut size={20} />Sair do Sistema</button></li>
          </ul>
        </div>
      </nav>
    </>
  );
}
