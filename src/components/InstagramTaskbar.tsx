'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Search, MessageSquare, PlusSquare, User, Ghost, LogOut, Bell } from 'lucide-react';

interface InstagramTaskbarProps {
  logout: () => void;
}

const InstagramTaskbar: React.FC<InstagramTaskbarProps> = ({ logout }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  
  const tabs = [
    { id: 'home', icon: Home, label: 'Home', path: '/home' },
    { id: 'discover', icon: Search, label: 'Discover', path: '/discover' },
    { id: 'chat', icon: MessageSquare, label: 'Messages', path: '/chat' },
    { id: 'groups', icon: PlusSquare, label: 'Groups', path: '/groups' },
    { id: 'notifications', icon: Bell, label: 'Alerts', path: '/notifications' },
    { id: 'profile', icon: User, label: 'Profile', path: '/profile' },
  ];

  return (
    <>
      {/* Desktop Sidebar Container (Fixed overlay logic) */}
      <div className="hidden md:block w-16 h-full relative z-50 shrink-0">
        <motion.nav 
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          initial={false}
          animate={{ 
            width: isHovered ? 220 : 64,
            padding: isHovered ? "1.25rem" : "0.75rem",
            alignItems: isHovered ? "flex-start" : "center",
            boxShadow: isHovered ? "20px 0 50px -20px rgba(0,0,0,0.2)" : "none"
          }}
          transition={{ 
            type: "spring", 
            stiffness: 350, 
            damping: 35,
            duration: 0.3
          }}
          className="absolute top-0 left-0 h-full border-r border-[var(--border-color)] bg-[var(--sidebar-bg)] flex flex-col transition-colors duration-500 z-[100]"
        >
          {/* Brand Logo with Motion */}
          <motion.div 
            onClick={() => router.push('/home')}
            className={`flex items-center gap-3 mb-12 group cursor-pointer w-full ${isHovered ? 'px-3' : 'justify-center'}`}
          >
            <div className="p-2 bg-[#FF6B81] rounded-xl group-hover:rotate-12 transition-transform duration-300 shadow-lg shadow-pink-500/20 shrink-0">
              <Ghost className="w-4 h-4 text-white" />
            </div>
            <AnimatePresence>
              {isHovered && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="text-lg font-black tracking-tighter text-[var(--text-primary)] whitespace-nowrap"
                >
                  JUST CHAT
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Navigation Tabs */}
          <div className="flex-1 flex flex-col gap-3 w-full">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = pathname?.startsWith(tab.path);
              
              return (
                <button
                  key={tab.id}
                  onClick={() => router.push(tab.path)}
                  className={`flex items-center transition-all duration-300 font-bold tracking-tight text-xs group relative w-full ${
                    isHovered ? 'gap-3.5 px-3 py-3.5 rounded-2xl' : 'justify-center h-12 rounded-xl'
                  } ${
                    isActive 
                    ? 'bg-pink-500/5 text-[var(--text-primary)] border-l-2 border-[#FF6B81]' 
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-pink-500/5'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-all duration-300 shrink-0 ${isActive ? 'text-[#FF6B81] scale-110' : 'group-hover:scale-110'}`} />
                  
                  <AnimatePresence>
                    {isHovered && (
                      <motion.span 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.2, delay: 0.05 }}
                        className="whitespace-nowrap overflow-hidden"
                      >
                          {tab.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  
                  {/* Tooltip (only when NOT hovered) */}
                   {!isHovered && (
                     <div className="absolute left-full ml-6 px-3 py-2 bg-[var(--sidebar-bg)] border border-[var(--border-color)] rounded-lg text-[10px] opacity-0 pointer-events-none group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all font-black uppercase tracking-[0.2em] z-50 shadow-2xl whitespace-nowrap text-[var(--text-primary)]">
                       {tab.label}
                     </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-auto w-full space-y-1.5">
            {/* Logout Button */}
            <button 
              onClick={logout}
              className={`flex items-center text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/5 transition-all duration-300 font-bold tracking-tight text-xs w-full ${
                isHovered ? 'gap-3.5 px-3 py-3.5 rounded-2xl' : 'justify-center h-12 rounded-xl'
              }`}
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <AnimatePresence>
                {isHovered && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="whitespace-nowrap overflow-hidden"
                  >
                    Logout
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </motion.nav>
      </div>

      {/* Mobile Bottom Bar (Stay as is) */}
      <nav className="fixed bottom-0 left-0 right-0 h-16 bg-[var(--background)]/90 backdrop-blur-3xl border-t border-[var(--border-color)] md:hidden flex items-center justify-around px-2 z-50">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname?.startsWith(tab.path);
          return (
            <button
              key={tab.id}
              onClick={() => router.push(tab.path)}
              className="flex flex-col items-center justify-center gap-1 w-full"
            >
              <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-[#FF6B81]/10' : ''}`}>
                <Icon className={`w-5 h-5 transition-all ${isActive ? 'text-[#FF6B81]' : 'text-[var(--text-secondary)]'}`} />
              </div>
            </button>
          );
        })}
      </nav>
    </>
  );
};

export default InstagramTaskbar;
