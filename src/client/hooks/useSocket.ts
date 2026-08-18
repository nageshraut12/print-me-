import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { SystemHealthStats } from '../../shared/types.js';

export function useSocket(roomType?: 'shop' | 'session', roomId?: string) {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [stats, setStats] = useState<SystemHealthStats | null>(null);

  useEffect(() => {
    const socket = io('/', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      if (roomType === 'shop' && roomId) {
        socket.emit('join-shop', roomId);
      } else if (roomType === 'session' && roomId) {
        socket.emit('join-session', roomId);
      }
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('system-stats', (newStats: SystemHealthStats) => {
      setStats(newStats);
    });

    return () => {
      socket.disconnect();
    };
  }, [roomType, roomId]);

  return {
    socket: socketRef.current,
    isConnected,
    stats,
  };
}
