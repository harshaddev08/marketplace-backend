import { logger } from '../common/logger/logger.js';
import { connectDB } from '../database/index.js';
const seed = async () => {
  try {
    await connectDB();
    logger.info('Seeding database...');
    // Add seeding logic here
    logger.info('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database:', error);
    process.exit(1);
  }
};
seed();
