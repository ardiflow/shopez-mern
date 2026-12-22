import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';

let embeddedMongoServer = null;
let activeDbMode = 'unconnected';

export const getDbStatus = () => ({
  connected: mongoose.connection.readyState === 1,
  mode: activeDbMode,
  dbName: mongoose.connection.name || 'shopez',
});

export const connectToMongo = async (overrideUri) => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const configuredUri =
    overrideUri ||
    process.env.MONGO_URI ||
    process.env.DRIVER_LINK ||
    'mongodb://127.0.0.1:27017/shopez';

  const isTest = process.env.NODE_ENV === 'test';

  if (!isTest) {
    try {
      await mongoose.connect(configuredUri, {
        serverSelectionTimeoutMS: 2500,
      });
      activeDbMode = configuredUri.includes('mongodb+srv') ? 'atlas' : 'mongodb';
      console.log(`[DB] Connected to MongoDB (${activeDbMode}) successfully`);
      return mongoose.connection;
    } catch (primaryError) {
      if (process.env.NODE_ENV === 'production') {
        console.error('[DB] Production MongoDB connection failed:', primaryError.message);
        throw primaryError;
      }
      console.warn(
        `[DB] Primary MongoDB unavailable at ${configuredUri} (${primaryError.message}). Falling back to local embedded MongoDB...`
      );
    }
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  if (isTest) {
    embeddedMongoServer = await MongoMemoryServer.create();
    activeDbMode = 'embedded-test';
  } else {
    const dbPath = path.resolve(process.cwd(), '.data', 'mongo');
    fs.mkdirSync(dbPath, { recursive: true });
    try {
      embeddedMongoServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'shopez',
          dbPath,
          storageEngine: 'wiredTiger',
        },
      });
      activeDbMode = 'embedded-persistent';
    } catch {
      embeddedMongoServer = await MongoMemoryServer.create({
        instance: { dbName: 'shopez' },
      });
      activeDbMode = 'embedded-memory';
    }
  }

  const embeddedUri = embeddedMongoServer.getUri('shopez');
  await mongoose.connect(embeddedUri);
  console.log(`[DB] Connected to Embedded MongoDB (${activeDbMode}) successfully`);
  return mongoose.connection;
};

export const disconnectFromMongo = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (embeddedMongoServer) {
    await embeddedMongoServer.stop();
    embeddedMongoServer = null;
  }
  activeDbMode = 'unconnected';
};
