'use client';

import React, { useState, useEffect } from 'react';
import { Search, MoreHorizontal, User, Ghost, MessageCircle, Plus, Users, Trash2 } from 'lucide-react';
import { userService } from '@/services/user.service';
import { useSocket } from '@/context/SocketContext';
import { useAuth } from '@/context/AuthContext';
import { e2ee } from '@/utils/crypto';

interface ConversationListProps {
  onSelectUser: (user: any) => void;
  selectedUserId?: string;
}

const ConversationList: React.FC<ConversationListProps> = ({ onSelectUser, selectedUserId }) => {
  const [conversations, setConversations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'personal' | 'groups'>('all');
  const { onlineUsers } = useSocket();

  const { user, privateKey } = useAuth();

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    setIsLoading(true);
    try {
        const data = await userService.getConversations();
        setConversations(data);
    } catch (err) {
        console.error('Error fetching conversations', err);
    } finally {
        setIsLoading(false);
    }
  };

  const [decryptedMessages, setDecryptedMessages] = useState<Record<string, string>>({});

  useEffect(() => {
    const decryptAll = async () => {
        const newDecrypted: Record<string, string> = {};
        for (const chat of conversations) {
            if (chat.lastMessage?.text && chat.lastMessage?.iv && privateKey && chat.publicKey) {
                try {
                    const myPriv = await e2ee.importPrivateKey(privateKey);
                    const theirPub = await e2ee.importPublicKey(chat.publicKey);
                    const shared = await e2ee.deriveKey(myPriv, theirPub);
                    const text = await e2ee.decrypt(chat.lastMessage.text, chat.lastMessage.iv, shared);
                    newDecrypted[chat._id] = text;
                } catch (e) {
                    newDecrypted[chat._id] = 'Signal Locked 🔒';
                }
            } else if (chat.lastMessage?.text) {
                newDecrypted[chat._id] = chat.lastMessage.text;
            }
        }
        setDecryptedMessages(newDecrypted);
    };
    decryptAll();
  }, [conversations, privateKey]);

  const filteredConversations = conversations.filter(chat => {
    // Basic search filtering
    const matchesSearch = chat.username.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Tab filtering (since real groups aren't in data yet, we'll keep all in 'all' and 'personal')
    if (activeFilter === 'personal') return matchesSearch; // For now all friends are personal
    if (activeFilter === 'groups') return false; // Hide if groups is selected as none exist yet
    return matchesSearch;
  });

  return (
    <div className="w-full md:w-80 h-full bg-[var(--sidebar-bg)] md:border-r border-[var(--border-color)] flex flex-col shrink-0 animate-in slide-in-from-left-4 duration-500 overflow-hidden transition-colors shadow-sm">
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between mb-8">
           <h2 className="text-2xl font-black tracking-tight text-[#FF6B81]">Just Chat</h2>
           <div className="flex items-center gap-2">
             <button title="New Group" className="p-2.5 bg-pink-500/10 hover:bg-pink-500/20 rounded-full transition-all text-[#FF6B81] active:scale-90">
               <Plus size={18} />
             </button>
             <button title="New Message" className="p-2.5 bg-pink-500/10 hover:bg-pink-500/20 rounded-full transition-all text-[#FF6B81] active:scale-90">
               <MessageCircle size={18} />
             </button>
           </div>
        </div>

        <div className="relative mb-6">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Find people to chat with..." 
                className="w-full bg-[var(--background)]/50 border border-[var(--border-color)] rounded-2xl pl-11 pr-4 py-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-4 focus:ring-[#FF6B81]/10 focus:border-[#FF6B81]/30 transition-all font-medium placeholder-slate-500"
              />
           </div>
        </div>

        {/* WhatsApp-style Liquid Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
           {['all', 'personal', 'groups'].map((filter) => (
             <button
               key={filter}
               onClick={() => setActiveFilter(filter as any)}
               className={`px-4 py-1.5 rounded-full text-[11px] font-bold capitalize transition-all duration-300 active:scale-95 ${
                 activeFilter === filter 
                 ? 'bg-[#FF6B81] text-white shadow-md shadow-pink-500/20' 
                 : 'bg-pink-500/5 text-[var(--text-secondary)] hover:bg-pink-500/10'
               }`}
             >
               {filter}
             </button>
           ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-24 md:pb-10 space-y-2.5 scrollbar-hide">
        {isLoading ? (
          <div className="flex items-center justify-center py-10 opacity-30">
             <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#FF6B81]"></div>
          </div>
        ) : (
          filteredConversations.length > 0 ? (
            filteredConversations.map((chat) => {
                const isOnline = onlineUsers.includes(chat._id || chat.id);
                const isSelected = selectedUserId === (chat._id || chat.id);
                
                return (
                    <div 
                      key={chat._id || chat.id} 
                      onClick={() => {
                        onSelectUser?.(chat);
                      }}
                      className={`flex items-center gap-3.5 p-3 rounded-[20px] cursor-pointer transition-all ${
                        isSelected 
                        ? 'bg-[#FF6B81] text-white shadow-lg shadow-pink-200' 
                        : 'hover:bg-pink-500/5 text-[var(--text-primary)]'
                      }`}
                    >
                      <div className="relative shrink-0">
                         <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold shadow-sm ${isSelected ? 'bg-white/20' : 'bg-pink-500/10 text-[#FF6B81]'}`}>
                           {chat.username.charAt(0).toUpperCase()}
                         </div>
                         <div className={`absolute bottom-0.5 right-0.5 w-3 h-3 ${isOnline ? 'bg-emerald-500' : 'bg-slate-300'} border-2 ${isSelected ? 'border-[#FF6B81]' : 'border-[var(--sidebar-bg)]'} rounded-full transition-colors`}></div>
                      </div>
          
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-0.5">
                          <h3 className={`font-bold truncate text-sm tracking-tight ${isSelected ? 'text-white' : 'text-[var(--text-primary)]'}`}>{chat.username}</h3>
                          <div className="flex flex-col items-end gap-1">
                            <span className={`text-[10px] font-medium opacity-60 ${isSelected ? 'text-white' : 'text-slate-400'}`}>
                                {chat.lastMessage ? new Date(chat.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                            {activeFilter === 'groups' && (
                              <button className="text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className={`text-[11px] truncate font-medium ${isSelected ? 'text-white/80' : 'text-[var(--text-secondary)]'}`}>
                            {decryptedMessages[chat._id] || (isOnline ? 'Online now!' : 'Just Chatting...')}
                        </p>
                      </div>
                    </div>
                );
            })
          ) : (
            <div className="flex flex-col items-center justify-center py-20 opacity-40 text-center gap-4">
                <Ghost size={32} className="text-[#FF6B81]" />
                <p className="font-bold text-xs text-slate-500">Wait for connections...</p>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default ConversationList;
