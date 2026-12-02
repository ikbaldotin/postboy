import { createHash, randomBytes } from "node:crypto";
import env from "../config/env.js";
import { prisma } from "../config/db.js";
import {
  changePasswordDTO,
  loginDTO,
  registerDTO,
} from "../validators/auth.validator.js";
import { ApiError } from "../utils/api-error.js";
import bcrypt from "bcrypt";
const hashSessionToken = (token: string) => {
  return createHash("sha256").update(token).digest("hex");
};

const createSession = async (
  userId: string,
  ipAddress?: string,
  userAgent?: string,
) => {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(
    Date.now() + env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );
  const session = await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      ipAddress,
      userAgent,
    },
    select: {
      id: true,
      expiresAt: true,
    },
  });
  return {
    token,
    sessionId: session.id,
    expiresAt: session.expiresAt,
  };
};

export const registerUser = async (
  data: registerDTO,
  ipAddress?: string,
  userAgent?: string,
) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });
  if (existingUser) {
    throw new ApiError(409, "Email is already registered");
  }
  const passwordHash = await bcrypt.hash(data.password, 12);
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: passwordHash,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  const session = await createSession(user.id, ipAddress, userAgent);
  return {
    user,
    ...session,
  };
};

export const loginUser = async (
  data: loginDTO,
  ipAddress?: string,
  userAgent?: string,
) => {
  const user = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }
  const isPassword = await bcrypt.compare(data.password, user.password);
  if (!isPassword) {
    throw new ApiError(401, "Invalid email or password");
  }
  const session = await createSession(user.id, ipAddress, userAgent);
  return {
    user: {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
    },
    ...session,
  };
};

export const logoutUser = async (userId: string, sessionId: string) => {
  await prisma.session.updateMany({
    where: {
      id: sessionId,
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};
export const changeUserPassword = async (
  userId: string,
  data: changePasswordDTO,
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }
  const isPassword = await bcrypt.compare(data.currentPassword, user.password);
  if (!isPassword) {
    throw new ApiError(401, "Invalid email or password");
  }
  const newPassword = await bcrypt.hash(data.newPassword, 12);
  await prisma.$transaction(async (tx) => {
    tx.user.update({
      where: { id: userId },
      data: { password: newPassword },
    });
    tx.session.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  });
};
export const currentUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user;
};
