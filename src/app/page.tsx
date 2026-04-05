'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { MessageSquare, Heart, Users, Sparkles, ArrowRight, MousePointer2 } from 'lucide-react';

const ReactiveHearts = () => {
    const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; color: string; angle: number; velocity: number }[]>([]);
    
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (Math.random() > 0.8) { // Only spawn occasionally for performance
                spawnHeart(e.clientX, e.clientY);
            }
        };

        const handleClick = (e: MouseEvent) => {
            for (let i = 0; i < 12; i++) {
                spawnHeart(e.clientX, e.clientY, true);
            }
        };

        const spawnHeart = (x: number, y: number, isBurst = false) => {
            const id = Date.now() + Math.random();
            const angle = Math.random() * Math.PI * 2;
            const velocity = isBurst ? 2 + Math.random() * 5 : 1 + Math.random() * 2;
            const size = isBurst ? 10 + Math.random() * 20 : 5 + Math.random() * 15;
            const colors = ['#FF6B81', '#FFA6C1', '#fa526a', '#ffffff'];
            const color = colors[Math.floor(Math.random() * colors.length)];

            setParticles(prev => [...prev, { id, x, y, size, color, angle, velocity }]);

            setTimeout(() => {
                setParticles(prev => prev.filter(p => p.id !== id));
            }, 2000);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('click', handleClick);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('click', handleClick);
        };
    }, []);

    return (
        <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
            {particles.map(p => (
                <div
                    key={p.id}
                    className="absolute"
                    style={{
                        left: p.x,
                        top: p.y,
                        color: p.color,
                        '--scatter-transform': `translate(${Math.cos(p.angle) * 200}px, ${Math.sin(p.angle) * 200}px)`,
                        animation: 'fade-out-scatter 1.5s forwards cubic-bezier(0.1, 0.8, 0.3, 1)'
                    } as any}
                >
                    <Heart size={p.size} fill="currentColor" className="animate-heart-beat" />
                </div>
            ))}
        </div>
    );
};

const BackgroundConnection = () => {
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
            <svg className="w-full h-full">
                <defs>
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FF6B81" stopOpacity="0" />
                        <stop offset="50%" stopColor="#FF6B81" stopOpacity="1" />
                        <stop offset="100%" stopColor="#FF6B81" stopOpacity="0" />
                    </linearGradient>
                </defs>
                {[...Array(5)].map((_, i) => (
                    <line
                        key={i}
                        x1={`${20 + i * 15}%`}
                        y1={`${10 + (i % 3) * 20}%`}
                        x2={`${80 - i * 10}%`}
                        y2={`${90 - (i % 2) * 30}%`}
                        stroke="url(#lineGradient)"
                        strokeWidth="1"
                        className="animate-connect-line"
                        style={{ 
                            animation: `connect-line ${8 + i * 2}s ease-in-out infinite`,
                            animationDelay: `${i * 1.5}s`
                        }}
                    />
                ))}
            </svg>
        </div>
    );
};

