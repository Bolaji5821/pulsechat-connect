const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

export async function fetchMessages() {
  const res = await fetch(`${API_BASE}/api/messages`);
  if (!res.ok) throw new Error("Failed to fetch messages");
  return res.json();
}
