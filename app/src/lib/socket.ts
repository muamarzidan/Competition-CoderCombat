import { io, type Socket } from 'socket.io-client';

import { SERVER_URL } from './http';


let socket: Socket | null = null;
let token: string | null = null;

export function getSocket(nextToken: string | null): Socket {
  if (!socket) {
    token = nextToken;
    socket = io(SERVER_URL, {
      transports: ['websocket'],
      autoConnect: true,
      auth: nextToken ? { token: nextToken } : {},
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 500,
    });
    return socket;
  };

  if (nextToken !== token) {
    token = nextToken;
    socket.auth = nextToken ? { token: nextToken } : {};
    if (nextToken) {
      if (!socket.connected) socket.connect();
    } else {
      socket.disconnect();
    };
  };

  return socket;
};