const LandingPage = () => {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && user) {
            router.push('/home');
        }
    }, [user, isLoading, router]);

    if (isLoading) return null;

    return (
        <div className="min-h-screen bg-[#110A0C] text-white overflow-hidden relative selection:bg-[#FF6B81] selection:text-white">
            <BackgroundConnection />
            <ReactiveHearts />
            {/* Ambient Background Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#FF6B81]/20 rounded-full animate-pulse-glow" style={{ animationDelay: '0s' }}></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#FFA6C1]/10 rounded-full animate-pulse-glow" style={{ animationDelay: '2s' }}></div>
            
            {/* Floating Decorative Icons */}
            <div className="absolute top-[15%] left-[10%] animate-float opacity-30">
                <Heart className="w-12 h-12 text-[#FF6B81] drop-shadow-[0_0_15px_rgba(255,107,129,0.5)]" />
            </div>
            <div className="absolute top-[25%] right-[15%] animate-float-delayed opacity-20">
                <MessageSquare className="w-16 h-16 text-[#FFA6C1]" />
            </div>
            <div className="absolute bottom-[20%] left-[20%] animate-float-delayed opacity-30">
                <Users className="w-20 h-20 text-[#FF6B81] drop-shadow-[0_0_20px_rgba(255,107,129,0.3)]" />
            </div>
            <div className="absolute bottom-[30%] right-[10%] animate-float opacity-20">
                <Heart className="w-10 h-10 text-white" fill="currentColor" />
            </div>

            {/* Navbar */}
            <nav className="fixed top-0 w-full p-6 md:p-8 flex justify-between items-center z-50 glass">
                <div className="flex items-center gap-3 group cursor-pointer">
                    <div className="p-2.5 bg-[#FF6B81] rounded-2xl group-hover:rotate-[15deg] transition-all duration-500 shadow-lg shadow-[#FF6B81]/40">
                        <MessageSquare className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl md:text-2xl font-black tracking-tighter uppercase font-sans">
                        Just <span className="text-[#FF6B81]">Chat</span>
                    </span>
                </div>
                <div className="flex items-center gap-4 md:gap-8">
                    <Link href="/login" className="text-sm font-bold text-slate-300 hover:text-white transition-all hover:tracking-widest uppercase">
                        Login
                    </Link>
                    <Link href="/signup" className="px-6 md:px-8 py-3 bg-white text-black rounded-full font-black text-sm hover:translate-y-[-2px] transition-all active:scale-95 shadow-xl shadow-white/10 hover:shadow-[#FF6B81]/20">
                        START CHATTING
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 pt-20">
                <div className="max-w-5xl w-full text-center space-y-8">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-pink border-white/5 animate-bounce">
                        <Sparkles className="w-4 h-4 text-[#FF6B81]" />
                        <span className="text-[10px] md:text-xs font-black tracking-[0.2em] uppercase text-[#FFA6C1]">The New Era of Connection</span>
                    </div>

                    {/* Headline */}
                    <h1 className="text-6xl md:text-[10rem] font-black tracking-tighter leading-[0.8] mb-8 select-none">
                        CONNECT <br />
                        <span className="relative inline-block mt-4">
                            WITH <span className="text-[#FF6B81] italic">LOVE</span>
                            <Heart className="absolute -top-4 -right-12 md:-right-24 w-12 md:w-24 h-12 md:h-24 text-[#FF6B81] animate-heart-beat" fill="currentColor" />
                        </span>
                    </h1>

                    <p className="max-w-2xl mx-auto text-lg md:text-2xl text-slate-400 font-medium leading-relaxed">
                        Say goodbye to distance. Experience the world's most intimate and secure chat platform designed for those who matter most.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col md:flex-row items-center justify-center gap-6 pt-8">
                        <Link 
                            href="/signup" 
                            className="w-full md:w-auto px-12 py-6 bg-[#FF6B81] hover:bg-[#fa526a] rounded-full font-black text-xl flex items-center justify-center gap-4 transition-all hover:scale-105 hover:shadow-[0_20px_50px_rgba(255,107,129,0.4)] active:scale-95 group"
                        >
                            Build Your Circle
                            <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                        </Link>
                        <div className="flex items-center gap-3 text-slate-500 font-bold">
                            <div className="flex -space-x-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="w-10 h-10 rounded-full border-4 border-[#110A0C] bg-slate-800 flex items-center justify-center text-[10px] glass overflow-hidden">
                                        <img src={`https://i.pravatar.cc/100?u=${i + 20}`} alt="User" />
                                    </div>
                                ))}
                            </div>
                            <span className="text-sm">+10k connected today</span>
                        </div>
                    </div>
                </div>

                {/* Lower Visual Elements */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 max-w-6xl w-full">
                    {[
                        { icon: Heart, title: "Pure Love", desc: "Express yourself with custom animated reactions and themes.", color: "#FF6B81" },
                        { icon: MessageSquare, title: "Instant Chat", desc: "No delays, no limits. Just instant text and media sharing.", color: "#FFA6C1" },
                        { icon: Users, title: "Safe Circle", desc: "End-to-end encrypted spaces for you and your loved ones.", color: "#FF6B81" }
                    ].map((feature, i) => (
                        <div key={i} className="glass-pink p-8 rounded-[2rem] group hover:bg-[#FF6B81]/10 transition-all duration-500 hover:translate-y-[-10px]">
                            <div className="p-4 bg-white/5 rounded-2xl w-fit mb-6 group-hover:scale-110 transition-transform">
                                <feature.icon className="w-8 h-8" style={{ color: feature.color }} />
                            </div>
                            <h3 className="text-2xl font-black mb-2">{feature.title}</h3>
                            <p className="text-slate-400 font-medium leading-relaxed">{feature.desc}</p>
                        </div>
                    ))}
                </div>
            </main>

            {/* Footer */}
            <footer className="w-full py-12 px-8 flex flex-col md:flex-row justify-between items-center gap-8 border-t border-white/5 mt-20 glass">
                <div className="text-slate-500 text-xs font-bold tracking-[0.3em] uppercase">
                    &copy; 2026 JUST CHAT CREATIVE INC.
                </div>
                <div className="flex gap-8 text-xs font-black uppercase tracking-widest text-[#FF6B81]">
                    <a href="#" className="hover:text-white transition-colors">Privacy</a>
                    <a href="#" className="hover:text-white transition-colors">Safety</a>
                    <a href="#" className="hover:text-white transition-colors">Terms</a>
                </div>
                <div className="flex items-center gap-2 group cursor-pointer opacity-50 hover:opacity-100 transition-opacity">
                    <MousePointer2 className="w-4 h-4 text-[#FF6B81]" />
                    <span className="text-[10px] font-black uppercase">Built with Passion</span>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
