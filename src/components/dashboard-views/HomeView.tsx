'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Sparkles, MessageSquare, Compass, Settings, Users, Star } from 'lucide-react';

const HomeView = () => {
    const { user } = useAuth();

    return (
        <div className="h-full flex flex-col p-8 md:p-12 overflow-y-auto animate-in fade-in duration-700 bg-[var(--background)]">
            <div className="max-w-4xl relative z-10 mx-auto w-full text-center md:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#FF6B81]/10 border border-[#FF6B81]/20 text-[#FF6B81] rounded-full text-[10px] font-bold uppercase tracking-[0.2em] mb-10 animate-in slide-in-from-left-4 duration-500 delay-100 mx-auto md:mx-0">
                    <Star className="w-3 h-3 fill-[#FF6B81]" />
                    <span>Invite Only • Beta Access</span>
                </div>

                <div className="mb-14 animate-in slide-in-from-bottom-4 duration-500 delay-200">
                    <h1 className="text-5xl md:text-8xl font-black tracking-tight mb-4 leading-tight text-[var(--text-primary)]">
                        Hey, <br/>
                        <span className="bg-gradient-to-r from-[#FF6B81] to-[#FFA6C1] bg-clip-text text-transparent capitalize">{user?.username}!</span>
                    </h1>
                    <p className="text-[var(--text-secondary)] text-lg md:text-2xl font-medium max-w-2xl">A beautiful space to meet, connect, and have heartwarming conversations.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
                    <div className="bg-[var(--card-bg)] border border-[var(--border-color)] p-8 rounded-[32px] hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group shadow-sm">
                        <div className="p-4 bg-pink-500/10 rounded-2xl w-fit mb-6 text-[#FF6B81] group-hover:bg-[#FF6B81] group-hover:text-white transition-all shadow-sm">
                            <MessageSquare className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-[var(--text-primary)]">Chat Now</h3>
                        <p className="text-[var(--text-secondary)] text-sm font-medium">Jump back into your recent conversations.</p>
                    </div>

                    <div className="bg-[var(--card-bg)] border border-[var(--border-color)] p-8 rounded-[32px] hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group shadow-sm overflow-hidden">
                        <div className="p-4 bg-violet-500/10 rounded-2xl w-fit mb-6 text-violet-500 group-hover:bg-violet-500 group-hover:text-white transition-all shadow-sm">
                            <Compass className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-[var(--text-primary)]">Discover</h3>
                        <p className="text-[var(--text-secondary)] text-sm font-medium">Find new souls and expand your community.</p>
                    </div>

                    <div className="bg-[var(--card-bg)] border border-[var(--border-color)] p-8 rounded-[32px] hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group shadow-sm">
                        <div className="p-4 bg-rose-500/10 rounded-2xl w-fit mb-6 text-rose-400 group-hover:bg-rose-400 group-hover:text-white transition-all shadow-sm">
                            <Users className="w-6 h-6" />
                        </div>
                        <h3 className="text-xl font-bold mb-2 text-[var(--text-primary)]">Groups</h3>
                        <p className="text-[var(--text-secondary)] text-sm font-medium">Create meaningful circles with friends.</p>
                    </div>
                </div>

                {/* Warm Heart Promotion section */}
                <div className="mt-16 p-8 md:p-14 bg-gradient-to-br from-[#FF6B81] to-[#FFA6C1] rounded-[48px] shadow-2xl overflow-hidden relative group animate-in slide-in-from-bottom-12 duration-1000 delay-500 border-none">
                    <div className="absolute top-[-20%] right-[-10%] w-80 h-80 bg-white/20 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
                    <div className="relative z-10 max-w-lg">
                        <div className="flex items-center gap-2 text-white/70 mb-5 text-[10px] font-bold uppercase tracking-[0.3em]">
                            <Sparkles className="w-4 h-4" />
                            <span>Community Pulse</span>
                        </div>
                        <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-5 leading-none">Spread the Love</h2>
                        <p className="text-white/90 font-medium mb-10 text-lg">We believe communication should be as warm as a cup of coffee. Share your thoughts freely and securely.</p>
                        <button className="px-10 py-4 bg-white text-[#FF6B81] rounded-2xl font-bold text-sm tracking-tight hover:shadow-2xl hover:scale-105 transition-all active:scale-95">
                            EXPLORE FEATURES
                        </button>
                    </div>
                </div>
            </div>

            <div className="absolute top-[-10%] right-[-10%] w-[45%] h-[45%] bg-[#FF6B81]/10 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] left-[-10%] w-[45%] h-[45%] bg-violet-500/5 rounded-full blur-[120px] pointer-events-none"></div>
        </div>
    );
};

export default HomeView;
