'use client';

import React from 'react';
import ConversationList from '@/components/ConversationList';
import ChatWindow from '@/components/ChatWindow';

export default function ChatPage() {
  return (
    <div className="h-full flex overflow-hidden animate-in fade-in duration-500 bg-[#020617]">
      {/* 2nd column (next to collapsed nav bar) */}
      <ConversationList />
      
      {/* Main Column */}
      <div className="flex-1 min-w-0 h-full relative z-0">
        <ChatWindow />
      </div>
    </div>
  );
}
