import { prisma } from "../config/db.js";
import env from "../config/env.js";
import { ApiError } from "../utils/api-error.js";
import { generateToken, hashToken } from "../utils/crypto-token.js";

export const getWorkspaceRole = async (userId: string, workspaceId: string) => {
  const workspace = await prisma.workspace.findUnique({
    where: {
      id: workspaceId,
    },
    select: {
      ownerId: true,
      workspaceMembers: {
        where: {
          userId,
        },
        select: {
          role: true,
        },
      },
    },
  });
  if (!workspace) {
    throw new ApiError(404, "Workspace not found");
  }
  if (workspace.ownerId === userId) {
    return "OWNER";
  }
  return workspace.workspaceMembers[0]?.role ?? null;
};

const assertCanInvite = async (
  userId: string,
  workspaceId: string,
  requestedRole: "ADMIN" | "MEMBER",
) => {
  const role = await getWorkspaceRole(userId, workspaceId);
  if (role !== "OWNER" && role !== "ADMIN") {
    throw new ApiError(403, "You cannot invite members to this workspace");
  }
  if (role === "ADMIN" && requestedRole === "ADMIN") {
    throw new ApiError(403, "Only the owner can invite admins");
  }
};

export const createWorkspaceInvitation = async (
  userId: string,
  workspaceId: string,
  email: string,
  role: "ADMIN" | "MEMBER",
) => {
  await assertCanInvite(userId, workspaceId, role);
  const workspace = await prisma.workspace.findUnique({
    where: {
      id: workspaceId,
    },
    select: {
      ownerId: true,
    },
  });
  if (!workspace) {
    throw new ApiError(404, "Workspace not found");
  }
  const invitedUser = await prisma.user.findUnique({
    where: {
      email,
    },
    select: {
      id: true,
      email: true,
    },
  });
  if (invitedUser) {
    if (!invitedUser) {
      throw new ApiError(404, "User not found");
    }
    const existingMember = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: invitedUser.id,
          workspaceId,
        },
      },
    });
    if (existingMember) {
      throw new ApiError(409, "User is already a workspace member");
    }
    await prisma.invitation.updateMany({
      where: {
        workspaceId,
        email,
        status: "PENDING",
        expiresAt: { lte: new Date() },
      },
      data: {
        status: "EXPIRED",
      },
    });
  }
  const existingInvitation = await prisma.invitation.findFirst({
    where: {
      workspaceId,
      email,
      status: "PENDING",
      expiresAt: { gt: new Date() },
    },
  });
  if (existingInvitation) {
    throw new ApiError(409, "A pending invitation already exists");
  }
  const token = generateToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(
    Date.now() + env.INVITATION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );
  const invitation = await prisma.invitation.create({
    data: {
      workspaceId,
      invitedById: userId,
      role,
      inviteeId: invitedUser?.id ?? null,
      email,
      tokenHash,
      expiresAt,
    },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,

      expiresAt: true,
      createdAt: true,
    },
  });
  return {
    invitation: invitation,
    token,
  };
};

