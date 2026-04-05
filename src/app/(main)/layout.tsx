'use client';

import React, { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import InstagramTaskbar from '@/components/InstagramTaskbar';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--background)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#008577]"></div>
      </div>
    );
  }

  return (
    <main className="flex w-full h-screen overflow-hidden bg-[var(--background)] text-[var(--text-primary)]">
      <InstagramTaskbar logout={logout} />
      <div className="flex-1 overflow-y-auto pb-20 md:pb-0 h-full">
         {children}
      </div>
    </main>
  );
}
