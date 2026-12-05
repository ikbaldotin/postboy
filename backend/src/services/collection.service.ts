import { collectionDTO } from "../validators/collection.validator.js";
import { prisma } from "../config/db.js";
import { ApiError } from "../utils/api-error.js";

export const createCollectionService = async (
  workspaceId: string,
  data: collectionDTO,
) => {
  const existingCollection = await prisma.collection.findUnique({
    where: {
      workspaceId_name: {
        workspaceId,
        name: data.name,
      },
    },
  });
  if (existingCollection) {
    throw new ApiError(
      400,
      "Collection with this name already exists in the workspace",
    );
  }
  const collection = await prisma.collection.create({
    data: {
      name: data.name,
      description: data.description,
      workspaceId,
    },
  });
  return collection;
};

export const getCollectionService = async (workspaceId: string) => {
  const collection = await prisma.collection.findMany({
    where: {
      workspaceId,
    },
  });
  return collection;
};

export const getCollectionByIdService = async (
  workspaceId: string,
  collectionId: string,
) => {
  const collection = await prisma.collection.findUnique({
    where: {
      id: collectionId,
      workspaceId,
    },
  });
  return collection;
};

export const updateCollectionService = async (
  workspaceId: string,
  collectionId: string,
  data: collectionDTO,
) => {
  const collection = await prisma.collection.update({
    where: {
      id: collectionId,
      workspaceId,
    },
    data: {
      name: data.name,
      description: data.description,
    },
  });
  return collection;
};

export const deleteCollectionService = async (
  collectionId: string,
  workspaceId: string,
) => {
  const collection = await prisma.collection.findUnique({
    where: {
      id: collectionId,
      workspaceId,
    },
  });
  if (!collection) {
    throw new ApiError(404, "Collection not found");
  }
  await prisma.collection.delete({
    where: {
      id: collectionId,
    },
  });
};
