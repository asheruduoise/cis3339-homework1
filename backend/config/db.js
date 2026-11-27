import mongoose from 'mongoose';
import Student from '../models/Student.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';

/**
 * Connects to MongoDB and makes sure every collection and index exists.
 * Works on an empty or brand-new database: no manual setup or seed step.
 */
export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Check the .env file in the project root.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected.'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected.'));

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });

  // init() creates the collection (if missing) and builds the schema indexes,
  // including the unique indexes that block duplicates.
  await Promise.all([Student.init(), Course.init(), Enrollment.init()]);

  const { host, port, name } = mongoose.connection;
  console.log(`Connected to MongoDB at ${host}:${port}/${name}`);
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export function disconnectDatabase() {
  return mongoose.disconnect();
}
