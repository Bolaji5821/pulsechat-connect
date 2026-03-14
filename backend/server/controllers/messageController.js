const { validationResult } = require('express-validator');
const { db } = require('../db');

const checkUsername = (req, res) => {
  const { username } = req.params;
  try {
    const row = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    res.json({ available: !row });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check username' });
  }
};

const createUser = (req, res) => {
  const { username } = req.body;
  try {
    const stmt = db.prepare(`
      INSERT INTO users (username) VALUES (?)
      ON CONFLICT(username) DO UPDATE SET username = excluded.username
      RETURNING *
    `);
    const user = stmt.get(username);
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create user' });
  }
};

const getConversations = (req, res) => {
  const { username } = req.query;
  try {
    const rows = db.prepare(`
      SELECT * FROM conversations 
      WHERE user_a = ? OR user_b = ? 
      ORDER BY created_at DESC
    `).all(username, username);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
};

const getMessages = (req, res) => {
  const { conversation_id } = req.params;
  try {
    const rows = db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC').all(conversation_id);
    res.json(rows.map(msg => ({
      ...msg,
      id: msg.id.toString()
    })));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

const createMessage = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { sender, receiver, text, conversation_id } = req.body;

  try {
    let convId = conversation_id;
    if (!convId) {
      const user_a = sender < receiver ? sender : receiver;
      const user_b = sender < receiver ? receiver : sender;
      
      const convStmt = db.prepare(`
        INSERT INTO conversations (user_a, user_b) VALUES (?, ?)
        ON CONFLICT(user_a, user_b) DO UPDATE SET user_a = excluded.user_a
        RETURNING id
      `);
      const conv = convStmt.get(user_a, user_b);
      convId = conv.id;
    }

    const stmt = db.prepare(`
      INSERT INTO messages (conversation_id, sender, receiver, text)
      VALUES (?, ?, ?, ?)
      RETURNING *
    `);
    const message = stmt.get(convId, sender, receiver, text);

    res.status(201).json({
      ...message,
      id: message.id.toString()
    });
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ error: 'Failed to create message' });
  }
};

const searchUsers = (req, res) => {
  const { query, current_user } = req.query;
  if (!query) return res.json([]);
  
  try {
    const rows = db.prepare(`
      SELECT id, username 
      FROM users 
      WHERE username LIKE ? AND username != ?
      LIMIT 10
    `).all(`%${query}%`, current_user);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search users' });
  }
};

module.exports = {
  checkUsername,
  createUser,
  getConversations,
  getMessages,
  createMessage,
  searchUsers
};
