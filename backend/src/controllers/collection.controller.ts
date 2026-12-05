import { NextFunction, Request, Response } from "express";
import { collectionValidator } from "../validators/collection.validator.js";
import {
  createCollectionService,
  deleteCollectionService,
  getCollectionByIdService,
  getCollectionService,
  updateCollectionService,
} from "../services/collection.service.js";

export const createCollection = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const data = collectionValidator.parse(req.body);
    const result = await createCollectionService(workspaceId, data);
    res.status(201).json({
      success: true,
      result,
    });
  } catch (error) {
    next(error);
  }
};

export const getCollections = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const result = await getCollectionService(workspaceId);
    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    next(error);
  }
};

export const getCollectionById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const collectionId = req.params.collectionId as string;
    const result = await getCollectionByIdService(workspaceId, collectionId);
    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    next(error);
  }
};
export const updateCollection = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const collectionId = req.params.collectionId as string;
    const data = collectionValidator.parse(req.body);
    const result = await updateCollectionService(
      workspaceId,
      collectionId,
      data,
    );
    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    next(error);
  }
};
export const deleteCollection = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const collectionId = req.params.collectionId as string;
    const result = await deleteCollectionService(collectionId, workspaceId);
    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    next(error);
  }
};
