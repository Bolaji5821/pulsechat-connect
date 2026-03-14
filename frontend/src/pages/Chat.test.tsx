import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import Chat from "@/pages/Chat";

// Mock hooks
const mockSendMessage = vi.fn();
const mockMarkAsRead = vi.fn();

vi.mock("@/hooks/useSocket", () => ({
  useSocket: () => ({
    socket: { emit: vi.fn(), on: vi.fn(), off: vi.fn() },
    connected: true,
    reconnecting: false,
  }),
}));

vi.mock("@/hooks/useMessages", () => ({
  useMessages: (_socket: unknown, _username: string, currentConversationId: number | null) => ({
    messages: currentConversationId ? [
      { id: "1", sender: "Alice", receiver: "TestUser", text: "Hello!", status: "read", created_at: new Date().toISOString() },
      { id: "2", sender: "TestUser", receiver: "Alice", text: "Hi there!", status: "sent", created_at: new Date().toISOString() },
    ] : [],
    conversations: [
      { id: 1, user_a: "Alice", user_b: "TestUser", created_at: new Date().toISOString() }
    ],
    typingUser: null,
    sendMessage: mockSendMessage,
    markAsRead: mockMarkAsRead,
  }),
}));

// Mock API
vi.mock("@/api.js", () => ({
  searchUsers: vi.fn(() => Promise.resolve([])),
}));

// Mock useUser to return a username
vi.mock("@/context/UserContext", async () => {
  const actual = await vi.importActual("@/context/UserContext");
  return {
    ...actual,
    useUser: () => ({ username: "TestUser", setUsername: vi.fn() }),
  };
});

const renderChat = () =>
  render(
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Chat />
    </BrowserRouter>
  );

describe("Chat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders empty state initially", () => {
    renderChat();
    expect(screen.getByText(/Select a conversation or enter a username to start chatting/i)).toBeInTheDocument();
  });

  it("renders messages when a conversation is selected", async () => {
    renderChat();
    
    // Click on Alice in the sidebar
    const aliceButton = screen.getByText("Alice");
    fireEvent.click(aliceButton);

    const messages = await screen.findAllByTestId("chat-message");
    expect(messages).toHaveLength(2);
    expect(screen.getByText("Hello!")).toBeInTheDocument();
    expect(screen.getByText("Hi there!")).toBeInTheDocument();
  });

  it("sends message on button click", async () => {
    renderChat();
    
    // Select Alice first
    fireEvent.click(screen.getByText("Alice"));

    const input = screen.getByTestId("message-input");
    const button = screen.getByTestId("send-button");

    fireEvent.change(input, { target: { value: "New message" } });
    fireEvent.click(button);

    expect(mockSendMessage).toHaveBeenCalledWith("Alice", "New message");
  });

  it("shows sender name for other users' messages in sidebar", () => {
    renderChat();
    expect(screen.getByText("Alice")).toBeInTheDocument();
  });
});
