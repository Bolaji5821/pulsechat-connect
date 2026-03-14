const request = require('supertest');
const express = require('express');
const db = require('../db');
const messageRoutes = require('../routes/messages');

const app = express();
app.use(express.json());
app.use('/api', messageRoutes);

beforeAll(() => {
  db.initDb();
});

beforeEach(() => {
  db.exec('DELETE FROM messages');
  db.exec('DELETE FROM conversations');
  db.exec('DELETE FROM users');
});

describe('POST /api/users', () => {
  it('should create a new user', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ username: 'Alice' });
    
    expect(response.status).toBe(201);
    expect(response.body.username).toBe('Alice');
  });
});

describe('GET /api/username/:username', () => {
  it('should check username availability', async () => {
    db.prepare('INSERT INTO users (username) VALUES (?)').run('Alice');
    
    const response1 = await request(app).get('/api/username/Alice');
    expect(response1.body.available).toBe(false);
    
    const response2 = await request(app).get('/api/username/Bob');
    expect(response2.body.available).toBe(true);
  });
});

describe('POST /api/messages', () => {
  it('should create a new message and conversation', async () => {
    const response = await request(app)
      .post('/api/messages')
      .send({ sender: 'Alice', receiver: 'Bob', text: 'Hello' });
    
    expect(response.status).toBe(201);
    expect(response.body.sender).toBe('Alice');
    expect(response.body.receiver).toBe('Bob');
    expect(response.body.text).toBe('Hello');
    expect(response.body.conversation_id).toBeDefined();
  });
});

describe('GET /api/messages/:conversation_id', () => {
  it('should return messages for a conversation', async () => {
    // Create conversation
    const conv = db.prepare('INSERT INTO conversations (user_a, user_b) VALUES (?, ?) RETURNING id').get('Alice', 'Bob');
    
    db.prepare('INSERT INTO messages (conversation_id, sender, receiver, text) VALUES (?, ?, ?, ?)').run(conv.id, 'Alice', 'Bob', 'Msg 1');
    db.prepare('INSERT INTO messages (conversation_id, sender, receiver, text) VALUES (?, ?, ?, ?)').run(conv.id, 'Bob', 'Alice', 'Msg 2');
    
    const response = await request(app).get(`/api/messages/${conv.id}`);
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0].text).toBe('Msg 1');
    expect(response.body[1].text).toBe('Msg 2');
  });
});

describe('GET /api/conversations', () => {
  it('should return conversations for a user', async () => {
    db.prepare('INSERT INTO conversations (user_a, user_b) VALUES (?, ?)').run('Alice', 'Bob');
    db.prepare('INSERT INTO conversations (user_a, user_b) VALUES (?, ?)').run('Alice', 'Charlie');
    
    const response = await request(app).get('/api/conversations?username=Alice');
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
  });
});
