import { useEffect, useState, useCallback } from 'react';
import { getSocket, disconnectSocket } from '@/services/socket';
import { Socket } from 'socket.io-client';

export function useSocket(username: string) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);

  useEffect(() => {
    if (!username) return;

    const s = getSocket(username);
    s.connect();

    s.on('connect', () => {
      setConnected(true);
      setReconnecting(false);
      console.log('Socket connected');
    });

    s.on('disconnect', () => {
      setConnected(false);
      console.log('Socket disconnected');
    });

    s.on('reconnect_attempt', () => {
      setReconnecting(true);
      console.log('Attempting to reconnect...');
    });

    s.on('reconnect', () => {
      setConnected(true);
      setReconnecting(false);
      console.log('Socket reconnected');
    });

    setSocket(s);

    return () => {
      disconnectSocket();
    };
  }, [username]);

  return { socket, connected, reconnecting };
}
