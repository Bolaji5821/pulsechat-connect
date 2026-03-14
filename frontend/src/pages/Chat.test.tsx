import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { UserProvider } from "@/context/UserContext";
import Chat from "@/pages/Chat";

// Mock useChat hook
const mockSendMessage = vi.fn();
const mockEmitTyping = vi.fn();

vi.mock("@/hooks/useChat", () => ({
  useChat: () => ({
    messages: [
      { id: "1", sender: "Alice", text: "Hello!", timestamp: new Date().toISOString() },
      { id: "2", sender: "TestUser", text: "Hi there!", timestamp: new Date().toISOString() },
    ],
    connected: true,
    loading: false,
    error: null,
    typingUsers: [],
    newMessageId: null,
    sendMessage: mockSendMessage,
    emitTyping: mockEmitTyping,
  }),
}));

// Mock navigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return { ...actual, useNavigate: () => mockNavigate };
});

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
    <BrowserRouter>
      <Chat />
    </BrowserRouter>
  );

describe("Chat", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders messages", () => {
    renderChat();
    const messages = screen.getAllByTestId("chat-message");
    expect(messages).toHaveLength(2);
    expect(screen.getByText("Hello!")).toBeInTheDocument();
    expect(screen.getByText("Hi there!")).toBeInTheDocument();
  });

  it("sends message on button click", () => {
    renderChat();
    const input = screen.getByTestId("message-input");
    const button = screen.getByTestId("send-button");

    fireEvent.change(input, { target: { value: "New message" } });
    fireEvent.click(button);

    expect(mockSendMessage).toHaveBeenCalledWith("New message");
  });

  it("shows sender name for other users", () => {
    renderChat();
    expect(screen.getByText("Alice")).toBeInTheDocument();
  });
});
