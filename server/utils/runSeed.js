import dotenv from 'dotenv';
import { connectToMongo, disconnectFromMongo } from '../config/db.js';
import { ensureSeedData } from './seedData.js';

dotenv.config();

const run = async () => {
  try {
    await connectToMongo();
    const force = process.argv.includes('--force');
    const result = await ensureSeedData({ force });
    console.log('[Seed] Completed:', result);
    await disconnectFromMongo();
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Error:', err);
    process.exit(1);
  }
};

run();
