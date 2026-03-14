const express = require('express');
const router = express.Router();
const { 
  getMessages, 
  createMessage, 
  checkUsername, 
  createUser, 
  getConversations,
  searchUsers
} = require('../controllers/messageController');
const { messageValidationRules } = require('../validation/messageValidation');

router.get('/messages/:conversation_id', getMessages);
router.post('/messages', messageValidationRules, createMessage);
router.get('/username/:username', checkUsername);
router.post('/users', createUser);
router.get('/conversations', getConversations);
router.get('/search', searchUsers);

module.exports = router;
