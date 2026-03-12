import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/context/UserContext";
import { useChat } from "@/hooks/useChat";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Send, WifiOff, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

const TypingIndicator = ({ users }: { users: string[] }) => {
  if (!users.length) return null;
  return (
    <div className="flex items-center gap-2 px-4 py-2 text-sm text-muted-foreground">
      <div className="flex gap-1">
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground inline-block" />
        <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground inline-block" />
      </div>
      <span>{users.join(", ")} typing…</span>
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

const Chat = () => {
  const { username } = useUser();
  const navigate = useNavigate();
  const { messages, connected, loading, error, typingUsers, newMessageId, sendMessage, emitTyping } = useChat(username);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!username) {
      navigate("/login");
    }
  }, [username, navigate]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingUsers]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage(input);
    setInput("");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    emitTyping();
  };

  const filteredTyping = typingUsers.filter((u) => u !== username);

  if (!username) return null;

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-primary" />
          <span className="font-display font-semibold text-lg">PulseChat</span>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${connected ? "bg-primary" : "bg-destructive"}`} />
          <span className="text-sm text-muted-foreground">{username}</span>
        </div>
      </header>

      {/* Disconnected banner */}
      {!connected && !loading && (
        <div className="flex items-center gap-2 px-4 py-2 bg-destructive/10 text-destructive text-sm">
          <WifiOff className="w-4 h-4" />
          Disconnected — trying to reconnect…
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-2 bg-destructive/10 text-destructive text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1">
        {loading ? (
          <MessageSkeleton />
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
                    className={`flex ${isOwn ? "justify-end" : "justify-start"} ${
                      newMessageId === msg.id ? "animate-pulse-message" : ""
                    }`}
                    data-testid="chat-message"
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm ${
                        isOwn
                          ? "bg-chat-sent text-chat-sent-foreground rounded-br-md"
                          : "bg-chat-received text-chat-received-foreground rounded-bl-md"
                      }`}
                    >
                      {!isOwn && (
                        <p className="text-xs font-semibold mb-1 opacity-70">{msg.sender}</p>
                      )}
                      <p>{msg.text}</p>
                      <p className={`text-[10px] mt-1 ${isOwn ? "text-chat-sent-foreground/60" : "text-muted-foreground"}`}>
                        {format(new Date(msg.timestamp), "h:mm a")}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <TypingIndicator users={filteredTyping} />
            <div ref={bottomRef} />
          </div>
        )}
      </ScrollArea>

      {/* Input */}
      <form onSubmit={handleSend} className="flex items-center gap-2 px-4 py-3 border-t border-border bg-card">
        <Input
          placeholder="Type a message…"
          value={input}
          onChange={handleInputChange}
          className="flex-1 h-11 text-base"
          data-testid="message-input"
          disabled={loading}
        />
        <Button type="submit" size="icon" className="h-11 w-11 shrink-0" disabled={!input.trim() || loading} data-testid="send-button">
          <Send className="w-5 h-5" />
        </Button>
      </form>
    </div>
  );
};

export default Chat;
