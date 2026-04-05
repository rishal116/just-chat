'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { userService } from '@/services/user.service';
import groupService from '@/services/group.service';
import { Edit2, Shield, Settings, Power, User, Mail, Users, MessageSquare, PlusSquare, Ghost, Plus } from 'lucide-react';

const ProfileView = () => {
    const { user, logout } = useAuth();
    const [stats, setStats] = useState({ friendsCount: 0, messagesCount: 0, groupsCount: 0 });
    const [friends, setFriends] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreatingGroup, setIsCreatingGroup] = useState(false);
    const [groupName, setGroupName] = useState('');
    const [isPublic, setIsPublic] = useState(false);
    const [selectedFriends, setSelectedFriends] = useState<string[]>([]);

    useEffect(() => {
        fetchStats();
        fetchFriends();
    }, []);

    const fetchStats = async () => {
        try {
            const data = await userService.getStats();
            setStats(data);
        } catch (err) {
            console.error('Error fetching stats', err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchFriends = async () => {
        try {
            const data = await userService.getPublicUsers();
            setFriends(data.filter((u: any) => u.connectionStatus === 'accepted'));
        } catch (err) {
            console.error('Error fetching friends', err);
        }
    };

    const handleCreateGroup = async () => {
        if (!groupName.trim() || selectedFriends.length === 0) return;
        
        try {
            await groupService.createGroup({
                name: groupName,
                members: selectedFriends,
                isPublic: isPublic
            });
            // Reset state on success
            setGroupName('');
            setSelectedFriends([]);
            setIsCreatingGroup(false);
            fetchStats(); // Update the group count stat
            alert('Circle Created Successfully! 💖');
        } catch (err) {
            console.error('Error creating circle', err);
            alert('Failed to create circle. Please try again.');
        }
    };

    const toggleFriend = (id: string) => {
        setSelectedFriends(prev => 
            prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
        );
    };

    return (
        <div className="h-full flex flex-col p-8 md:p-12 max-w-5xl mx-auto w-full animate-in fade-in duration-700 bg-[var(--background)] overflow-y-auto pb-32">
            <div className="mb-12">
                <div className="flex items-center gap-3 mb-4">
                   <div className="p-2 bg-pink-500/10 rounded-lg text-[#FF6B81]">
                      <User size={18} fill="#FF6B81" />
                   </div>
                   <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)]">Your Profile</span>
                </div>
                <h1 className="text-6xl md:text-8xl font-black tracking-tight leading-[0.8] mb-6 text-[var(--text-primary)]">
                    Social<br/>
                    <span className="bg-gradient-to-r from-[#FF6B81] to-[#FFA6C1] bg-clip-text text-transparent">Identity</span>
                </h1>
                <p className="text-[var(--text-secondary)] text-lg md:text-xl font-medium max-w-lg leading-relaxed">Manage your presence and create meaningful circles.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
                {/* Profile Card */}
                <div className="lg:col-span-2 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[3rem] p-8 md:p-12 relative group overflow-hidden shadow-2xl">
                    <div className="absolute top-[-20%] left-[-10%] w-64 h-64 bg-pink-500/5 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
                    <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                        <div className="relative group/avatar">
                            <div className="w-40 h-40 rounded-[2.8rem] bg-gradient-to-tr from-[#FF6B81] to-[#FFA6C1] flex items-center justify-center text-7xl font-black text-white shadow-pink-500/20 shadow-2xl transition-transform group-hover/avatar:scale-105 duration-300">
                                {user?.username.charAt(0).toUpperCase()}
                            </div>
                            <button className="absolute bottom-[-5%] right-[-5%] p-4 bg-[var(--background)] border border-[var(--border-color)] rounded-2xl text-[#FF6B81] hover:bg-[#FF6B81] hover:text-white transition-all shadow-xl active:scale-90 z-20">
                                <Edit2 size={20} />
                            </button>
                        </div>
                        <div className="text-center md:text-left flex-1 min-w-0">
                            <h2 className="text-4xl md:text-5xl font-black text-[var(--text-primary)] tracking-tight mb-3 truncate capitalize">{user?.username}</h2>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                                <span className="px-5 py-1.5 bg-pink-500/10 text-[#FF6B81] rounded-full text-[10px] font-bold uppercase tracking-widest border border-pink-500/20">Active Now</span>
                                <span className="px-5 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">Verified</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Container */}
                <div className="grid grid-cols-3 lg:grid-cols-1 gap-4">
                    <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2.5rem] p-6 text-center shadow-lg hover:border-[#FF6B81]/30 transition-all group">
                        <Users className="w-6 h-6 text-[#FF6B81] mx-auto mb-2 opacity-70 group-hover:opacity-100 transition-opacity" />
                        <p className="text-3xl font-black text-[var(--text-primary)] tracking-tight leading-none">{stats.friendsCount}</p>
                        <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.2em] mt-2">Hearts</p>
                    </div>
                    <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2.5rem] p-6 text-center shadow-lg opacity-60">
                        <MessageSquare className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                        <p className="text-3xl font-black text-[var(--text-primary)] tracking-tight leading-none">{stats.messagesCount}</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-2">Signals</p>
                    </div>
                    <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2.5rem] p-6 text-center shadow-lg opacity-60">
                        <PlusSquare className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                        <p className="text-3xl font-black text-[var(--text-primary)] tracking-tight leading-none">{stats.groupsCount}</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-2">Circles</p>
                    </div>
                </div>
            </div>

            {/* Group Creation Section */}
            <div className="mb-16">
                <div className="bg-[var(--card-bg)] border-2 border-dashed border-[var(--border-color)] rounded-[3rem] p-8 md:p-12 hover:border-[#FF6B81]/40 transition-all text-center">
                    {!isCreatingGroup ? (
                        <div className="flex flex-col items-center">
                            <div className="w-20 h-20 bg-pink-500/10 rounded-full flex items-center justify-center text-[#FF6B81] mb-6">
                                <Plus size={40} />
                            </div>
                            <h2 className="text-3xl font-black text-[var(--text-primary)] mb-4">Start a New Circle</h2>
                            <p className="text-[var(--text-secondary)] font-medium mb-8 max-w-md mx-auto">Create a space for your favorite souls to chat together. Public circles show up in Discover!</p>
                            <button 
                                onClick={() => setIsCreatingGroup(true)}
                                className="px-10 py-4 bg-[#FF6B81] hover:bg-[#fa526a] text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-pink-500/20"
                            >
                                CREATE CIRCLE
                            </button>
                        </div>
                    ) : (
                        <div className="text-left animate-in slide-in-from-bottom-4 duration-500">
                             <div className="flex items-center justify-between mb-10">
                                <h2 className="text-3xl font-black text-[var(--text-primary)]">New Circle</h2>
                                <button onClick={() => setIsCreatingGroup(false)} className="text-slate-400 hover:text-rose-500 font-bold text-sm">CANCEL</button>
                             </div>

                             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                <div className="space-y-8">
                                    <div>
                                        <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-secondary)] mb-4">Circle Name</label>
                                        <input 
                                            type="text" 
                                            placeholder="What's the vibe?"
                                            value={groupName}
                                            onChange={(e) => setGroupName(e.target.value)}
                                            className="w-full bg-[var(--background)] border border-[var(--border-color)] rounded-2xl px-6 py-4.5 text-[var(--text-primary)] font-bold text-lg focus:outline-none focus:ring-4 focus:ring-[#FF6B81]/10 focus:border-[#FF6B81]/40 transition-all placeholder-slate-600"
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-6 bg-[var(--background)] rounded-[2rem] border border-[var(--border-color)]">
                                        <div>
                                            <p className="font-black text-lg text-[var(--text-primary)] mb-1">Public Circle</p>
                                            <p className="text-xs text-[var(--text-secondary)] font-medium">Visible in Discover for everyone to join.</p>
                                        </div>
                                        <button 
                                            onClick={() => setIsPublic(!isPublic)}
                                            className={`w-14 h-8 rounded-full transition-all relative p-1 ${isPublic ? 'bg-[#FF6B81]' : 'bg-slate-700'}`}
                                        >
                                            <div className={`w-6 h-6 bg-white rounded-full transition-all flex items-center justify-center ${isPublic ? 'translate-x-6' : 'translate-x-0'} shadow-sm`}>
                                                {isPublic && <div className="w-1.5 h-1.5 bg-[#FF6B81] rounded-full"></div>}
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black uppercase tracking-[0.3em] text-[var(--text-secondary)] mb-4">Select Members ({selectedFriends.length})</label>
                                    <div className="bg-[var(--background)] border border-[var(--border-color)] rounded-[2rem] h-[300px] overflow-y-auto p-4 space-y-2 scrollbar-hide">
                                        {friends.length > 0 ? (
                                            friends.map(friend => {
                                                const isSelected = selectedFriends.includes(friend._id);
                                                return (
                                                    <div 
                                                        key={friend._id}
                                                        onClick={() => toggleFriend(friend._id)}
                                                        className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all ${
                                                            isSelected ? 'bg-pink-500/10 border border-pink-500/20' : 'hover:bg-pink-500/5'
                                                        }`}
                                                    >
                                                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF6B81] to-[#FFA6C1] flex items-center justify-center text-white font-black text-lg shadow-sm`}>
                                                            {friend.username.charAt(0).toUpperCase()}
                                                        </div>
                                                        <p className="flex-1 font-bold text-sm text-[var(--text-primary)] capitalize">{friend.username}</p>
                                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                                                            isSelected ? 'bg-[#FF6B81] border-[#FF6B81]' : 'border-[var(--border-color)]'
                                                        }`}>
                                                            {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="h-full flex flex-col items-center justify-center opacity-30 text-center p-6">
                                                <Users size={32} className="mb-2" />
                                                <p className="text-xs font-bold">Find some friends first!</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                             </div>

                             <div className="mt-12 flex justify-end">
                                <button 
                                    onClick={handleCreateGroup}
                                    disabled={!groupName.trim() || selectedFriends.length === 0}
                                    className="px-12 py-5 bg-[#FF6B81] hover:bg-[#fa526a] text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] transition-all active:scale-95 shadow-xl shadow-pink-500/30 disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    START CIRCLE
                                </button>
                             </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-4 max-w-2xl mx-auto">
                <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2rem] p-6 flex items-center justify-between group hover:bg-pink-500/5 transition-all cursor-pointer shadow-sm">
                    <div className="flex items-center gap-6">
                        <div className="p-4 bg-pink-500/5 rounded-2xl text-[#FF6B81] shadow-sm">
                            <User size={22} />
                        </div>
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-secondary)] mb-1">Display Name</p>
                            <p className="font-extrabold text-xl text-[var(--text-primary)] tracking-tight capitalize">{user?.username}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2rem] p-6 flex items-center justify-between group hover:bg-pink-500/5 transition-all cursor-pointer shadow-sm">
                    <div className="flex items-center gap-6">
                        <div className="p-4 bg-indigo-500/5 rounded-2xl text-indigo-400 shadow-sm">
                            <Mail size={22} />
                        </div>
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-secondary)] mb-1">Email Linked</p>
                            <p className="font-extrabold text-xl text-[var(--text-primary)] tracking-tight lowercase">{user?.email}</p>
                        </div>
                    </div>
                </div>

                <div className="pt-10 flex flex-col sm:flex-row gap-4">
                    <button className="flex-1 p-6 bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2.5rem] text-[var(--text-primary)] font-black tracking-widest uppercase text-xs flex items-center justify-center gap-3 hover:bg-pink-500/5 transition-all active:scale-[0.98] shadow-lg">
                        <Settings size={20} />
                        Settings
                    </button>
                    <button 
                        onClick={logout}
                        className="flex-1 p-6 bg-rose-500/5 border border-rose-500/10 rounded-[2.5rem] text-rose-500 font-black tracking-widest uppercase text-xs flex items-center justify-center gap-3 hover:bg-rose-500 hover:text-white transition-all active:scale-[0.98] shadow-lg group/logout"
                    >
                        <Power size={20} className="group-hover:rotate-12 transition-transform" />
                        Logout
                    </button>
                </div>
            </div>

            <div className="mt-24 flex flex-col items-center opacity-10">
                <Ghost size={48} className="mb-4" />
                <p className="text-[8px] font-bold tracking-[1em] uppercase text-center">JUST CHAT v2.6 • SECURED BY HEART</p>
            </div>
        </div>
    );
};

export default ProfileView;
