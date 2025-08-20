import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';



// Use the environment variable for the API URL
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';


const apiClient = axios.create({
  baseURL: 'API_URL',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Sends a new prompt to the backend.
 * @param {string} prompt - The user's input.
 * @param {string} chatId - The ID of the current chat.
 * @returns {Promise<object>} The AI's response.
 */
export const generateTextAPI = async (prompt, chatId) => {
  try {
    const response = await apiClient.post('/generate', { prompt, chatId });
    return response.data;
  } catch (error) {
    console.error('Error in generateTextAPI:', error);
    throw error;
  }
};

/**
 * Fetches the list of all past chats from the backend.
 * @returns {Promise<Array>} A list of chat objects.
 */
export const getChatListAPI = async () => {
  try {
    const response = await apiClient.get('/chats');
    return response.data;
  } catch (error) {
    console.error('Error in getChatListAPI:', error);
    throw error;
  }
};

/**
 * Fetches all messages for a specific chat.
 * @param {string} chatId - The ID of the chat to fetch.
 * @returns {Promise<Array>} A list of message objects.
 */
export const getChatMessagesAPI = async (chatId) => {
  try {
    const response = await apiClient.get(`/chats/${chatId}`);
    return response.data;
  } catch (error) {
    console.error('Error in getChatMessagesAPI:', error);
    throw error;
  }
};

/**
 * Deletes a chat from the backend.
 * @param {string} chatId - The ID of the chat to delete.
 */
export const deleteChatAPI = async (chatId) => {
  try {
    const response = await apiClient.delete(`/chats/${chatId}`);
    return response.data;
  } catch (error) {
    console.error('Error in deleteChatAPI:', error);
    throw error;
  }
};

/**
 * Fetches dynamic suggestions from the backend.
 * @returns {Promise<Array>} A list of suggestion strings.
 */
export const getSuggestionsAPI = async () => {
  try {
    const response = await apiClient.get('/suggestions');
    return response.data;
  } catch (error) {
    console.error('Error in getSuggestionsAPI:', error);
    // Return fallback suggestions on error
    return [
      "Tell me a joke",
      "Explain quantum physics",
      "Help with coding",
      "Creative writing"
    ];
  }
};

/**
 * Generates a new unique ID for a new chat.
 * @returns {string} A unique identifier.
 */
export const createNewChatId = () => {
  return uuidv4();
};
