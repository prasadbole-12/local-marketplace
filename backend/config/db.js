const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/local_marketplace';

  mongoose.set('strictQuery', true);
  // Fail fast instead of buffering/hanging requests indefinitely when MongoDB is unreachable
  mongoose.set('bufferCommands', false);

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    isConnected = false;
    console.error(`❌ MongoDB connection error: ${err.message}`);
    console.error('   The API server will still start, but any database operation will fail');
    console.error('   until MongoDB is reachable. Set MONGO_URI in backend/.env');
  }

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.warn('⚠️  MongoDB disconnected');
  });

  mongoose.connection.on('reconnected', () => {
    isConnected = true;
    console.log('✅ MongoDB reconnected');
  });
};

const getDbStatus = () => (isConnected ? 'connected' : 'disconnected');

module.exports = { connectDB, getDbStatus };
