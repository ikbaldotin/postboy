import { Request, RequestHandler, Response, NextFunction } from "express";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
} from "../validators/auth.validator.js";
import {
  changeUserPassword,
  currentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../services/auth.service.js";
import { ApiError } from "../utils/api-error.js";

export const register: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = registerSchema.parse(req.body);
    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"];
    const result = await registerUser(data, ipAddress, userAgent);
    res.status(201).json({
      success: true,
      message: "Account created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const login: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = loginSchema.parse(req.body);
    const ipAddress = req.ip;
    const userAgent = req.headers["user-agent"];
    const result = await loginUser(data, ipAddress, userAgent);
    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const logout: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId, sessionId } = req;

    if (!userId || !sessionId) {
      throw new ApiError(401, "Unauthorized");
    }

    await logoutUser(userId, sessionId);
    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};
export const changePassword: RequestHandler = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId;
    if (!userId) {
      throw new ApiError(401, "Unauthorized");
    }
    const data = changePasswordSchema.parse(req.body);
    await changeUserPassword(userId, data);
    res.status(200).json({
      success: true,
      message: "Password changed. Please log in again.",
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId;
    if (!userId) {
      throw new ApiError(401, "Unauthorized");
    }
    const user = await currentUser(userId);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
