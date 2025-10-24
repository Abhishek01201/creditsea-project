import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import 'dotenv/config'; // <-- YEH LINE ADD KAREIN

import uploadRoutes from './routes/uploadRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
    
const app = express();
const PORT = 5000;
    
app.use(cors());
app.use(express.json());
    
/* * YEH LINE BADLEIN:
 * Humne hardcoded string ko process.env.DATABASE_URL se badal diya hai
 */
const dbUri = process.env.DATABASE_URL || "mongodb+srv://Abhishek:Abhi12345@cluster0.zvedigk.mongodb.net";

mongoose.connect(dbUri)
   .then(() => console.log('MongoDB connected...'))
   .catch(err => console.log('MongoDB connection error:', err));
    
app.get('/', (req, res) => {
  res.send('Hello from CreditSea Backend! (Using ES Modules)');
});
    
app.use('/api', uploadRoutes);
app.use('/api/reports', reportRoutes);
    
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
    
