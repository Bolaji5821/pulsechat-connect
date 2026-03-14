const { db } = require('./db');

// Map to track connected users and their sockets
const userSockets = new Map();

const validateMessage = (data) => {
  if (!data.sender || typeof data.sender !== 'string' || data.sender.trim() === '') {
    return { valid: false, error: 'Sender is required' };
  }
  if (!data.receiver || typeof data.receiver !== 'string' || data.receiver.trim() === '') {
    return { valid: false, error: 'Receiver is required' };
  }
  if (!data.text || typeof data.text !== 'string' || data.text.trim() === '') {
    return { valid: false, error: 'Text is required' };
  }
  if (data.text.length > 500) {
    return { valid: false, error: 'Text must not exceed 500 characters' };
  }
  return { valid: true };
};

const setupSocket = (io) => {
  io.on('connection', (socket) => {
    const { username } = socket.handshake.query;
    if (username) {
      userSockets.set(username, socket.id);
      console.log(`User connected: ${username} (${socket.id})`);
    }

    socket.on('sendMessage', (data) => {
      console.log(`Message from ${data.sender} to ${data.receiver}: ${data.text.substring(0, 20)}...`);
      const validation = validateMessage(data);

      if (!validation.valid) {
        socket.emit('error', { message: validation.error });
        return;
      }

      try {
        let convId = data.conversation_id;
        let isNewConversation = false;
        if (!convId) {
          const user_a = data.sender < data.receiver ? data.sender : data.receiver;
          const user_b = data.sender < data.receiver ? data.receiver : data.sender;
          
          const convStmt = db.prepare(`
            INSERT INTO conversations (user_a, user_b) VALUES (?, ?)
            ON CONFLICT(user_a, user_b) DO UPDATE SET user_a = excluded.user_a
            RETURNING id
          `);
          const conv = convStmt.get(user_a, user_b);
          convId = conv.id;
          isNewConversation = true;
        }

        const stmt = db.prepare(`
          INSERT INTO messages (conversation_id, sender, receiver, text, status)
          VALUES (?, ?, ?, ?, ?)
          RETURNING *
        `);
        const newMessage = stmt.get(convId, data.sender, data.receiver, data.text, 'sent');

        const frontendMessage = {
          ...newMessage,
          id: newMessage.id.toString(),
          tempId: data.tempId
        };

        // If it's a new conversation, notify both users
        if (isNewConversation) {
          const conv = db.prepare('SELECT * FROM conversations WHERE id = ?').get(convId);
          const notify = (user) => {
            const socketId = userSockets.get(user);
            if (socketId) io.to(socketId).emit('newConversation', conv);
          };
          notify(data.sender);
          notify(data.receiver);
        }

        // Emit to sender for confirmation
        socket.emit('messageSent', frontendMessage);

        // Emit to receiver if online
        const receiverSocketId = userSockets.get(data.receiver);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('message', frontendMessage);
          
          // Auto-mark as delivered if online
          db.prepare('UPDATE messages SET status = ? WHERE id = ?').run('delivered', newMessage.id);
          io.to(socket.id).emit('messageStatusUpdate', { id: newMessage.id.toString(), status: 'delivered' });
        }
      } catch (error) {
        console.error('Error handling sendMessage:', error);
        socket.emit('error', { message: 'Failed to save message' });
      }
    });

    socket.on('markAsRead', ({ messageIds, username }) => {
      try {
        
        db.prepare(`
          UPDATE messages SET status = 'read' 
          WHERE id IN (${messageIds.map(() => '?').join(',')}) 
          AND receiver = ?
        `).run(...messageIds, username);
        
        // Notify senders that messages were read
        const rows = db.prepare(`
          SELECT DISTINCT sender FROM messages 
          WHERE id IN (${messageIds.map(() => '?').join(',')})
        `).all(...messageIds);

        rows.forEach(row => {
          const senderSocketId = userSockets.get(row.sender);
          if (senderSocketId) {
            io.to(senderSocketId).emit('messagesRead', { messageIds, reader: username });
          }
        });
      } catch (error) {
        console.error('Error marking as read:', error);
      }
    });

    socket.on('typing', (data) => {
      const receiverSocketId = userSockets.get(data.receiver);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing', { sender: data.sender });
      }
    });

    socket.on('stopTyping', (data) => {
      const receiverSocketId = userSockets.get(data.receiver);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('stopTyping', { sender: data.sender });
      }
    });

    socket.on('disconnect', () => {
      if (username) {
        userSockets.delete(username);
        console.log(`User disconnected: ${username}`);
      }
    });
  });
};

module.exports = setupSocket;
