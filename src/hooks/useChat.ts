import { useState, useEffect, useCallback, useRef } from "react";
import { getSocket, disconnectSocket } from "@/services/socket";
import { fetchMessages } from "@/api.js";
import type { ChatMessage } from "@/types";

export function useChat(username: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [newMessageId, setNewMessageId] = useState<string | null>(null);
  const typingTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const socket = getSocket();
    socket.connect();

    socket.on("connect", () => {
      setConnected(true);
      setError(null);
    });
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", () => {
      setError("Unable to connect to server");
      setConnected(false);
    });

    socket.on("message", (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
      setNewMessageId(msg.id);
      setTimeout(() => setNewMessageId(null), 500);
    });

    socket.on("typing", (user: string) => {
      setTypingUsers((prev) => (prev.includes(user) ? prev : [...prev, user]));
      setTimeout(() => {
        setTypingUsers((prev) => prev.filter((u) => u !== user));
      }, 2000);
    });

    // Fetch history
    fetchMessages()
      .then((data: ChatMessage[]) => setMessages(data))
      .catch(() => {
        // API not available, use empty state
      })
      .finally(() => setLoading(false));

    return () => {
      disconnectSocket();
    };
  }, []);

  const sendMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      const socket = getSocket();
      const msg: ChatMessage = {
        id: crypto.randomUUID(),
        sender: username,
        text: text.trim(),
        timestamp: new Date().toISOString(),
      };
      socket.emit("sendMessage", msg);
      setMessages((prev) => [...prev, msg]);
      setNewMessageId(msg.id);
      setTimeout(() => setNewMessageId(null), 500);
    },
    [username]
  );

  const emitTyping = useCallback(() => {
    const socket = getSocket();
    socket.emit("typing", username);
  }, [username]);

  return { messages, connected, loading, error, typingUsers, newMessageId, sendMessage, emitTyping };
}
