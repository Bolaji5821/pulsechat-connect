const { io: ioClient } = require('socket.io-client');
const { server, io } = require('../index');
const db = require('../db');

let clientSocket;
const PORT = 5001;

beforeAll((done) => {
  if (!server.listening) {
    server.listen(PORT, () => {
      done();
    });
  } else {
    done();
  }
});

afterAll((done) => {
  io.close();
  if (server.listening) {
    server.close(() => {
      done();
    });
  } else {
    done();
  }
});

beforeEach((done) => {
  db.exec('DELETE FROM messages');
  clientSocket = ioClient(`http://localhost:${PORT}`);
  clientSocket.on('connect', done);
});

afterEach(() => {
  if (clientSocket && clientSocket.connected) {
    clientSocket.disconnect();
  }
});

describe('Socket.io sendMessage event', () => {
  it('should broadcast message when valid data is sent', (done) => {
    const messageData = {
      sender: 'Alice',
      text: 'Hello World'
    };

    clientSocket.on('message', (data) => {
      expect(data).toHaveProperty('id');
      expect(data.sender).toBe('Alice');
      expect(data.text).toBe('Hello World');
      expect(data).toHaveProperty('timestamp');
      done();
    });

    clientSocket.emit('sendMessage', messageData);
  });

  it('should save message to database', (done) => {
    const messageData = {
      sender: 'Bob',
      text: 'Test message'
    };

    clientSocket.on('message', () => {
      const messages = db.prepare('SELECT * FROM messages').all();
      expect(messages.length).toBeGreaterThanOrEqual(1);
      const lastMessage = messages[messages.length - 1];
      expect(lastMessage.sender).toBe('Bob');
      expect(lastMessage.text).toBe('Test message');
      done();
    });

    clientSocket.emit('sendMessage', messageData);
  });

  it('should emit error when sender is missing', (done) => {
    const invalidData = {
      text: 'Hello'
    };

    clientSocket.on('error', (data) => {
      expect(data.message).toBe('Sender is required');
      done();
    });

    clientSocket.emit('sendMessage', invalidData);
  });

  it('should emit error when text is missing', (done) => {
    const invalidData = {
      sender: 'Alice'
    };

    clientSocket.on('error', (data) => {
      expect(data.message).toBe('Text is required');
      done();
    });

    clientSocket.emit('sendMessage', invalidData);
  });

  it('should emit error when text exceeds 500 characters', (done) => {
    const invalidData = {
      sender: 'Alice',
      text: 'a'.repeat(501)
    };

    clientSocket.on('error', (data) => {
      expect(data.message).toBe('Text must not exceed 500 characters');
      done();
    });

    clientSocket.emit('sendMessage', invalidData);
  });
});

describe('Socket.io typing events', () => {
  it('should broadcast typing event to other clients', (done) => {
    const clientSocket2 = ioClient(`http://localhost:5001`);

    clientSocket2.on('typing', (user) => {
      expect(user).toBe('Alice');
      clientSocket2.disconnect();
      done();
    });

    setTimeout(() => {
      clientSocket.emit('typing', { sender: 'Alice' });
    }, 100);
  });

  it('should broadcast stopTyping event to other clients', (done) => {
    const clientSocket2 = ioClient(`http://localhost:5001`);

    clientSocket2.on('stopTyping', (user) => {
      expect(user).toBe('Bob');
      clientSocket2.disconnect();
      done();
    });

    setTimeout(() => {
      clientSocket.emit('stopTyping', { sender: 'Bob' });
    }, 100);
  });
});
