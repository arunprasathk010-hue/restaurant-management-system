import { Server } from 'socket.io';

let io = null;
const userSockets = new Map(); // Map: userId -> Set of socketIds

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: '*', // Allow connections from frontend
      methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket Connected: ${socket.id}`);

    // Join room based on user role/id
    socket.on('join', ({ userId, role }) => {
      socket.join(userId);
      
      // Map user id to socket id
      if (!userSockets.has(userId)) {
        userSockets.set(userId, new Set());
      }
      userSockets.get(userId).add(socket.id);

      // Join role rooms
      if (role) {
        socket.join(role);
        console.log(`Socket ${socket.id} joined role room: ${role}`);
      }
      console.log(`User ${userId} active on socket ${socket.id}`);
    });

    // Handle manual disconnect
    socket.on('disconnect', () => {
      console.log(`Socket Disconnected: ${socket.id}`);
      for (const [userId, sockets] of userSockets.entries()) {
        if (sockets.has(socket.id)) {
          sockets.delete(socket.id);
          if (sockets.size === 0) {
            userSockets.delete(userId);
          }
          console.log(`Removed socket mapping for user ${userId}`);
          break;
        }
      }
    });
  });

  return io;
};

// Send real-time notification to a specific user
export const notifyUser = (userId, eventName, data) => {
  if (io) {
    io.to(userId.toString()).emit(eventName, data);
  }
};

// Broadcast to a specific role room (e.g. 'kitchen', 'admin')
export const broadcastToRole = (role, eventName, data) => {
  if (io) {
    io.to(role).emit(eventName, data);
  }
};

// Global broadcast
export const broadcastGlobal = (eventName, data) => {
  if (io) {
    io.emit(eventName, data);
  }
};

export { io };
