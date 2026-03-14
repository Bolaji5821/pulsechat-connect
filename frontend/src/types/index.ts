export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'error';

export interface ChatMessage {
  id: string;
  conversation_id: number;
  sender: string;
  receiver: string;
  text: string;
  status: MessageStatus;
  created_at: string;
  updated_at: string;
  tempId?: string; // For optimistic UI
}

export interface Conversation {
  id: number;
  user_a: string;
  user_b: string;
  created_at: string;
}

export interface UserContextType {
  username: string;
  setUsername: (name: string) => void;
}
