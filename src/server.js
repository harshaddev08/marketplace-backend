import 'dotenv/config'; // Load env vars first
import app from './app.js';
import { env } from './config/env.js';
import { logger } from './common/logger/logger.js';
import { connectDB } from './database/index.js';
const startServer = async () => {
    try {
        // Connect to Database
        await connectDB();
        const PORT = env.PORT;
        app.listen(PORT, () => {
            logger.info(`Server is running on port ${PORT} in ${env.NODE_ENV} mode`);
        });
    }
    catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
};
startServer();
