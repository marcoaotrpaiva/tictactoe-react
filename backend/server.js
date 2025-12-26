import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import User from './models/User.js';
import http from 'http';
dotenv.config({
  path: new URL('./.env', import.meta.url),
});

const app = express();
app.use(cors({ origin: '*' })); // or app.use(cors()) for dev
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const server = http.createServer(app);

await mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB error:', err));

await User.init();
app.use('/api/auth', authRoutes);
app.use('/api', userRoutes);

const PORT = 3001;

app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
