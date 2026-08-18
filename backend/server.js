import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';

import authRouter from './routes/auth.js';
import crudRouter from './routes/crud.js';
import marketplaceRouter from './routes/marketplace.js';
import aiRouter from './routes/ai.js';
import simulationRouter from './routes/simulation.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend requests
app.use(cors({
  origin: '*', // Allow all origins for the expo demo
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Route
app.get('/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'NEXTGEN LOGISTICS X 4.0 Core API'
  });
});

// Register API Routes
app.use('/api/auth', authRouter);
app.use('/api/crud', crudRouter);
app.use('/api/marketplace', marketplaceRouter);
app.use('/api/ai', aiRouter);
app.use('/api/simulation', simulationRouter);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

// Boot Database and start server
async function startServer() {
  console.log("⚡ Booting NextGen Logistics Core...");
  
  // Establish database connection (failsafe auto-fallback is built-in)
  const { isInMemory } = await connectDB();
  
  if (isInMemory) {
    console.log("ℹ️ Running in Sandbox (In-Memory Database) Mode.");
  } else {
    console.log("ℹ️ Connected to live Database backend.");
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔗 Health Check: http://localhost:${PORT}/health`);
  });
}

startServer();
