const request = require('supertest');
const { app, server } = require('../index');
const db = require('../db');

afterAll((done) => {
  if (server.listening) {
    server.close(done);
  } else {
    done();
  }
});

beforeEach(() => {
  db.exec('DELETE FROM messages');
});

describe('GET /api/messages', () => {
  it('should return all messages ordered by createdAt', async () => {
    db.prepare('INSERT INTO messages (sender, text) VALUES (?, ?)').run('Alice', 'Hello');
    db.prepare('INSERT INTO messages (sender, text) VALUES (?, ?)').run('Bob', 'Hi there');

    const response = await request(app).get('/api/messages');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0].sender).toBe('Alice');
    expect(response.body[1].sender).toBe('Bob');
  });

  it('should return empty array when no messages exist', async () => {
    const response = await request(app).get('/api/messages');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });
});

describe('POST /api/messages', () => {
  it('should create a new message successfully', async () => {
    const newMessage = {
      sender: 'Alice',
      text: 'Test message'
    };

    const response = await request(app)
      .post('/api/messages')
      .send(newMessage);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.sender).toBe('Alice');
    expect(response.body.text).toBe('Test message');
    expect(response.body).toHaveProperty('timestamp');
  });

  it('should return 400 when sender is missing', async () => {
    const invalidMessage = {
      text: 'Test message'
    };

    const response = await request(app)
      .post('/api/messages')
      .send(invalidMessage);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('errors');
  });

  it('should return 400 when text is missing', async () => {
    const invalidMessage = {
      sender: 'Alice'
    };

    const response = await request(app)
      .post('/api/messages')
      .send(invalidMessage);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('errors');
  });

  it('should return 400 when text exceeds 500 characters', async () => {
    const invalidMessage = {
      sender: 'Alice',
      text: 'a'.repeat(501)
    };

    const response = await request(app)
      .post('/api/messages')
      .send(invalidMessage);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('errors');
  });

  it('should trim whitespace from sender and text', async () => {
    const newMessage = {
      sender: '  Alice  ',
      text: '  Test message  '
    };

    const response = await request(app)
      .post('/api/messages')
      .send(newMessage);

    expect(response.status).toBe(201);
    expect(response.body.sender).toBe('Alice');
    expect(response.body.text).toBe('Test message');
  });
});
