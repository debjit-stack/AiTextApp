import mongoose from 'mongoose';

const generationSchema = new mongoose.Schema({
  chatId: {
    type: String,
    required: true,
    index: true, // Add an index for faster queries by chatId
  },
  prompt: {
    type: String,
    required: true,
    trim: true,
  },
  generatedText: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Generation = mongoose.model('Generation', generationSchema);

export default Generation;
