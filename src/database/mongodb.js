import mongoose from "mongoose";
import { env } from "../config/env.js";
import { logger } from "../common/logger/logger.js";
export const connectDB = async () => {
    try {
        await mongoose.connect(env.MONGO_URI);
        logger.info("MongoDB Connected Successfully");
    }
    catch (error) {
        logger.error("MongoDB Connection Error:", error);
        process.exit(1);
    }
};
export const disconnectDB = async () => {
    await mongoose.disconnect();
    logger.info("MongoDB Disconnected");
};
