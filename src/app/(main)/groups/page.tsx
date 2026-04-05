'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

export default function RootGroupsPage() {
  const router = useRouter();
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-12 p-12 text-center animate-in fade-in duration-500">
      <h1 className="text-8xl font-black italic tracking-tighter mb-4 uppercase">Coming Soon</h1>
      <p className="text-slate-500 font-medium text-xl">Group chat functionality is currently under development. Stay tuned!</p>
      <button 
          onClick={() => router.push('/home')}
          className="px-10 py-5 bg-[#008577] hover:bg-[#00b2a0] rounded-3xl font-black text-xl italic tracking-tighter uppercase transition-all active:scale-95 shadow-lg shadow-[#008577]/20"
      >
          Return Home
      </button>
    </div>
  );
}
