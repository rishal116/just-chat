'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { User, Mail, Lock, AlertCircle, Loader2, Sparkles } from 'lucide-react';

const SignupPage = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();

    const validateForm = () => {
        if (!username || !email || !password) {
            setError('All fields are required');
            return false;
        }
        if (username.length < 3) {
            setError('Username must be at least 3 characters');
            return false;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setError('Invalid email address');
            return false;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return false;
        }
        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001'}/api/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, email, password }),
                credentials: 'include',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Signup failed');
            }

            login(data.user);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[var(--background)]">
            {/* Romantic Background Accents */}
            <div className="absolute top-[-10%] right-[-5%] w-[45%] h-[45%] bg-[#FF6B81]/10 rounded-full blur-[120px]"></div>
            <div className="absolute bottom-[-10%] left-[-5%] w-[45%] h-[45%] bg-[#FFA6C1]/10 rounded-full blur-[120px]"></div>

            <div className="w-full max-w-md p-6 relative z-10">
                <div className="bg-[var(--card-bg)] backdrop-blur-2xl border border-[var(--border-color)] rounded-[3rem] p-8 md:p-12 shadow-2xl">
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-[22px] bg-[#FF6B81] mb-6 shadow-xl shadow-pink-200">
                            <Sparkles className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-4xl font-black text-[var(--text-primary)] mb-2 tracking-tight">Join the Circle</h1>
                        <p className="text-[var(--text-secondary)] font-medium text-lg">Start your heartwarming journey</p>
                    </div>

                    {error && (
                        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm p-4 rounded-2xl mb-8 flex items-start gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                            <AlertCircle className="w-5 h-5 shrink-0" />
                            <p className="font-semibold">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)] ml-1">Username</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#FF6B81] transition-colors">
                                    <User className="w-5 h-5" />
                                </div>
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => {
                                        setUsername(e.target.value);
                                        if (error) setError('');
                                    }}
                                    className="w-full bg-[var(--background)]/50 border border-[var(--border-color)] rounded-2xl pl-14 pr-4 py-3.5 text-[var(--text-primary)] placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-[#FF6B81]/5 focus:border-[#FF6B81]/30 transition-all duration-300 font-medium"
                                    placeholder="yourname"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)] ml-1">Email Address</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#FF6B81] transition-colors">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        if (error) setError('');
                                    }}
                                    className="w-full bg-[var(--background)]/50 border border-[var(--border-color)] rounded-2xl pl-14 pr-4 py-3.5 text-[var(--text-primary)] placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-[#FF6B81]/5 focus:border-[#FF6B81]/30 transition-all duration-300 font-medium"
                                    placeholder="you@hearts.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-secondary)] ml-1">Password</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#FF6B81] transition-colors">
                                    <Lock className="w-5 h-5" />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (error) setError('');
                                    }}
                                    className="w-full bg-[var(--background)]/50 border border-[var(--border-color)] rounded-2xl pl-14 pr-4 py-3.5 text-[var(--text-primary)] placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-[#FF6B81]/5 focus:border-[#FF6B81]/30 transition-all duration-300 font-medium"
                                    placeholder="At least 6 characters"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#FF6B81] hover:bg-[#fa526a] text-white font-bold py-4.5 rounded-[22px] shadow-xl shadow-pink-200 transition-all duration-300 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-6 text-lg"
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                    <span>Creating Soul...</span>
                                </>
                            ) : (
                                'Get Started'
                            )}
                        </button>
                    </form>

                    <p className="text-center mt-10 text-[var(--text-secondary)] font-medium">
                        Part of the circle?{' '}
                        <button onClick={() => window.location.href='/login'} className="text-[#FF6B81] hover:text-[#fa526a] font-bold transition-all underline decoration-2 underline-offset-8">
                            Sign In
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignupPage;
