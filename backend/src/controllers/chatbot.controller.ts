import { Request, Response } from 'express';
import chatbotService from '../services/chatbot.service';

class ChatbotController {
    /**
     * POST /api/chatbot/ask
     * Ask a question to the chatbot
     */
    async ask(req: Request, res: Response): Promise<Response> {
        try {
            const { question } = req.body;

            if (!question || typeof question !== 'string') {
                return res.status(400).json({ error: 'Question is required' });
            }

            if (question.length > 500) {
                return res.status(400).json({ error: 'Question too long (max 500 characters)' });
            }

            const result = await chatbotService.chat(question);

            return res.json({
                question,
                answer: result.answer,
                source: result.source,
                timestamp: new Date().toISOString()
            });
        } catch (error: any) {
            console.error('Chatbot error:', error);
            return res.status(500).json({
                error: error.message || 'Failed to get answer'
            });
        }
    }

    /**
     * GET /api/chatbot/quick-questions
     * Get suggested quick questions
     */
    async getQuickQuestions(_req: Request, res: Response): Promise<Response> {
        try {
            const questions = chatbotService.getQuickQuestions();
            return res.json({ questions });
        } catch (error: any) {
            console.error('Get quick questions error:', error);
            return res.status(500).json({ error: 'Failed to get quick questions' });
        }
    }
}

export default new ChatbotController();
