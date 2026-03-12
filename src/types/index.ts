export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
}

export interface UserContextType {
  username: string;
  setUsername: (name: string) => void;
}
