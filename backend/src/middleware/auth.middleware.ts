import { NextFunction, Request, RequestHandler, Response } from "express";
import { ApiError } from "../utils/api-error.js";
import { createHash } from "node:crypto";
import { prisma } from "../config/db.js";

const isAuth: RequestHandler = async (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  try {
    const authorization = req.get("authorization");

    if (!authorization) {
      throw new ApiError(401, "Authentication required");
    }
    const [schema, token] = authorization.split(/\s+/, 2);
    if (schema?.toLowerCase() !== "bearer" || !token || /\s+/.test(token)) {
      throw new ApiError(401, "Invalid authorization header");
    }
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const session = await prisma.session.findUnique({
      where: {
        tokenHash,
      },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        revokedAt: true,
      },
    });
    if (
      !session ||
      session.revokedAt !== null ||
      session.expiresAt <= new Date()
    ) {
      throw new ApiError(401, "Session is invalid or expired");
    }
    req.userId = session.userId;
    req.sessionId = session.id;
    next();
  } catch (error) {
    next(error);
  }
};
export default isAuth;
