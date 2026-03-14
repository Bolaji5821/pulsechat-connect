import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/context/UserContext";
import { useSocket } from "@/hooks/useSocket";
import { useMessages } from "@/hooks/useMessages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Send, WifiOff, AlertCircle, Check, CheckCheck, Clock, User, X } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { ChatMessage, MessageStatus } from "@/types";
import { searchUsers } from "@/api.js";

const StatusIcon = ({ status }: { status: MessageStatus }) => {
  switch (status) {
    case 'sending': return <Clock className="w-3 h-3 animate-pulse" />;
    case 'sent': return <Check className="w-3 h-3" />;
    case 'delivered': return <CheckCheck className="w-3 h-3" />;
    case 'read': return <CheckCheck className="w-3 h-3 text-blue-500" />;
    case 'error': return <AlertCircle className="w-3 h-3 text-destructive" />;
    default: return null;
  }
};

const TypingIndicator = ({ user }: { user: string | null }) => {
  if (!user) return null;
  return (
    <div className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground">
      <div className="flex gap-1">
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground inline-block" />
      </div>
      <span>{user} is typing…</span>
    </div>
  );
};

const MessageSkeleton = () => (
  <div className="space-y-3 max-w-2xl mx-auto p-4">
    {[...Array(5)].map((_, i) => (
      <div key={i} className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}>
        <Skeleton className={`h-14 rounded-2xl ${i % 2 === 0 ? "w-[60%]" : "w-[50%]"}`} />
      </div>
    ))}
  </div>
);

// XSS Prevention: Escape HTML
const escapeHTML = (str: string) => {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};

