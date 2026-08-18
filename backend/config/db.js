import mongoose from 'mongoose';
import dotenv from 'dotenv';
import memoryDb from './memoryDb.js';
import * as mongooseModels from '../models/schemas.js';

dotenv.config();

// Default to memoryDb until connectDB is called and updates it
let activeDb = memoryDb;
let isInMemory = true;

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri || mongoUri.includes('localhost:27717')) {
    // Treat default/empty URI as trigger for memory DB
    console.warn("⚠️ No valid MONGO_URI provided in environment. Using In-Memory Database.");
    isInMemory = true;
    activeDb = memoryDb;
    return { isInMemory, db: activeDb };
  }

  try {
    // Connection timeout of 2 seconds to fail fast and fall back to memory DB
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000
    });
    console.log("⚡ MongoDB Connected Successfully!");
    
    // Seed MongoDB if empty
    const count = await mongooseModels.User.countDocuments();
    if (count === 0) {
      console.log("🌱 MongoDB is empty. Seeding initial logistics data...");
      
      // Mongoose expects _id values to be valid ObjectIds or we can let them be mapped.
      // But since we want to query easily, let's strip _id and let Mongoose create it,
      // or preserve simple string IDs if we configure it. In Mongoose, _id can be any string.
      // Let's seed Mongoose DB with the memory DB data.
      await mongooseModels.User.insertMany(memoryDb.User.data);
      await mongooseModels.Warehouse.insertMany(memoryDb.Warehouse.data);
      await mongooseModels.StorageSlot.insertMany(memoryDb.StorageSlot.data);
      await mongooseModels.Truck.insertMany(memoryDb.Truck.data);
      await mongooseModels.Driver.insertMany(memoryDb.Driver.data);
      await mongooseModels.Shipment.insertMany(memoryDb.Shipment.data);
      await mongooseModels.Booking.insertMany(memoryDb.Booking.data);
      await mongooseModels.Route.insertMany(memoryDb.Route.data);
      await mongooseModels.CarbonReport.insertMany(memoryDb.CarbonReport.data);
      await mongooseModels.DelayReport.insertMany(memoryDb.DelayReport.data);
      await mongooseModels.AIRecommendation.insertMany(memoryDb.AIRecommendation.data);
      await mongooseModels.Notification.insertMany(memoryDb.Notification.data);
      
      console.log("🌱 Seeding Completed!");
    }
    
    isInMemory = false;
    activeDb = mongooseModels;
  } catch (err) {
    console.error("❌ MongoDB Connection Error:", err.message);
    console.warn("⚠️ Falling back to In-Memory Database.");
    isInMemory = true;
    activeDb = memoryDb;
  }

  return { isInMemory, db: activeDb };
}

// Function to get active DB collections dynamically
export function getDb() {
  return activeDb;
}

export function getIsInMemory() {
  return isInMemory;
}
