import express from 'express';
import chatbotController from '../controllers/chatbot.controller';

const router = express.Router();

/**
 * @route   POST /api/chatbot/ask
 * @desc    Ask chatbot a question
 * @access  Public (no auth required for help)
 */
router.post('/ask', chatbotController.ask);

/**
 * @route   GET /api/chatbot/quick-questions
 * @desc    Get suggested quick questions
 * @access  Public
 */
router.get('/quick-questions', chatbotController.getQuickQuestions);

export default router;