const Chat = () => {
  const { username } = useUser();
  const navigate = useNavigate();
  const [currentConversationId, setCurrentConversationId] = useState<number | null>(null);
  const [receiver, setReceiver] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ id: number; username: string }[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  const { socket, connected, reconnecting } = useSocket(username);
  const { messages, conversations, typingUser, sendMessage, markAsRead } = useMessages(socket, username, currentConversationId);
  
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!username) {
      navigate("/login");
    }
  }, [username, navigate]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUser]);

  // Mark messages as read when window is focused
  useEffect(() => {
    const handleFocus = () => {
      const unreadMessageIds = messages
        .filter(m => m.receiver === username && m.status !== 'read')
        .map(m => m.id);
      if (unreadMessageIds.length > 0) {
        markAsRead(unreadMessageIds);
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [messages, username, markAsRead]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !receiver.trim()) return;
    sendMessage(receiver.trim(), input);
    setInput("");
    
    if (socket) {
      socket.emit('stopTyping', { receiver: receiver.trim(), sender: username });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    if (socket && receiver.trim()) {
      socket.emit('typing', { receiver: receiver.trim(), sender: username });
    }
  };

  useEffect(() => {
    const handleSearch = async () => {
      if (searchQuery.trim().length > 0) {
        setIsSearching(true);
        try {
          const results = await searchUsers(searchQuery, username);
          setSearchResults(results);
        } catch (error) {
          console.error("Search failed:", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    };

    const timeoutId = setTimeout(handleSearch, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, username]);

  const handleSearchSelect = (user: { id: number; username: string }) => {
    setReceiver(user.username);
    const existingConv = conversations.find(
      (c) => c.user_a === user.username || c.user_b === user.username
    );
    if (existingConv) {
      setCurrentConversationId(existingConv.id);
    } else {
      setCurrentConversationId(null);
    }
    setSearchQuery("");
  };

  const handleConversationSelect = (conv: { id: number; user_a: string; user_b: string }) => {
    const otherUser = conv.user_a === username ? conv.user_b : conv.user_a;
    setReceiver(otherUser);
    setCurrentConversationId(conv.id);
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  if (!username) return null;

  return (
    <div className="h-screen flex bg-black text-white">
      {/* Sidebar */}
      <div className="w-64 border-r border-lime-400/20 flex flex-col bg-black">
        <div className="p-4 border-b border-lime-400/20">
          <h2 className="font-display font-semibold text-lg text-lime-400 mb-4">PulseChat</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9 bg-gray-900 border-lime-400/10 text-xs focus:border-lime-400/30"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2"
              >
                <X className="w-3 h-3 text-gray-500 hover:text-white" />
              </button>
            )}
          </div>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {searchQuery ? (
              <div className="space-y-1">
                <p className="px-2 py-1 text-[10px] font-bold text-gray-500 uppercase">Search Results</p>
                {isSearching ? (
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-10 w-full rounded-xl bg-gray-900" />
                    <Skeleton className="h-10 w-full rounded-xl bg-gray-900" />
                  </div>
                ) : searchResults.length > 0 ? (
                  searchResults.map(user => (
                    <button
                      key={user.id}
                      onClick={() => handleSearchSelect(user)}
                      className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-lime-400/10 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-[10px] border border-lime-400/20 group-hover:border-lime-400/40">
                        {getInitials(user.username)}
                      </div>
                      <span className="font-medium text-xs text-gray-300 group-hover:text-white">{user.username}</span>
                    </button>
                  ))
                ) : (
                  <p className="px-2 py-4 text-xs text-gray-600 text-center">No users found</p>
                )}
              </div>
            ) : (
              <div className="space-y-1">
                <p className="px-2 py-1 text-[10px] font-bold text-gray-500 uppercase">Conversations</p>
                {conversations.map(conv => {
                  const otherUser = conv.user_a === username ? conv.user_b : conv.user_a;
                  return (
                    <button
                      key={conv.id}
                      onClick={() => handleConversationSelect(conv)}
                      className={`w-full flex items-center gap-3 p-2 rounded-xl transition-colors ${
                        currentConversationId === conv.id ? "bg-lime-400/10 border border-lime-400/20" : "hover:bg-gray-900"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-[10px] border border-lime-400/20">
                        {getInitials(otherUser)}
                      </div>
                      <span className="font-medium text-xs truncate">{otherUser}</span>
                    </button>
                  );
                })}
                {conversations.length === 0 && (
                  <p className="text-[10px] text-gray-600 text-center mt-4">Start a search to chat</p>
                )}
              </div>
            )}
          </div>
        </ScrollArea>
        <div className="p-4 border-t border-lime-400/20 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-lime-400 flex items-center justify-center text-black font-bold">
            {getInitials(username)}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold">{username}</span>
            <div className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${connected ? "bg-lime-400" : "bg-destructive"}`} />
              <span className="text-[10px] text-gray-400">{connected ? "Online" : "Offline"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between px-4 py-3 border-b border-lime-400/20 bg-black">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-lime-400/10 flex items-center justify-center border border-lime-400/20">
              <User className="w-5 h-5 text-lime-400" />
            </div>
            <div>
              <Input
                placeholder="Chat with..."
                value={receiver}
                onChange={(e) => setReceiver(e.target.value)}
                className="h-8 w-40 bg-transparent border-none p-0 focus-visible:ring-0 text-white font-semibold"
              />
              <p className="text-[10px] text-gray-500">PulseChat v2.0</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {reconnecting && (
              <span className="text-xs text-lime-400 animate-pulse">Reconnecting...</span>
            )}
          </div>
        </header>

        {/* Messages */}
        <ScrollArea className="flex-1 bg-black">
          {!receiver ? (
            <div className="h-full flex items-center justify-center flex-col text-gray-500 gap-4">
              <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center border border-lime-400/20">
                <Send className="w-8 h-8 opacity-20" />
              </div>
              <p>Select a conversation or enter a username to start chatting</p>
            </div>
          ) : (
            <div className="space-y-3 max-w-2xl mx-auto px-4 py-4">
              <AnimatePresence initial={false}>
                {messages.map((msg) => {
                  const isOwn = msg.sender === username;
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                      data-testid="chat-message"
                    >
                      <div
                        className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                          isOwn
                            ? "bg-lime-400 text-black rounded-br-md font-medium shadow-[0_4px_12px_rgba(163,230,53,0.15)]"
                            : "bg-gray-900 text-white border border-lime-400/20 rounded-bl-md"
                        }`}
                      >
                        <p dangerouslySetInnerHTML={{ __html: escapeHTML(msg.text) }} />
                        <div className={`flex items-center justify-end gap-1 mt-1 ${isOwn ? "text-black/60" : "text-gray-500"}`}>
                          <p className="text-[10px]">
                            {msg.created_at ? format(new Date(msg.created_at), "h:mm a") : "..."}
                          </p>
                          {isOwn && <StatusIcon status={msg.status} />}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              <TypingIndicator user={typingUser} />
              <div ref={bottomRef} />
            </div>
          )}
        </ScrollArea>

        {/* Input */}
        <form onSubmit={handleSend} className="flex items-center gap-2 px-4 py-3 border-t border-lime-400/20 bg-black">
          <Input
            placeholder={receiver ? `Message ${receiver}...` : "Select someone to chat with"}
            value={input}
            onChange={handleInputChange}
            className="flex-1 h-11 text-base bg-gray-900 border-lime-400/20 text-white placeholder:text-gray-500 focus:border-lime-400/50"
            disabled={!receiver}
            data-testid="message-input"
          />
          <Button 
            type="submit" 
            size="icon" 
            className="h-11 w-11 shrink-0 bg-lime-400 hover:bg-lime-500 text-black" 
            disabled={!input.trim() || !receiver}
            data-testid="send-button"
          >
            <Send className="w-5 h-5" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Chat;
