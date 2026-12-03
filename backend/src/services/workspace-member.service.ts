import { prisma } from "../config/db.js";
import { ApiError } from "../utils/api-error.js";

export const getWorkspaceMembers = async (workspaceId: string) => {
  const workspace = await prisma.workspace.findUnique({
    where: {
      id: workspaceId,
    },
    select: {
      id: true,
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      workspaceMembers: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          role: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });
  if (!workspace) {
    throw new ApiError(404, "Workspace not found");
  }
  return {
    owner: workspace.owner,
    members: workspace.workspaceMembers,
  };
};

export const getWorkspaceMember = async (
  workspaceId: string,
  memberId: string,
) => {
  const member = await prisma.workspaceMember.findFirst({
    where: {
      id: memberId,
      workspaceId,
    },
    select: {
      id: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
  if (!member) {
    throw new ApiError(404, "Workspace member not found");
  }
  return member;
};

export const updateWorkspaceMemberRole = async (
  workspaceId: string,
  memberId: string,
  userId: string,
  role: "ADMIN" | "MEMBER",
) => {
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
  if (workspace.ownerId !== userId) {
    throw new ApiError(403, "Only the workspace owner can update member roles");
  }
  const member = await prisma.workspaceMember.findFirst({
    where: {
      id: memberId,
      workspaceId,
    },
  });
  if (!member) {
    throw new ApiError(404, "Workspace member not found");
  }
  return prisma.workspaceMember.update({
    where: { id: memberId },
    data: { role },
    select: {
      id: true,
      role: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
};

export const removeWorkspaceMember = async (
  workspaceId: string,
  memberId: string,
  userId: string,
) => {
  const workspace = await prisma.workspace.findUnique({
    where: {
      id: workspaceId,
    },
    select: {
      ownerId: true,
      workspaceMembers: {
        where: {
          id: memberId,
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
  const isOwner = workspace.ownerId === userId;
  const Role = workspace.workspaceMembers[0]?.role;
  if (!isOwner && Role !== "ADMIN") {
    throw new ApiError(403, "Insufficient permissions");
  }
  const member = await prisma.workspaceMember.findFirst({
    where: {
      id: memberId,
      workspaceId,
    },
  });
  if (!member) {
    throw new ApiError(404, "Workspace member not found");
  }
  if (member.userId === userId) {
    throw new ApiError(400, "You cannot remove yourself using this endpoint");
  }
  if (!isOwner && member.role === "ADMIN") {
    throw new ApiError(403, "Admins cannot remove other admins");
  }
  await prisma.workspaceMember.delete({
    where: {
      id: memberId,
    },
  });
};
