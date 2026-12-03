import { prisma } from "../config/db.js";
import { ApiError } from "../utils/api-error.js";
import { workspaceDTO } from "../validators/workspace.validator.js";

export const creatWorkspaceService = async (
  userId: string,
  data: workspaceDTO,
) => {
  const existingWorkspace = await prisma.workspace.findUnique({
    where: {
      ownerId_name: {
        ownerId: userId,
        name: data.name,
      },
    },
  });
  if (existingWorkspace) {
    throw new ApiError(409, "Workspace name is already taken");
  }
  const workspace = await prisma.$transaction(async (tx) => {
    const ws = await tx.workspace.create({
      data: {
        ownerId: userId,
        name: data.name,
        description: data.description,
      },
    });
    await tx.workspaceMember.create({
      data: {
        userId,
        workspaceId: ws.id,
        role: "OWNER",
      },
    });
  });
  return workspace;
};

export const getAllWorkspaceService = async (userId: string) => {
  const workspaces = await prisma.workspace.findMany({
    where: {
      ownerId: userId,
    },
  });
  if (!workspaces) {
    throw new ApiError(404, "No workspaces found for this user");
  }
  return workspaces;
};

export const getWorkspaceByIdService = async (workspaceId: string) => {
  const workspace = await prisma.workspace.findFirst({
    where: {
      id: workspaceId,
    },
  });
  if (!workspace) {
    throw new ApiError(404, "Workspace not found");
  }
  return workspace;
};

export const updateWorkspaceService = async (
  userId: string,
  workspaceId: string,
  data: workspaceDTO,
) => {
  const member = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId,
      userId,
      role: {
        in: ["OWNER", "ADMIN"],
      },
    },
  });
  if (!member) {
    throw new ApiError(
      403,
      "You do not have permission to update this workspace",
    );
  }
  const workspace = await prisma.workspace.update({
    where: {
      id: workspaceId,
    },
    data,
  });
  return workspace;
};

export const deleteWorkspaceService = async (
  userId: string,
  workspaceId: string,
) => {
  const member = await prisma.workspaceMember.findFirst({
    where: {
      userId,
      workspaceId,
      role: {
        in: ["OWNER"],
      },
    },
  });
  if (!member) {
    throw new ApiError(
      403,
      "You do not have permission to delete this workspace",
    );
  }
  await prisma.workspace.delete({
    where: {
      id: workspaceId,
    },
  });
};
