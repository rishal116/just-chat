'use client';

import React, { useState, useEffect } from 'react';
import { UserPlus, Bell, Clock, Search, Ghost, Star, UserCheck, Trash2, Users } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { userService } from '@/services/user.service';
import groupService from '@/services/group.service';

const PublicView = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [publicGroups, setPublicGroups] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const data = await userService.getPublicUsers();
            setUsers(data);
            
            const groupsData = await groupService.getPublicGroups();
            setPublicGroups(groupsData);
        } catch (error) {
            console.error('Error fetching data', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendRequest = async (recipientId: string) => {
        try {
            await userService.sendRequest(recipientId);
            fetchUsers();
        } catch (err) {
            console.error('Error sending request', err);
        }
    };

    const handleReject = async (connectionId: string) => {
        try {
            await userService.rejectRequest(connectionId);
            fetchUsers();
        } catch (err) {
            console.error('Error cancelling request', err);
        }
    };

    const filteredUsers = users.filter(u => 
        u.username.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const [activeTab, setActiveTab] = useState<'personal' | 'groups'>('personal');

    return (
        <div className="h-full flex flex-col p-6 md:p-12 overflow-y-auto bg-[var(--background)] animate-in fade-in transition-colors">
            <div className="max-w-6xl mx-auto w-full">
                <div className="mb-8 md:mb-12">
                    <div className="flex items-center gap-2 mb-4">
                        <Star size={14} className="text-[#FF6B81]" fill="#FF6B81" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)]">Discover</span>
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[0.9] text-[var(--text-primary)] mb-6">
                        Find Your<br/>
                        <span className="bg-gradient-to-r from-[#FF6B81] to-[#FFA6C1] bg-clip-text text-transparent">Circle</span>
                    </h1>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div className="relative flex-1 max-w-xl">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5 transition-colors" />
                        <input
                            type="text"
                            placeholder="Find friendly souls..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2rem] pl-16 pr-6 py-5 text-[var(--text-primary)] placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-[#FF6B81]/5 focus:border-[#FF6B81]/30 transition-all font-medium text-base shadow-sm"
                        />
                    </div>

                    {/* Discovery Filter Chips */}
                    <div className="flex items-center gap-3 bg-[var(--card-bg)] p-1.5 rounded-2xl border border-[var(--border-color)] w-fit shadow-sm">
                        {['personal', 'groups'].map((type) => (
                          <button
                            key={type}
                            onClick={() => setActiveTab(type as any)}
                            className={`px-6 py-3 rounded-xl text-xs font-bold capitalize transition-all duration-300 active:scale-95 ${
                              activeTab === type 
                              ? 'bg-[#FF6B81] text-white shadow-lg shadow-pink-500/20' 
                              : 'text-[var(--text-secondary)] hover:bg-pink-500/5'
                            }`}
                          >
                            {type}
                          </button>
                        ))}
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20 opacity-30">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-[#FF6B81]"></div>
                    </div>
                ) : activeTab === 'groups' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {publicGroups.length > 0 ? (
                            publicGroups.map((grp) => (
                                <div key={grp._id} className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2.5rem] p-8 hover:border-[#FF6B81]/30 transition-all group flex flex-col items-center shadow-lg hover:shadow-2xl hover:-translate-y-1 duration-500">
                                    <div className="mb-8 relative">
                                        <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-tr from-[#6366f1] to-[#a855f7] flex items-center justify-center text-4xl font-black text-white shadow-xl shadow-indigo-500/10">
                                            <Users size={40} />
                                        </div>
                                        <div className="absolute top-[-5%] right-[-5%] px-3 py-1 bg-[#FF6B81] text-white text-[8px] font-black rounded-full shadow-lg tracking-widest uppercase">
                                            CIRCLE
                                        </div>
                                    </div>

                                    <h3 className="text-2xl font-black text-[var(--text-primary)] tracking-tight mb-2 text-center capitalize">{grp.name}</h3>
                                    <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-8">{grp.members?.length || 0} Members</p>

                                    <button className="w-full py-5 bg-[var(--background)] border border-[var(--border-color)] hover:border-[#FF6B81]/30 hover:text-[#FF6B81] rounded-3xl text-[var(--text-primary)] text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-95">
                                        JOIN CIRCLE
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="flex flex-col items-center justify-center py-20 opacity-20 gap-4 col-span-full">
                                <Users size={64} />
                                <p className="font-bold text-2xl tracking-tighter text-center">No public circles yet...</p>
                            </div>
                        )}
                    </div>
                ) : filteredUsers.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredUsers.map((u) => (
                            <div key={u._id} className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2.5rem] p-8 hover:border-[#FF6B81]/30 transition-all group flex flex-col items-center shadow-lg hover:shadow-2xl hover:-translate-y-1 duration-500">
                                <div className="mb-8 relative">
                                    <div className="w-24 h-24 rounded-[2rem] bg-gradient-to-tr from-[#FF6B81] to-[#FFA6C1] flex items-center justify-center text-4xl font-black text-white shadow-xl shadow-pink-200">
                                        {u.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="absolute bottom-[-4px] right-[-4px] w-6 h-6 bg-emerald-500 border-4 border-[var(--card-bg)] rounded-full shadow-lg"></div>
                                </div>

                                <h3 className="text-2xl font-black text-[var(--text-primary)] tracking-tight mb-8 capitalize">{u.username}</h3>

                                <div className="w-full mt-auto">
                                    {u.connectionStatus === 'accepted' ? (
                                        <div className="w-full py-4.5 bg-emerald-500/5 border border-emerald-500/10 rounded-3xl text-emerald-500 text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                                            <UserCheck size={16} /> Heart Circle
                                        </div>
                                    ) : u.connectionStatus === 'pending' ? (
                                        <div className="flex gap-2.5">
                                            <div className="flex-1 py-4.5 bg-[var(--background)] border border-[var(--border-color)] rounded-3xl text-[var(--text-secondary)] text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                                                <Clock size={16} /> {u.isRequester ? 'Sent' : 'Recieved'}
                                            </div>
                                            <button 
                                                onClick={() => handleReject(u.connectionId)}
                                                className="p-4.5 bg-rose-500/5 text-rose-500 rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-sm active:scale-90"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => handleSendRequest(u._id)}
                                            className="w-full py-5 bg-[#FF6B81] hover:bg-[#fa526a] rounded-3xl text-white text-[11px] font-bold uppercase tracking-widest flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl shadow-pink-500/20"
                                        >
                                            <UserPlus size={18} /> ADD TO CIRCLE
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 opacity-20 gap-4">
                        <Ghost size={64} />
                        <p className="font-bold text-2xl tracking-tighter text-center">No souls found here...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PublicView;
