import { Server as SocketIOServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import { db } from '../db/memory-db.js';

let ioInstance: SocketIOServer | null = null;

export function initSocketIO(server: HttpServer): SocketIOServer {
  ioInstance = new SocketIOServer(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  ioInstance.on('connection', (socket) => {
    // Join shop dashboard room
    socket.on('join-shop', (shopId: string) => {
      socket.join(`shop_${shopId}`);
      socket.emit('system-stats', db.getSystemStats());
    });

    // Join customer session room
    socket.on('join-session', (sessionId: string) => {
      socket.join(`session_${sessionId}`);
      const session = db.getSession(sessionId);
      if (session) {
        socket.emit('session-state', session);
      }
    });

    // Request system stats
    socket.on('request-stats', () => {
      socket.emit('system-stats', db.getSystemStats());
    });

    socket.on('disconnect', () => {
      // Disconnected
    });
  });

  // Broadcast system stats every 5 seconds to shop rooms
  setInterval(() => {
    if (ioInstance) {
      ioInstance.emit('system-stats', db.getSystemStats());
    }
  }, 5000);

  return ioInstance;
}

export function getIO(): SocketIOServer | null {
  return ioInstance;
}
