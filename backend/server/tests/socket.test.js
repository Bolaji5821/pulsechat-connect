const { createServer } = require('http');
const { Server } = require('socket.io');
const ioClient = require('socket.io-client');
const setupSocket = require('../socket');
const db = require('../db');

describe('Socket.io', () => {
  let io, server, clientSocket;
  const port = 5001;

  beforeAll((done) => {
    db.initDb();
    server = createServer();
    io = new Server(server);
    setupSocket(io);
    server.listen(port, () => {
      clientSocket = ioClient(`http://localhost:${port}`, {
        query: { username: 'Alice' }
      });
      clientSocket.on('connect', done);
    });
  });

  afterAll((done) => {
    io.close();
    clientSocket.close();
    server.close(done);
  });

  beforeEach(() => {
    db.exec('DELETE FROM messages');
    db.exec('DELETE FROM conversations');
  });

  describe('sendMessage event', () => {
    it('should create conversation and message', (done) => {
      const messageData = {
        sender: 'Alice',
        receiver: 'Bob',
        text: 'Hello World',
        tempId: 'temp-123'
      };

      clientSocket.emit('sendMessage', messageData);

      clientSocket.once('messageSent', (data) => {
        expect(data.sender).toBe('Alice');
        expect(data.receiver).toBe('Bob');
        expect(data.text).toBe('Hello World');
        expect(data.tempId).toBe('temp-123');
        expect(data.conversation_id).toBeDefined();
        done();
      });
    });

    it('should emit error when receiver is missing', (done) => {
      const invalidData = {
        sender: 'Alice',
        text: 'Hello'
      };

      clientSocket.emit('sendMessage', invalidData);

      clientSocket.once('error', (data) => {
        expect(data.message).toBe('Receiver is required');
        done();
      });
    });

    it('should emit error when text is too long', (done) => {
      const invalidData = {
        sender: 'Alice',
        receiver: 'Bob',
        text: 'a'.repeat(501)
      };

      clientSocket.emit('sendMessage', invalidData);

      clientSocket.once('error', (data) => {
        expect(data.message).toBe('Text must not exceed 500 characters');
        done();
      });
    });
  });

  describe('typing events', () => {
    it('should emit typing event to receiver', (done) => {
      const clientSocket2 = ioClient(`http://localhost:${port}`, {
        query: { username: 'Bob' }
      });

      clientSocket2.on('connect', () => {
        clientSocket2.on('typing', (data) => {
          expect(data.sender).toBe('Alice');
          clientSocket2.close();
          done();
        });

        clientSocket.emit('typing', { sender: 'Alice', receiver: 'Bob' });
      });
    });

    it('should emit stopTyping event to receiver', (done) => {
      const clientSocket2 = ioClient(`http://localhost:${port}`, {
        query: { username: 'Bob' }
      });

      clientSocket2.on('connect', () => {
        clientSocket2.on('stopTyping', (data) => {
          expect(data.sender).toBe('Alice');
          clientSocket2.close();
          done();
        });

        clientSocket.emit('stopTyping', { sender: 'Alice', receiver: 'Bob' });
      });
    });
  });
});
