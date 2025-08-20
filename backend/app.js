import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './db.js';
import aiRoutes from './routes/aiRoutes.js'; // Import the AI routes

// Load environment variables from .env file
dotenv.config();

// Initialize the Express application
const app = express();

// Connect to the database
connectDB();

// --- Middleware ---
// Enable Cross-Origin Resource Sharing (CORS) to allow requests from our frontend
app.use(cors());
// Parse incoming JSON requests
app.use(express.json());


// --- Routes ---
// A simple test route to check if the server is running
app.get('/', (req, res) => {
  res.send('AI Text App server is running...');
});

// Use the AI routes for any requests to /api
app.use('/api', aiRoutes);


// --- Server Initialization ---
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
