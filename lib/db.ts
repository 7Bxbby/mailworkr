import mongoose from 'mongoose';

// Database connection URL
const MONGODB_URI = process.env.MONGODB_URI;

// Connection options
const options: mongoose.ConnectOptions = {
  // Options are no longer needed for mongoose 7+, but keeping them for compatibility
};

// Cache the database connection
let cached: { conn: mongoose.Connection | null; promise: Promise<mongoose.Connection> | null } = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

/**
 * Connects to the MongoDB database
 * @returns A promise that resolves to the mongoose connection
 */
export async function connectToDB(): Promise<mongoose.Connection> {
  // If connection exists, return it
  if (cached.conn) {
    return cached.conn;
  }

  // If a connection is being established, wait for it
  if (!cached.promise) {
    // Check for MongoDB URI
    if (!MONGODB_URI) {
      throw new Error('Please define the MONGODB_URI environment variable');
    }

    // Create connection
    cached.promise = mongoose.connect(MONGODB_URI, options)
      .then((mongoose) => {
        console.log('✅ Connected to MongoDB');
        return mongoose.connection;
      })
      .catch((error) => {
        console.error('❌ Error connecting to MongoDB:', error);
        throw error;
      });
  }

  // Wait for connection to be established
  cached.conn = await cached.promise;
  return cached.conn;
}

// Export mongoose instance
export { mongoose };