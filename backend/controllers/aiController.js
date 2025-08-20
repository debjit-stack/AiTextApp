import { generateText } from '../services/geminiService.js';
import Generation from '../models/generation.js';

/**
 * @desc    Generate text for a given chat, save it, and send it back.
 * @route   POST /api/generate
 * @access  Public
 */
export const generateAiText = async (req, res) => {
  try {
    const { prompt, chatId } = req.body;
    if (!prompt || !chatId) {
      return res.status(400).json({ message: 'Prompt and chatId are required.' });
    }
    const generatedText = await generateText(prompt);
    const firstMessage = await Generation.findOne({ chatId });
    let title = prompt.substring(0, 30);
    if (firstMessage) {
      title = firstMessage.title;
    }
    const newGeneration = new Generation({
      chatId,
      prompt,
      generatedText,
      title,
    });
    await newGeneration.save();
    if (!firstMessage) {
        await Generation.updateMany({ chatId }, { $set: { title: prompt.substring(0, 30) } });
    }
    res.status(200).json({ generatedText, newTitle: !firstMessage ? title : null });
  } catch (error) {
    console.error('Error in generateAiText controller:', error);
    res.status(500).json({ message: 'Server error while generating text.' });
  }
};

/**
 * @desc    Get a list of all unique chats.
 * @route   GET /api/chats
 * @access  Public
 */
export const getChatList = async (req, res) => {
  try {
    const chats = await Generation.aggregate([
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$chatId',
          title: { $first: '$title' },
          lastUpdated: { $first: '$createdAt' },
        },
      },
      { $sort: { lastUpdated: -1 } },
      {
        $project: {
          chatId: '$_id',
          title: 1,
          lastUpdated: 1,
          _id: 0,
        },
      },
    ]);
    res.status(200).json(chats);
  } catch (error) {
    console.error('Error in getChatList controller:', error);
    res.status(500).json({ message: 'Server error while fetching chat list.' });
  }
};

/**
 * @desc    Get all messages for a specific chat.
 * @route   GET /api/chats/:chatId
 * @access  Public
 */
export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const messages = await Generation.find({ chatId }).sort({ createdAt: 1 });
    res.status(200).json(messages);
  } catch (error) {
    console.error('Error in getChatMessages controller:', error);
    res.status(500).json({ message: 'Server error while fetching messages.' });
  }
};

/**
 * @desc    Delete all messages for a specific chat.
 * @route   DELETE /api/chats/:chatId
 * @access  Public
 */
export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    await Generation.deleteMany({ chatId });
    res.status(200).json({ message: 'Chat deleted successfully.' });
  } catch (error) {
    console.error('Error in deleteChat controller:', error);
    res.status(500).json({ message: 'Server error while deleting chat.' });
  }
};

/**
 * @desc    Generate dynamic conversation starters.
 * @route   GET /api/suggestions
 * @access  Public
 */
export const getSuggestions = async (req, res) => {
  try {
    const prompt = "Generate 4 interesting, random, one-sentence conversation starters. Return them as a JSON array of strings. For example: [\"What's the most interesting thing you've learned recently?\", \"...\"]";
    const rawResponse = await generateText(prompt);
    
    // Clean up the response to ensure it's valid JSON
    const jsonResponse = rawResponse.replace(/```json\n|\n```/g, '').trim();
    
    const suggestions = JSON.parse(jsonResponse);
    res.status(200).json(suggestions);
  } catch (error) {
    console.error('Error in getSuggestions controller:', error);
    // Provide fallback suggestions if the API fails
    const fallback = [
        "Tell me a fun fact.",
        "What's the weather like?",
        "Help me write a story.",
        "Explain a complex topic simply."
    ];
    res.status(500).json(fallback);
  }
};
