import { useState, useEffect, useCallback, useMemo } from 'react';
import { Socket } from 'socket.io-client';
import { ChatMessage, Conversation } from '@/types';
import { fetchMessages, fetchConversations } from '@/api.js';

export function useMessages(socket: Socket | null, username: string, currentConversationId: number | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [typingUser, setTypingUser] = useState<string | null>(null);

  // Fetch conversations
  useEffect(() => {
    if (username) {
      fetchConversations(username).then(setConversations).catch(console.error);
    }
  }, [username]);

  // Fetch messages for current conversation
  useEffect(() => {
    if (currentConversationId) {
      fetchMessages(currentConversationId).then(setMessages).catch(console.error);
    } else {
      setMessages([]);
    }
  }, [currentConversationId]);

  useEffect(() => {
    if (!socket) return;

    socket.on('message', (msg: ChatMessage) => {
      if (msg.conversation_id === currentConversationId) {
        setMessages(prev => [...prev, msg]);
        
        // Auto-mark as read if window is focused and it's for current conversation
        if (document.hasFocus()) {
          socket.emit('markAsRead', { messageIds: [msg.id], username });
        }
      }
      
      // Move conversation to top
      setConversations(prev => {
        const index = prev.findIndex(c => c.id === msg.conversation_id);
        if (index > -1) {
          const updated = [...prev];
          const [conv] = updated.splice(index, 1);
          return [conv, ...updated];
        }
        return prev;
      });
    });

    socket.on('newConversation', (conv: Conversation) => {
      setConversations(prev => {
        if (prev.some(c => c.id === conv.id)) return prev;
        return [conv, ...prev];
      });
    });

    socket.on('messageSent', (msg: ChatMessage) => {
      setMessages(prev => prev.map(m => m.tempId === msg.tempId ? msg : m));
      
      // Move conversation to top
      setConversations(prev => {
        const index = prev.findIndex(c => c.id === msg.conversation_id);
        if (index > -1) {
          const updated = [...prev];
          const [conv] = updated.splice(index, 1);
          return [conv, ...updated];
        }
        return prev;
      });
    });

    socket.on('messageStatusUpdate', ({ id, status }) => {
      setMessages(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    });

    socket.on('messagesRead', ({ messageIds, reader }) => {
      setMessages(prev => prev.map(m => messageIds.includes(m.id) ? { ...m, status: 'read' } : m));
    });

    socket.on('typing', ({ sender }) => {
      setTypingUser(sender);
    });

    socket.on('stopTyping', () => {
      setTypingUser(null);
    });

    return () => {
      socket.off('message');
      socket.off('newConversation');
      socket.off('messageSent');
      socket.off('messageStatusUpdate');
      socket.off('messagesRead');
      socket.off('typing');
      socket.off('stopTyping');
    };
  }, [socket, currentConversationId, username]);

  const sendMessage = useCallback((receiver: string, text: string) => {
    if (!socket || !text.trim()) return;

    const tempId = crypto.randomUUID();
    const optimisticMsg: ChatMessage = {
      id: tempId,
      tempId,
      conversation_id: currentConversationId || 0,
      sender: username,
      receiver,
      text: text.trim(),
      status: 'sending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    setMessages(prev => [...prev, optimisticMsg]);
    socket.emit('sendMessage', {
      sender: username,
      receiver,
      text: text.trim(),
      conversation_id: currentConversationId,
      tempId
    });
  }, [socket, username, currentConversationId]);

  const markAsRead = useCallback((messageIds: string[]) => {
    if (socket && messageIds.length > 0) {
      socket.emit('markAsRead', { messageIds, username });
    }
  }, [socket, username]);

  return { messages, conversations, typingUser, sendMessage, markAsRead };
}
