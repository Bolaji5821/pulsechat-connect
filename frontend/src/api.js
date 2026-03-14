const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

export async function fetchMessages(conversation_id) {
  const res = await fetch(`${API_BASE}/api/messages/${conversation_id}`);
  if (!res.ok) throw new Error("Failed to fetch messages");
  return res.json();
}

export async function checkUsernameAvailability(username) {
  const res = await fetch(`${API_BASE}/api/username/${username}`);
  if (!res.ok) throw new Error("Failed to check username");
  const data = await res.json();
  return data.available;
}

export async function createUser(username) {
  const res = await fetch(`${API_BASE}/api/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username })
  });
  if (!res.ok) throw new Error("Failed to create user");
  return res.json();
}

export async function fetchConversations(username) {
  const res = await fetch(`${API_BASE}/api/conversations?username=${username}`);
  if (!res.ok) throw new Error("Failed to fetch conversations");
  return res.json();
}

export async function searchUsers(query, currentUser) {
  const res = await fetch(`${API_BASE}/api/search?query=${query}&current_user=${currentUser}`);
  if (!res.ok) throw new Error("Failed to search users");
  return res.json();
}