export const getWorkspaceInvitations = async (workspaceId: string) => {
  const now = new Date();
  await prisma.invitation.updateMany({
    where: {
      workspaceId,
      status: "PENDING",
      expiresAt: { lte: now },
    },
    data: {
      status: "EXPIRED",
    },
  });
  return await prisma.invitation.findMany({
    where: {
      workspaceId,
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      expiresAt: true,
      respondedAt: true,
      createdAt: true,
      invitedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

export const acceptWorkspaceInvitation = async (
  userId: string,
  token: string,
) => {
  const now = new Date();
  const tokenHash = hashToken(token);

  const invitation = await prisma.invitation.findUnique({
    where: { tokenHash },
    include: {
      workspace: {
        select: {
          id: true,
          ownerId: true,
        },
      },
    },
  });

  if (!invitation) {
    throw new ApiError(404, "Invalid invitation token");
  }
  if (invitation.status !== "PENDING") {
    throw new ApiError(400, "This invitation is no longer pending");
  }
  if (invitation.expiresAt <= now) {
    await prisma.invitation.updateMany({
      where: {
        id: invitation.id,
        status: "PENDING",
      },
      data: {
        status: "EXPIRED",
      },
    });
    throw new ApiError(400, "Invitation has expired");
  }
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      email: true,
    },
  });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (
    user.email.trim().toLowerCase() !== invitation.email.trim().toLowerCase()
  ) {
    throw new ApiError(403, "This invitation belongs to another email address");
  }

  if (user.id === invitation.workspace.ownerId) {
    throw new ApiError(409, "Workspace owner cannot accept an invitation");
  }
  return await prisma.$transaction(async (tx) => {
    const existingMember = await tx.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId,
          workspaceId: invitation.workspace.id,
        },
      },
    });
    if (existingMember) {
      throw new ApiError(409, "You are already a workspace member");
    }
    const claimed = await tx.invitation.updateMany({
      where: {
        id: invitation.id,

        status: "PENDING",
        expiresAt: { gte: now },
      },
      data: {
        status: "ACCEPTED",
        inviteeId: userId,
        respondedAt: now,
      },
    });
    if (claimed.count !== 1) {
      throw new ApiError(409, "Invitation has already been used or expired");
    }
    const membership = await tx.workspaceMember.create({
      data: {
        userId,
        workspaceId: invitation.workspaceId,
        role: invitation.role,
      },
      select: { id: true, role: true, workspaceId: true, createdAt: true },
    });
    return {
      message: "Invitation accepted successfully",
      membership,
    };
  });
};

export const rejectWorkspaceInvitation = async (
  token: string,
  userId: string,
) => {
  const tokenHash = hashToken(token);
  const invitation = await prisma.invitation.findUnique({
    where: {
      tokenHash,
    },
  });
  if (!invitation) {
    throw new ApiError(404, "Invalid invitation token");
  }

  if (invitation.status !== "PENDING") {
    throw new ApiError(400, "This invitation is no longer pending");
  }
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      email: true,
    },
  });
  if (!user || user?.email !== invitation.email) {
    throw new ApiError(403, "You cannot reject this invitation");
  }
  const now = new Date();
  if (invitation.expiresAt <= now) {
    await prisma.invitation.updateMany({
      where: {
        id: invitation.id,
        status: "PENDING",
      },
      data: {
        status: "EXPIRED",
      },
    });
    throw new ApiError(400, "Invitation has expired");
  }
  const result = await prisma.invitation.updateMany({
    where: {
      id: invitation.id,
      status: "PENDING",
      expiresAt: { gt: now },
    },
    data: {
      status: "REJECTED",
      inviteeId: userId,
      respondedAt: now,
    },
  });
  if (result.count !== 1) {
    throw new ApiError(409, "Invitation has already been used or expired");
  }
  return { message: "Invitation rejected successfully" };
};

export const cancelWorkspaceInvitation = async (
  userId: string,
  workspaceId: string,
  invitationId: string,
) => {
  const role = await getWorkspaceRole(userId, workspaceId);
  if (role !== "OWNER" && role !== "ADMIN") {
    throw new ApiError(403, "You cannot cancel this invitation");
  }
  const invitation = await prisma.invitation.findFirst({
    where: {
      id: invitationId,
      workspaceId,
    },
  });
  if (!invitation) {
    throw new ApiError(404, "Invitation not found");
  }
  if (invitation.status !== "PENDING") {
    throw new ApiError(400, "Only pending invitations can be cancelled");
  }
  if (role === "ADMIN" && invitation.invitedById !== userId) {
    throw new ApiError(403, "Admins can only cancel invitations they created");
  }
  const result = await prisma.invitation.updateMany({
    where: {
      id: invitationId,
      workspaceId,
      status: "PENDING",
    },
    data: {
      status: "CANCELLED",
      inviteeId: userId,
      respondedAt: new Date(),
    },
  });
  if (result.count !== 1) {
    throw new ApiError(409, "Invitation is no longer pending");
  }

  return { message: "Invitation cancelled successfully" };
};
