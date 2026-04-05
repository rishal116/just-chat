import { io, Socket } from 'socket.io-client';

const socketURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:5001';

export const socket: Socket = io(socketURL, {
  transports: ['websocket'],
  autoConnect: false, // We'll manage connection manually or via Context
  withCredentials: true,
});

export default socket;
