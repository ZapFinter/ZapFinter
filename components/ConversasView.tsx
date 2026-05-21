'use client';

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Smile, 
  Paperclip, 
  Send, 
  Phone, 
  Video,
  ChevronLeft,
  CheckCheck,
  Tag as TagIcon,
  MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { format } from 'date-fns';
import { supabase } from '@/lib/supabase';

interface ConversasViewProps {
  chats: any[];
  setChats: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function ConversasView({ chats, setChats }: ConversasViewProps) {
  const [selectedChatId, setSelectedChatId] = useState<string | null>(chats[0]?.id || null);
  const [msgInput, setMsgInput] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);

  const currentChat = chats.find(c => c.id === selectedChatId);

  useEffect(() => {
    if (!selectedChatId) return;

    const fetchMessages = async () => {
      setLoadingMsgs(true);
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', selectedChatId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Erro ao buscar mensagens:', error);
      } else {
        setMessages(data || []);
      }
      setLoadingMsgs(false);
    };

    fetchMessages();

    // Subscribe to messages
    const channel = supabase.channel(`chat_${selectedChatId}`)
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'messages', 
        filter: `chat_id=eq.${selectedChatId}` 
      }, payload => {
        setMessages(prev => [...prev, payload.new]);
      }).subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [selectedChatId]);

  const handleSendMessage = async () => {
    if (!msgInput.trim() || !selectedChatId) return;

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const newMessage = {
      chat_id: selectedChatId,
      user_id: session.user.id,
      text: msgInput,
      sender: 'me',
      created_at: new Date().toISOString()
    };

    const tempId = Math.random().toString();
    setMessages(prev => [...prev, { ...newMessage, id: tempId }]);
    const currentInput = msgInput;
    setMsgInput('');

    const { error } = await supabase.from('messages').insert([newMessage]);
    if (error) {
      console.error('Erro ao enviar mensagem:', error);
      setMessages(prev => prev.filter(m => m.id !== tempId));
      setMsgInput(currentInput);
    } else {
      // Update lastMsg in chat
      await supabase.from('chats').update({ 
        lastMsg: currentInput, 
        updated_at: new Date().toISOString(),
        unread: 0 // Reset unread when responding
      }).eq('id', selectedChatId);
    }
  };

  return (
    <div className="h-full flex overflow-hidden bg-white">
      {/* Chats List */}
      <div className={cn(
        "w-full md:w-80 lg:w-96 border-r border-outline-variant flex flex-col shrink-0 transition-all",
        selectedChatId && "hidden md:flex"
      )}>
        <div className="p-4 border-b border-outline-variant shrink-0">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Conversas</h2>
            <button className="p-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-all">
              <Plus size={20} />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={16} />
            <input 
              type="text" 
              placeholder="Buscar chats..." 
              className="w-full bg-surface-container-low border border-outline-variant rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {chats.length > 0 ? chats.map((chat) => (
            <div 
              key={chat.id} 
              onClick={() => setSelectedChatId(chat.id)}
              className={cn(
                "p-4 flex gap-3 cursor-pointer transition-all border-b border-outline-variant/30 relative group",
                selectedChatId === chat.id ? "bg-primary/5" : "hover:bg-surface-container-low"
              )}
            >
              {selectedChatId === chat.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />}
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-2xl overflow-hidden border border-outline-variant relative bg-surface-container-highest flex items-center justify-center font-bold text-secondary">
                  {chat.avatar_url ? (
                    <Image src={chat.avatar_url} alt={chat.name} fill className="object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span>{chat.name.charAt(0)}</span>
                  )}
                </div>
                {chat.online && <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white shadow-sm" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <h4 className="text-sm font-bold text-on-surface truncate pr-2">{chat.name}</h4>
                  <span className={cn("text-[10px] whitespace-nowrap", chat.unread > 0 ? "text-primary font-bold" : "text-secondary")}>
                    {chat.updated_at ? format(new Date(chat.updated_at), 'HH:mm') : ''}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <p className={cn(
                    "text-xs truncate",
                    chat.unread > 0 ? "text-on-surface font-semibold" : "text-secondary"
                  )}>
                    {chat.lastMsg || 'Nenhuma mensagem'}
                  </p>
                  {chat.unread > 0 && (
                    <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {chat.unread}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )) : (
            <div className="p-12 text-center text-secondary italic">Nenhuma conversa encontrada.</div>
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className={cn(
        "flex-1 flex flex-col transition-all overflow-hidden",
        !selectedChatId && "hidden md:flex items-center justify-center bg-surface-container-low/20"
      )}>
        {selectedChatId && currentChat ? (
          <>
            {/* Chat Header */}
            <header className="h-16 px-4 border-b border-outline-variant flex items-center justify-between shrink-0 bg-white/80 backdrop-blur-md z-10">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSelectedChatId(null)}
                  className="md:hidden p-2 -ml-2 text-secondary hover:bg-surface-container rounded-lg"
                >
                  <ChevronLeft size={20} />
                </button>
                <div className="w-10 h-10 rounded-xl overflow-hidden border border-outline-variant relative bg-surface-container-highest flex items-center justify-center font-bold text-secondary">
                  {currentChat.avatar_url ? (
                    <Image src={currentChat.avatar_url} alt={currentChat.name} fill className="object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span>{currentChat.name.charAt(0)}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-on-surface">{currentChat.name}</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                 <button className="p-2 text-secondary hover:bg-surface-container rounded-lg"><Phone size={18} /></button>
                 <button className="p-2 text-secondary hover:bg-surface-container rounded-lg"><Video size={18} /></button>
                 <button className="p-2 text-secondary hover:bg-surface-container rounded-lg"><TagIcon size={18} /></button>
                 <button className="p-2 text-secondary hover:bg-surface-container rounded-lg"><MoreVertical size={18} /></button>
              </div>
            </header>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-surface-container-low/10">
              <div className="flex justify-center mb-6">
                <span className="text-[10px] font-black uppercase tracking-widest text-secondary px-3 py-1 bg-surface-container-highest rounded-full">
                  Chat Iniciado
                </span>
              </div>
              
              {loadingMsgs ? (
                <div className="flex justify-center p-4 italic text-secondary text-sm">Carregando mensagens...</div>
              ) : messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={cn(
                    "flex flex-col max-w-[80%] md:max-w-[70%]",
                    msg.sender === 'me' ? "ml-auto items-end" : "items-start"
                  )}
                >
                  <div className={cn(
                    "px-4 py-3 rounded-2xl text-sm shadow-sm",
                    msg.sender === 'me' 
                      ? "bg-primary text-white rounded-tr-none" 
                      : "bg-white border border-outline-variant text-on-surface rounded-tl-none"
                  )}>
                    {msg.text}
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-secondary font-medium px-1">
                    {msg.created_at ? format(new Date(msg.created_at), 'HH:mm') : ''}
                    {msg.sender === 'me' && <CheckCheck size={12} className="text-primary" />}
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-outline-variant shrink-0 bg-white">
              <div className="flex items-end gap-2 bg-surface-container-low border border-outline-variant rounded-2xl p-2 transition-all focus-within:ring-2 focus-within:ring-primary/20 focus-within:bg-white">
                <button className="p-2 text-secondary hover:bg-surface-container rounded-xl">
                  <Smile size={20} />
                </button>
                <button className="p-2 text-secondary hover:bg-surface-container rounded-xl">
                  <Paperclip size={20} />
                </button>
                <textarea 
                  rows={1}
                  placeholder="Digite sua mensagem..."
                  className="flex-1 bg-transparent px-2 py-2 text-sm outline-none resize-none font-medium max-h-32"
                  value={msgInput}
                  onChange={(e) => setMsgInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <button 
                  onClick={handleSendMessage}
                  className={cn(
                    "p-2.5 rounded-xl transition-all shadow-lg",
                    msgInput.trim() ? "bg-primary text-white shadow-primary/20 scale-105" : "bg-surface-container-highest text-secondary pointer-events-none"
                  )}
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center p-8">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-6">
              <MessageSquare size={40} />
            </div>
            <h3 className="text-xl font-bold text-on-surface">Minha Central de Atendimento</h3>
            <p className="text-secondary mt-2 max-w-sm">Selecione uma conversa ao lado para visualizar o histórico de mensagens ou iniciar um atendimento.</p>
          </div>
        )}
      </div>
    </div>
  );
}
