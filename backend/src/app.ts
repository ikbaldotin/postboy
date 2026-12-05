import express from "express";
import helmet from "helmet";
import cors from "cors";
import env from "./config/env.js";
import { pinoHttp } from "pino-http";
import logger from "./config/logger.js";
import { errorHandler } from "./middleware/error.middleware.js";
import authRouter from "./routers/auth.route.js";
import workspaceRouter from "./routers/workspace.route.js";
import workspaceMembershipRouter from "./routers/workspace-membership.routes.js";
import collectionRouter from "./routers/collection.route.js";
import requestRouter from "./routers/request.route.js";
const app = express();
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(pinoHttp({ logger }));
app.use("/api/auth", authRouter);
app.use("/api/workspace", workspaceRouter);
app.use("/api/workspace-membership", workspaceMembershipRouter);
app.use("/api/collection", collectionRouter);
app.use("/api/request", requestRouter);
app.use(errorHandler);

export default app;
