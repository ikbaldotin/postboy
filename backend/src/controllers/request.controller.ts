import { Response, Request, NextFunction } from "express";
import {
  createRequestService,
  deleteRequestService,
  getRequestByIdService,
  getRequestsService,
  updateRequestService,
} from "../services/request.service.js";
import {
  requestValidator,
  updateRequestValidator,
} from "../validators/request.validator.js";

export const createRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const collectionId = req.params.collectionId as string;
    const data = requestValidator.parse(req.body);
    const result = await createRequestService(collectionId, data);
    res.status(201).json({
      success: true,
      message: "Request created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getRequests = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const collectionId = req.params.collectionId as string;
    const result = await getRequestsService(collectionId);
    res.status(200).json({
      success: true,
      message: "Requests fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getRequestById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const collectionId = req.params.collectionId as string;
    const requestId = req.params.requestId as string;
    const result = await getRequestByIdService(collectionId, requestId);
    res.status(200).json({
      success: true,
      message: "Request fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
export const updateRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const collectionId = req.params.collectionId as string;
    const requestId = req.params.requestId as string;
    const data = updateRequestValidator.parse(req.body);
    const result = await updateRequestService(collectionId, requestId, data);
    res.status(200).json({
      success: true,
      message: "Request updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRequest = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const collectionId = req.params.collectionId as string;
    const requestId = req.params.requestId as string;
    await deleteRequestService(collectionId, requestId);
    res.status(200).json({
      success: true,
      message: "Request deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
