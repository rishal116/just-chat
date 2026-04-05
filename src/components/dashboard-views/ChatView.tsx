'use client';

import React, { useState, useEffect } from 'react';
import ConversationList from '@/components/ConversationList';
import ChatWindow from '@/components/ChatWindow';
import { ChevronLeft } from 'lucide-react';

const ChatView = () => {
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [isMobile, setIsMobile] = useState(false);

    // Track widow size for responsiveness
    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth < 768);
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    const handleSelectUser = (user: any) => {
        setSelectedUser(user);
    };

    const handleBackToList = () => {
        setSelectedUser(null);
    };

    return (
        <div className="h-full flex overflow-hidden bg-[#020617] relative">
            {/* Conversation List: Hidden on mobile if a user is selected */}
            <div className={`
                ${isMobile && selectedUser ? 'hidden' : 'flex'} 
                w-full md:w-80 h-full border-r border-white/5 shrink-0 z-10
            `}>
                <ConversationList 
                    onSelectUser={handleSelectUser} 
                    selectedUserId={selectedUser?._id || selectedUser?.id} 
                />
            </div>

            {/* Chat Window: Hidden on mobile if NO user is selected */}
            <div className={`
                flex-1 min-w-0 h-full relative z-0
                ${isMobile && !selectedUser ? 'hidden' : 'flex'}
            `}>
                {selectedUser && (selectedUser._id || selectedUser.id) ? (
                    <div className="flex-1 flex flex-col h-full bg-[#020617] relative">
                         {/* Mobile Back Button (Top Left overlay if needed) */}
                         {isMobile && (
                            <button 
                                onClick={handleBackToList}
                                className="absolute top-8 left-4 z-50 p-2 bg-white/10 rounded-full text-white backdrop-blur-md"
                            >
                                <ChevronLeft size={20} />
                            </button>
                         )}
                         <ChatWindow selectedUser={selectedUser} key={selectedUser._id || selectedUser.id} />
                    </div>
                ) : (
                    <div className="h-full hidden md:flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_0%,_#00857705,_#020617)] opacity-30">
                         <div className="p-10 border border-[#008577]/20 rounded-[4rem] relative">
                             <div className="absolute inset-0 bg-[#008577]/5 blur-3xl rounded-full"></div>
                             <h2 className="text-4xl font-black italic tracking-tighter uppercase text-[#008577] mb-4">No Signal</h2>
                             <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic">Target terminal required</p>
                         </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatView;
