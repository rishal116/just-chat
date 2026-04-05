'use client';

import React from 'react';
import { MessageCircle, Settings, User, Search, ChevronLeft, ChevronRight, Hash } from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed }) => {
  const mockChats = [
    { id: 1, name: 'Alice', lastMessage: 'See you later!', time: '12:45' },
    { id: 2, name: 'Project Alpha', lastMessage: 'The design is ready.', time: '11:20', isGroup: true },
    { id: 3, name: 'Bob', lastMessage: 'Are we meeting at 5?', time: 'Yesterday' },
  ];

  return (
    <div className={`transition-all duration-500 bg-[#020617] border-r border-white/5 flex flex-col h-full relative group ${isCollapsed ? 'w-20' : 'w-80'}`}>
      {/* Collapse Toggle Button */}
      <button 
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-10 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white border border-[#020617] z-30 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      <div className="p-6 flex items-center justify-between">
        {!isCollapsed && <h2 className="font-black italic tracking-tighter text-xl text-white">CHATS</h2>}
        <div className={`p-2 bg-white/5 rounded-xl text-slate-400 ${isCollapsed ? 'mx-auto' : ''}`}>
          <MessageCircle size={20} />
        </div>
      </div>

      {!isCollapsed && (
        <div className="px-6 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search chats..." 
              className="w-full bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-blue-500/50 transition-all font-medium"
            />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3 space-y-2">
        {mockChats.map((chat) => (
          <div 
            key={chat.id} 
            className={`flex items-center gap-4 p-3 rounded-2xl cursor-pointer hover:bg-white/5 transition-all group/item ${isCollapsed ? 'justify-center' : ''}`}
          >
            <div className="relative shrink-0">
               <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black italic shadow-lg ${
                 chat.isGroup ? 'bg-gradient-to-tr from-purple-600 to-purple-400' : 'bg-gradient-to-tr from-blue-600 to-blue-400'
               }`}>
                 {chat.isGroup ? <Hash className="text-white/50" /> : chat.name.charAt(0)}
               </div>
               <div className="absolute bottom-[-2px] right-[-2px] w-4 h-4 bg-emerald-500 border-2 border-[#020617] rounded-full"></div>
            </div>

            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-0.5">
                  <h3 className="font-bold text-white tracking-tight truncate">{chat.name}</h3>
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{chat.time}</span>
                </div>
                <p className="text-sm text-slate-500 truncate font-medium">{chat.lastMessage}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer Settings */}
      <div className="p-4 border-t border-white/5">
        <div className={`flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 cursor-pointer text-slate-500 hover:text-white transition-all ${isCollapsed ? 'justify-center' : ''}`}>
           <Settings size={20} />
           {!isCollapsed && <span className="font-bold text-sm tracking-tight">Settings</span>}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
