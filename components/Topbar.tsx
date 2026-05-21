import React from 'react';
import { Search, Bell, Settings, User } from 'lucide-react';

interface TopbarProps {
  title: string;
}

export default function Topbar({ title }: TopbarProps) {
  return (
    <header className="h-16 w-full flex items-center justify-between px-4 md:px-6 bg-white/80 backdrop-blur-md border-b border-outline-variant sticky top-0 z-40">
      <div className="flex items-center gap-4 shrink-0">
        <h2 className="text-lg md:text-xl font-bold tracking-tight text-on-surface truncate max-w-[150px] md:max-w-none">{title}</h2>
      </div>

      <div className="hidden lg:flex flex-1 max-w-md mx-8">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={18} />
          <input 
            type="text" 
            placeholder="Pesquisar em todo o painel..." 
            className="w-full bg-surface-container-low border border-outline-variant rounded-full pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary outline-none transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <button className="p-2 text-secondary hover:bg-surface-container rounded-full transition-all relative">
          <Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-white"></span>
        </button>
        <button className="p-2 text-secondary hover:bg-surface-container rounded-full transition-all">
          <Settings size={20} />
        </button>
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs ring-2 ring-white">
          AD
        </div>
      </div>
    </header>
  );
}
