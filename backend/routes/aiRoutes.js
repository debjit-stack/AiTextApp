import express from 'express';
import {
  generateAiText,
  getChatList,
  getChatMessages,
  deleteChat,   // Import the new delete function
  getSuggestions, 
} from '../controllers/aiController.js';

const router = express.Router();

// POST a new message to a chat
router.post('/generate', generateAiText);

// GET a list of all unique chats
router.get('/chats', getChatList);

// GET all messages for a specific chat
router.get('/chats/:chatId', getChatMessages);

// DELETE a specific chat
router.delete('/chats/:chatId', deleteChat);

// GET dynamic suggestions
router.get('/suggestions', getSuggestions);

export default router;
