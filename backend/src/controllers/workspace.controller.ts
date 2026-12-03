import { NextFunction, Request, Response } from "express";
import { workspaceSchema } from "../validators/workspace.validator.js";
import {
  creatWorkspaceService,
  deleteWorkspaceService,
  getAllWorkspaceService,
  getWorkspaceByIdService,
  updateWorkspaceService,
} from "../services/workspace.service.js";

export const createWorkspace = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId as string;
    const data = workspaceSchema.parse(req.body);

    const result = await creatWorkspaceService(userId, data);
    res.status(201).json({
      message: "Workspace created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkspaces = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId as string;
    const result = await getAllWorkspaceService(userId);
    res.status(200).json({
      message: "All Workspaces fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkspaceById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const result = await getWorkspaceByIdService(workspaceId);
    res.status(200).json({
      message: "Workspace fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
export const updateWorkspace = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId as string;
    const workspaceId = req.params.workspaceId as string;
    const data = workspaceSchema.parse(req.body);
    const result = await updateWorkspaceService(userId, workspaceId, data);
    res.status(200).json({
      message: "Workspace updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteWorkspace = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId as string;
    const workspaceId = req.params.workspaceId as string;
    await deleteWorkspaceService(userId, workspaceId);
    res.status(200).json({
      message: "Workspace deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
