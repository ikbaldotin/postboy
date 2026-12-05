import { prisma } from "../config/db.js";
import { ApiError } from "../utils/api-error.js";
import {
  requestDTO,
  updateRequestDTO,
} from "../validators/request.validator.js";

export const createRequestService = async (
  collectionId: string,
  data: requestDTO,
) => {
  const collection = await prisma.collection.findUnique({
    where: {
      id: collectionId,
    },
  });
  if (!collection) {
    throw new ApiError(404, "Collection not found");
  }
  const request = await prisma.request.create({
    data: {
      name: data.name,
      method: data.method,
      url: data.url,
      parameters: data.parameters,
      headers: data.headers,
      body: data.headers,
      collectionId: collection.id,
    },
  });
  return request;
};

export const getRequestsService = async (collectionId: string) => {
  const collection = await prisma.collection.findUnique({
    where: {
      id: collectionId,
    },
  });
  if (!collection) {
    throw new ApiError(404, "Collection not found");
  }
  const request = await prisma.request.findFirst({
    where: {
      collectionId: collection.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
  return request;
};

export const getRequestByIdService = async (
  collectionId: string,
  requestId: string,
) => {
  const collection = await prisma.collection.findUnique({
    where: {
      id: collectionId,
    },
  });
  if (!collection) {
    throw new ApiError(404, "Collection not found");
  }
  const request = await prisma.request.findUnique({
    where: {
      collectionId_id: {
        collectionId,
        id: requestId,
      },
    },
  });
  return request;
};

export const updateRequestService = async (
  collectionId: string,
  requestId: string,
  data: updateRequestDTO,
) => {
  const existingRequest = await prisma.request.findUnique({
    where: {
      collectionId_id: {
        collectionId,
        id: requestId,
      },
    },
  });
  if (!existingRequest) {
    throw new ApiError(404, "Request not found");
  }
  const request = await prisma.request.update({
    where: {
      id: existingRequest.id,
      collectionId: existingRequest.collectionId,
    },
    data: {
      name: data.name,
      method: data.method,
      url: data.url,
      parameters: data.parameters,
      headers: data.headers,
      body: data.body,
    },
  });
  return request;
};

export const deleteRequestService = async (
  collectionId: string,
  requestId: string,
) => {
  const request = await prisma.request.findUnique({
    where: {
      collectionId_id: {
        collectionId,
        id: requestId,
      },
    },
  });
  if (!request) {
    throw new ApiError(404, "Request not found");
  }
  await prisma.request.delete({
    where: {
      id: request.id,
    },
  });
};
