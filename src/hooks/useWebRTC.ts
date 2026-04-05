import { useEffect, useState, useRef } from 'react';
import Peer, { MediaConnection } from 'peerjs';
import { useSocket } from '../context/SocketContext';

export const useWebRTC = (userId: string) => {
  const [peer, setPeer] = useState<Peer | null>(null);
  const [peerId, setPeerId] = useState<string>('');
  const [incomingCall, setIncomingCall] = useState<MediaConnection | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const { socket } = useSocket();

  useEffect(() => {
    // Initialize PeerJS with explicit user ID to match our socket/user logic if possible
    // or let it generate one and map it in the backend
    const newPeer = new Peer(userId);
    
    newPeer.on('open', (id) => {
      setPeerId(id);
      console.log('My peer ID is: ' + id);
      // Notify server of our peer ID mapping
      if (socket) {
        socket.emit('register-peer', { userId, peerId: id });
      }
    });

    newPeer.on('call', (call) => {
      // Incoming call
      setIncomingCall(call);
    });

    setPeer(newPeer);

    return () => {
      newPeer.destroy();
    };
  }, [socket, userId]);

  const answerCall = async () => {
    if (!incomingCall) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      incomingCall.answer(stream); // Answer the call with an A/V stream.
      
      incomingCall.on('stream', (remoteStream) => {
        setRemoteStream(remoteStream);
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStream;
        }
      });
    } catch (err) {
      console.error('Failed to get local stream', err);
    }
  };

  const makeCall = async (remotePeerId: string, video: boolean = true) => {
    if (!peer) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video, audio: true });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      const call = peer.call(remotePeerId, stream);
      
      call.on('stream', (remoteStream) => {
        setRemoteStream(remoteStream);
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStream;
        }
      });
    } catch (err) {
      console.error('Failed to get local stream', err);
    }
  };

  return {
    peerId,
    incomingCall,
    answerCall,
    makeCall,
    localVideoRef,
    remoteVideoRef,
    remoteStream
  };
};
