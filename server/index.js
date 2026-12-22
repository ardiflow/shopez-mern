import dotenv from 'dotenv';
import app from './app.js';
import { connectToMongo } from './config/db.js';
import { ensureSeedData } from './utils/seedData.js';

dotenv.config({ path: './.env' });

const PORT = Number(process.env.PORT) || 8000;

const startServer = async () => {
  try {
    await connectToMongo();
    if (process.env.NODE_ENV !== 'production') {
      const seedStatus = await ensureSeedData();
      if (seedStatus.seeded) {
        console.log(
          `[Seed] Initialized development catalog (${seedStatus.productCount} products, ${seedStatus.orderCount} demo orders)`
        );
      }
    }

    app.listen(PORT, () => {
      console.log(`[ShopEZ] Backend server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[ShopEZ] Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
