'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Check, X, Clock, Ghost, UserPlus, Info, Trash2 } from 'lucide-react';
import { userService } from '@/services/user.service';

const NotificationView = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const data = await userService.getPendingRequests();
      setRequests(data);
    } catch (err) {
      console.error('Error fetching requests', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async (connectionId: string) => {
    try {
      await userService.acceptRequest(connectionId);
      fetchRequests();
    } catch (err) {
      console.error('Error accepting request', err);
    }
  };

  const handleReject = async (connectionId: string) => {
    try {
      await userService.rejectRequest(connectionId);
      fetchRequests();
    } catch (err) {
      console.error('Error rejecting request', err);
    }
  };

  return (
    <div className="h-full flex flex-col p-12 overflow-y-auto animate-in fade-in duration-700 bg-[radial-gradient(circle_at_50%_0%,_#00857705,_var(--background))]">
      <div className="max-w-4xl mx-auto w-full">
        <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-[#008577]/10 rounded-lg text-[#00b2a0]">
                    <Bell size={18} fill="#008577" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 italic underline decoration-[#008577] underline-offset-4">Alert System</span>
            </div>
            <h1 className="text-7xl font-black italic tracking-tighter uppercase leading-[0.8] mb-4">
                RECENT<br/>
                <span className="text-[#008577]">SIGNALS</span>
            </h1>
            <p className="text-slate-500 text-lg font-medium max-w-lg leading-relaxed">Manage your secure connection requests and incoming communication alerts here.</p>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#008577]"></div>
          </div>
        ) : requests.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {requests.map((req) => (
              <div 
                key={req._id} 
                className="bg-[var(--card-bg)] border border-[var(--border-color)] rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6 hover:bg-[var(--card-bg)] hover:border-[#008577]/20 transition-all group overflow-hidden relative shadow-2xl"
              >
                <div className="absolute top-[-50%] left-[-10%] w-64 h-64 bg-[#008577]/5 rounded-full blur-3xl group-hover:scale-125 transition-transform duration-1000"></div>
                
                <div className="flex items-center gap-6 relative z-10">
                   <div className="relative">
                      <div className="w-16 h-16 rounded-2xl bg-[#1e293b]/50 border border-white/5 flex items-center justify-center text-2xl font-black italic text-slate-500 group-hover:scale-110 transition-transform">
                         {req.requester.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 border-4 border-[var(--background)] rounded-full animate-pulse shadow-lg shadow-emerald-500/50"></div>
                   </div>
                   <div>
                      <h3 className="text-2xl font-black text-[var(--text-primary)] italic tracking-tighter uppercase">@{req.requester.username}</h3>
                      <p className="text-xs text-slate-600 font-black uppercase tracking-[0.2em] mt-1 flex items-center gap-2">
                         <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div>
                         Pending Transmission
                      </p>
                   </div>
                </div>

                <div className="flex gap-4 relative z-10 w-full md:w-auto">
                   <button 
                      onClick={() => handleAccept(req._id)}
                      className="flex-1 md:flex-none px-8 py-5 bg-[#008577] hover:bg-[#00b2a0] text-white rounded-2xl transition-all flex items-center justify-center gap-3 shadow-xl shadow-[#008577]/20 font-black uppercase tracking-widest text-xs active:scale-95 group/btn"
                   >
                       <Check size={18} />
                       Accept User
                   </button>
                   <button 
                      onClick={() => handleReject(req._id)}
                      className="flex-1 md:flex-none px-8 py-5 bg-red-600/10 border border-red-500/20 text-red-500 hover:bg-red-600 hover:text-white rounded-2xl transition-all flex items-center justify-center gap-3 font-black uppercase tracking-widest text-xs active:scale-95"
                   >
                       <X size={18} />
                       Reject Signal
                   </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 opacity-30 text-center gap-8 grayscale">
              <div className="p-8 bg-white/5 rounded-full border border-white/5 relative">
                 <Bell size={80} className="text-slate-600" />
                 <div className="absolute -top-2 -right-2 p-3 bg-slate-800 rounded-full">
                    <Trash2 size={24} className="text-slate-400" />
                 </div>
              </div>
              <p className="font-black text-4xl tracking-tighter italic uppercase text-[var(--text-primary)]">All sectors clear.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationView;
