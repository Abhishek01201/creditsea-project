/*
 * Import core dependencies: Express for the server,
 * CORS for cross-origin requests, and Mongoose for MongoDB.
 */
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

/*
 * Import local route handlers.
 */
import uploadRoutes from './routes/uploadRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

/*
 * Initialize the Express application and set the port.
 */
const app = express();
const PORT = 5000;

/*
 * Apply middleware.
 * cors() allows the React frontend to make requests to this server.
 * express.json() parses incoming JSON request bodies.
 */
app.use(cors());
app.use(express.json());

/*
 * Establish connection to the MongoDB database.
 * Replace the connection string with your own if needed.
 */
mongoose.connect("mongodb+srv://Abhishek:Abhi12345@cluster0.zvedigk.mongodb.net")
  .then(() => console.log('MongoDB connected...'))
  .catch(err => console.log('MongoDB connection error:', err));

/*
 * Register API routes.
 * All upload-related routes are prefixed with /api.
 * All report-fetching routes are prefixed with /api/reports.
 */
app.use('/api', uploadRoutes);
app.use('/api/reports', reportRoutes);

/*
 * Start the Express server and listen for incoming connections
 * on the specified port.
 */
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});