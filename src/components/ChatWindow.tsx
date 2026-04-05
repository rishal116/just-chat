'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { messageService } from '@/services/message.service';
import { e2ee } from '@/utils/crypto';
import { Send, Ghost, Info, Plus, Smile, ShieldCheck, Lock, Unlock, AlertTriangle, Mic, MicOff, StopCircle, Play, Pause, Trash2 } from 'lucide-react';
import EmojiPicker, { Theme as EmojiTheme } from 'emoji-picker-react';

interface ChatWindowProps {
  selectedUser: any;
}

const VoiceMessage: React.FC<{ src: string, duration: number, isMe: boolean, formatDuration: (s: number) => string }> = ({ src, duration, isMe, formatDuration }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-3 py-1 min-w-[200px]">
      <button 
        onClick={togglePlayback}
        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90 ${isMe ? 'bg-white/20 hover:bg-white/30' : 'bg-[#FF6B81]/10 text-[#FF6B81] hover:bg-[#FF6B81]/20'}`}
      >
        {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
      </button>
      <div className="flex-1">
        <audio 
          ref={audioRef} 
          src={src} 
          onTimeUpdate={handleTimeUpdate} 
          onEnded={handleEnded}
          className="hidden" 
        />
        <div className={`h-1.5 w-full rounded-full ${isMe ? 'bg-white/30' : 'bg-slate-200'} mb-1.5 overflow-hidden`}>
          <div 
            className={`h-full rounded-full transition-all duration-300 ${isMe ? 'bg-white' : 'bg-[#FF6B81]'}`} 
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-bold opacity-70">
            {isPlaying ? formatDuration(Math.floor(currentTime)) : formatDuration(duration)}
          </span>
          <span className="text-[10px] font-black uppercase tracking-widest opacity-50">
            {isPlaying ? 'Playing' : 'Voice'}
          </span>
        </div>
      </div>
    </div>
  );
};

const ChatWindow: React.FC<ChatWindowProps> = ({ selectedUser }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const { user, privateKey } = useAuth();
  const { socket, isConnected, onlineUsers } = useSocket();
  const [otherIsTyping, setOtherIsTyping] = useState(false);
  const [otherIsRecording, setOtherIsRecording] = useState(false);
  const [sharedKey, setSharedKey] = useState<CryptoKey | null>(null);
  
  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingIntervalRef = useRef<any>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const myId = user?.id || (user as any)?._id;
  const contactId = selectedUser?._id || selectedUser?.id;
  const isOnline = contactId && onlineUsers ? onlineUsers.includes(contactId) : false;

  useEffect(() => {
    const initE2E = async () => {
        if (privateKey && selectedUser?.publicKey) {
            try {
                const myPriv = await e2ee.importPrivateKey(privateKey);
                const theirPub = await e2ee.importPublicKey(selectedUser.publicKey);
                const derived = await e2ee.deriveKey(myPriv, theirPub);
                setSharedKey(derived);
            } catch (err) {
                console.error('Failed to establish signal lock', err);
            }
        }
    };
    initE2E();
  }, [privateKey, selectedUser]);

  useEffect(() => {
    fetchHistory();
    if (socket && myId && contactId) {
       socket.emit('join-chat', { senderId: myId, receiverId: contactId });
    }
  }, [contactId, socket, myId, sharedKey]);

  useEffect(() => {
    if (!socket) return;

    const handleMessage = async (data: any) => {
        if (data.iv && sharedKey) {
            try {
                data.text = await e2ee.decrypt(data.text, data.iv, sharedKey);
            } catch (e) {
                data.text = '[ DECRYPTION FAILED ]';
            }
        }
        setMessages((prev) => [...prev, data]);
        scrollToBottom();
    };

    const handleTyping = (data: any) => {
        if (data.userId === contactId) {
            setOtherIsTyping(data.isTyping);
        }
    };

    const handleRecordingNotification = (data: any) => {
        if (data.userId === contactId) {
            setOtherIsRecording(data.isRecording);
        }
    };

    socket.on('receive-message', handleMessage);
    socket.on('is-typing', handleTyping);
    socket.on('is-recording', handleRecordingNotification);

    return () => {
      socket.off('receive-message', handleMessage);
      socket.off('is-typing', handleTyping);
      socket.off('is-recording', handleRecordingNotification);
    };
  }, [socket, contactId, sharedKey]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchHistory = async () => {
    if (!contactId) return;
    try {
        const history = await messageService.getMessages(contactId);
        const decryptedHistory = await Promise.all(history.map(async (msg: any) => {
            if (msg.type === 'text' && msg.iv && msg.text && sharedKey) {
                try {
                    return { ...msg, text: await e2ee.decrypt(msg.text, msg.iv, sharedKey) };
                } catch (e) {
                    return { ...msg, text: '[ DECRYPTION FAILED ]' };
                }
            }
            return msg;
        }));
        setMessages(decryptedHistory);
    } catch (err) {
        console.error('Error fetching history', err);
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const handleSend = async (audioData?: { blob: Blob, base64: string, duration: number }) => {
    if (!socket || !myId || !contactId) return;
    
    const isAudio = !!audioData;
    if (!isAudio && !message.trim()) return;
    
    const plainText = isAudio ? '' : message;
    if (!isAudio) setMessage('');

    try {
        let textToSend = plainText;
        let ivToSend = '';
        if (sharedKey && !isAudio) {
            const { encrypted, iv } = await e2ee.encrypt(plainText, sharedKey);
            textToSend = encrypted;
            ivToSend = iv;
        }

        const payload: any = {
            senderId: myId,
            receiverId: contactId,
            type: isAudio ? 'audio' : 'text',
        };

        if (isAudio) {
            payload.text = audioData.base64;
            payload.duration = audioData.duration;
        } else {
            payload.text = textToSend;
            payload.iv = ivToSend;
        }

        socket.emit('send-message', payload);
        
        await messageService.sendMessage(contactId, {
            text: payload.text,
            iv: payload.iv,
            type: payload.type,
            duration: payload.duration
        });

        setMessages(prev => [...prev, {
            sender: myId,
            text: isAudio ? audioData.base64 : plainText,
            type: payload.type,
            duration: payload.duration,
            createdAt: new Date().toISOString(),
            isEncrypted: !isAudio && !!sharedKey
        }]);
    } catch (err) {
        console.error('Signal transmission failure:', err);
    }
    
    if (!isAudio) {
        socket.emit('typing', { senderId: myId, receiverId: contactId, isTyping: false });
    }
  };

  // Recording Logic
  const startRecording = async () => {
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mediaRecorder = new MediaRecorder(stream);
          mediaRecorderRef.current = mediaRecorder;
          audioChunksRef.current = [];

          mediaRecorder.ondataavailable = (event) => {
              if (event.data.size > 0) {
                  audioChunksRef.current.push(event.data);
              }
          };

          mediaRecorder.onstop = async () => {
              const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
              const reader = new FileReader();
              reader.readAsDataURL(audioBlob);
              reader.onloadend = () => {
                  const base64Audio = reader.result as string;
                  handleSend({ blob: audioBlob, base64: base64Audio, duration: recordingDuration });
              };
              stream.getTracks().forEach(track => track.stop());
          };

          socket?.emit('recording', { senderId: myId, receiverId: contactId, isRecording: true });
          mediaRecorder.start();
          setIsRecording(true);
          setRecordingDuration(0);
          
          recordingIntervalRef.current = setInterval(() => {
              setRecordingDuration(prev => prev + 1);
          }, 1000);
      } catch (err) {
          console.error('Uplink failed to access microphone:', err);
      }
  };

  const stopRecording = () => {
      if (mediaRecorderRef.current && isRecording) {
          mediaRecorderRef.current.stop();
          setIsRecording(false);
          clearInterval(recordingIntervalRef.current);
          socket?.emit('recording', { senderId: myId, receiverId: contactId, isRecording: false });
      }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current) {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
        mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
    clearInterval(recordingIntervalRef.current);
    socket?.emit('recording', { senderId: myId, receiverId: contactId, isRecording: false });
  };

  const formatDuration = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTypingChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    if (!socket || !myId || !contactId) return;
    socket.emit('typing', { senderId: myId, receiverId: contactId, isTyping: true });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
        if (contactId) socket.emit('typing', { senderId: myId, receiverId: contactId, isTyping: false });
    }, 2000);
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--background)] h-full text-[var(--text-primary)] relative overflow-hidden transition-colors duration-300">
      {/* Friendly Romantic Header */}
      <header className="h-16 md:h-20 border-b border-[var(--border-color)] bg-[var(--sidebar-bg)]/70 backdrop-blur-xl px-4 md:px-8 flex items-center justify-between z-40 shrink-0 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-tr from-[#FF6B81] to-[#FFA6C1] flex items-center justify-center text-lg font-bold text-white shadow-md shadow-pink-200">
                {selectedUser?.username?.charAt(0).toUpperCase()}
            </div>
            <div className={`absolute bottom-0.5 right-0.5 w-3 h-3 ${isOnline ? 'bg-emerald-500' : 'bg-slate-300'} border-2 border-[var(--sidebar-bg)] rounded-full`}></div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
                <h2 className="font-bold text-base md:text-lg tracking-tight text-[var(--text-primary)]">{selectedUser?.username}</h2>
                {sharedKey && <ShieldCheck size={14} className="text-[#FF6B81] opacity-70" />}
            </div>
            <p className={`text-[11px] font-medium ${isOnline ? 'text-emerald-500' : 'text-slate-400'}`}>
                {isOnline ? 'online' : 'away'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="p-2.5 rounded-full hover:bg-[var(--card-bg)] transition-colors text-slate-400 hover:text-[#FF6B81]">
            <Info size={20} />
          </button>
        </div>
      </header>

      {/* Romantic Message List */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 md:space-y-5 bg-[var(--background)]"
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-60 gap-4">
            <div className="w-20 h-20 bg-[var(--card-bg)] rounded-full flex items-center justify-center text-[#FF6B81] shadow-soft">
                <Smile size={40} />
            </div>
            <p className="text-sm font-medium text-slate-500">Start a sweet conversation...</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const senderId = msg.sender?._id || msg.sender;
            const isMe = senderId === myId;
            const isAudio = msg.type === 'audio';
            
            return (
                <div key={msg._id || i} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300 transition-all`}>
                  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} gap-1 max-w-[85%] md:max-w-[60%]`}>
                    <div className={`px-5 py-3 rounded-[18px] transition-shadow relative shadow-sm hover:shadow-md ${
                      isMe 
                      ? 'bg-[#FF6B81] text-white rounded-tr-[4px]' 
                      : 'bg-[var(--bubble-them)] text-[var(--text-primary)] rounded-tl-[4px]'
                    }`}>
                      {isAudio ? (
                        <VoiceMessage 
                          src={msg.text} 
                          duration={msg.duration || 0} 
                          isMe={isMe} 
                          formatDuration={formatDuration} 
                        />
                      ) : (
                        <p className="text-[14px] md:text-[15px] leading-relaxed font-medium">{msg.text || msg.content}</p>
                      )}
                    </div>
                    <span className="text-[10px] font-medium opacity-40 px-2 text-[var(--text-primary)]">
                        {msg.createdAt && new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
            );
          })
        )}
        
        {(otherIsTyping || otherIsRecording) && (
            <div className="flex justify-start items-center gap-3 animate-in fade-in slide-in-from-left-2 duration-500">
                <div className="px-5 py-4 rounded-[22px] bg-[var(--bubble-them)] rounded-tl-[4px] flex items-center gap-3 shadow-md border border-pink-500/5">
                    <div className="flex gap-1.5">
                        <div className={`w-2 h-2 ${otherIsRecording ? 'bg-rose-500 animate-pulse' : 'bg-[#FF6B81] animate-bounce' } rounded-full`}></div>
                        <div className={`w-2 h-2 ${otherIsRecording ? 'bg-rose-500 animate-pulse' : 'bg-[#FF6B81] animate-bounce' } rounded-full [animation-delay:0.2s]`}></div>
                        <div className={`w-2 h-2 ${otherIsRecording ? 'bg-rose-500 animate-pulse' : 'bg-[#FF6B81] animate-bounce' } rounded-full [animation-delay:0.4s]`}></div>
                    </div>
                    <span className="text-xs font-black uppercase tracking-widest text-[#FF6B81]">
                        {otherIsRecording ? 'Recording Audio...' : 'Typing...'}
                    </span>
                </div>
            </div>
        )}
      </div>

      {/* Romantic Input Area */}
      <div className="p-4 md:p-6 bg-[var(--background)] relative">
        {/* Full Featured Emoji Picker */}
        {showEmojiPicker && (
          <div className="absolute bottom-[100px] left-6 shadow-2xl animate-in zoom-in-50 duration-200 z-50">
            <EmojiPicker 
              theme={EmojiTheme.LIGHT}
              onEmojiClick={(emojiData) => {
                setMessage(prev => prev + emojiData.emoji);
                // Keep picker open or close? User usually wants to add more than one. 
                // But let's close for now or leave it. 
              }}
              autoFocusSearch={false}
              skinTonesDisabled
              searchPlaceHolder="Search emojis..."
            />
          </div>
        )}

        <div className="max-w-4xl mx-auto flex items-end gap-2 p-2 bg-[var(--card-bg)] rounded-[24px] shadow-soft border border-pink-500/10 transition-all focus-within:border-[#FF6B81]/40 focus-within:ring-4 focus-within:ring-[#FF6B81]/5 relative overflow-hidden">
          
          {isRecording ? (
             <div className="flex-1 flex items-center justify-between px-4 py-2 animate-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-black text-rose-500 uppercase tracking-widest">
                      Recording {formatDuration(recordingDuration)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={cancelRecording} className="p-3 text-slate-400 hover:text-rose-500 transition-colors">
                    <Trash2 size={20} />
                  </button>
                  <button 
                    onClick={stopRecording}
                    className="flex items-center gap-2 bg-[#FF6B81] hover:bg-[#fa526a] px-5 py-2.5 rounded-full text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-pink-200 transition-all active:scale-95"
                  >
                    <StopCircle size={18} />
                    <span>Stop & Send</span>
                  </button>
                </div>
             </div>
          ) : (
            <>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setMessage(prev => prev + ` [Attachment: ${file.name}] `);
                  }
                }}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-3 hover:bg-pink-500/5 rounded-full text-slate-400 hover:text-[#FF6B81] transition-colors"
                title="Send Attachment"
              >
                <Plus size={22} className="rotate-45" />
              </button>
              
              <button 
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className={`p-3 hide-mobile hover:bg-pink-500/5 rounded-full transition-colors ${showEmojiPicker ? 'text-[#FF6B81] bg-pink-500/5' : 'text-slate-400 hover:text-[#FF6B81]'}`}
              >
                <Smile size={22} />
              </button>
              
              <textarea 
                rows={1}
                value={message}
                onChange={handleTypingChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Type your heart out..."
                className="flex-1 bg-transparent border-none py-3 text-[var(--text-primary)] placeholder-slate-500 focus:outline-none focus:ring-0 resize-none font-medium text-sm md:text-base px-2"
              ></textarea>

              <button 
                onClick={startRecording}
                className="p-3 hover:bg-pink-500/5 rounded-full text-slate-400 hover:text-[#FF6B81] transition-colors"
                title="Record Voice Message"
              >
                <Mic size={22} />
              </button>

              <button 
                onClick={() => handleSend()}
                disabled={!message.trim()}
                className="p-3.5 bg-[#FF6B81] hover:bg-[#fa526a] rounded-full text-white transition-all active:scale-90 disabled:opacity-30 shadow-lg shadow-pink-200"
              >
                <Send size={20} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
