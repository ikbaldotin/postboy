import app from "./app.js";
import { prisma } from "./config/db.js";
import env from "./config/env.js";
import logger from "./config/logger.js";

const server = app.listen(env.PORT, () => {
  logger.info(`server is running on port ${env.PORT}`);
});

let shuttingDown = false;
const gracefulShutdown = (signal: string) => {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close(async (error) => {
    if (error) {
      logger.error(error, "Server shutdown failed");
      process.exit(1);
    }

    try {
      await prisma.$disconnect();
      logger.info("Database disconnected");
    } catch (disconnectError) {
      logger.error(disconnectError, "Database disconnect failed");
      process.exitCode = 1;
    }
  });
};

process.on("SIGINT", () => void gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => void gracefulShutdown("SIGTERM"));

server.on("error", (error) => {
  logger.error(error, "Server startup error");
  process.exitCode = 1;
});
