
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

/**
 * Ask the chatbot a question
 * @param {string} question 
 * @returns {Promise<object>} response
 */
export const askChatbot = async (question) => {
  try {
    const response = await fetch(`${API_URL}/chatbot/ask`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question }),
    });

    if (!response.ok) {
      throw new Error('Failed to get answer');
    }

    return await response.json();
  } catch (error) {
    console.error('Chatbot error:', error);
    throw error;
  }
};

/**
 * Get suggestions for quick questions
 * @returns {Promise<string[]>} questions
 */
export const getQuickQuestions = async () => {
  try {
    const response = await fetch(`${API_URL}/chatbot/quick-questions`);
    
    if (!response.ok) {
      throw new Error('Failed to get suggestions');
    }

    const data = await response.json();
    return data.questions || [];
  } catch (error) {
    console.error('Get quick questions error:', error);
    return [];
  }
};
