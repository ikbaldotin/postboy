import { NextFunction, Request, Response } from "express";
import {
  createInvitationSchema,
  invitationTokenSchema,
} from "../validators/workspace-invitation.validator.js";
import {
  acceptWorkspaceInvitation,
  cancelWorkspaceInvitation,
  createWorkspaceInvitation,
  getWorkspaceInvitations,
  rejectWorkspaceInvitation,
} from "../services/workspace-invitation.service.js";

export const createInvitation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId as string;
    const workspaceId = req.params.workspaceId as string;
    const data = createInvitationSchema.parse(req.body);

    const result = await createWorkspaceInvitation(
      userId,
      workspaceId,
      data.email,
      data.role,
    );
    res.status(201).json({
      success: true,
      message: "Invitation created successfully",
      data: {
        invitation: result.invitation,
        ...(process.env.NODE_ENV !== "production"
          ? { invitationToken: result.token }
          : {}),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const listInvitations = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const invitations = await getWorkspaceInvitations(workspaceId);

    res.status(200).json({
      success: true,
      data: invitations,
    });
  } catch (error) {
    next(error);
  }
};
export const acceptInvitation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const data = invitationTokenSchema.parse(req.body);
    const userId = req.userId as string;
    const result = await acceptWorkspaceInvitation(userId, data.token);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const rejectInvitation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId as string;
    const data = invitationTokenSchema.parse(req.body);
    const result = await rejectWorkspaceInvitation(data.token, userId);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelInvitation = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId as string;
    const workspaceId = req.params.workspaceId as string;
    const invitationId = req.params.invitationId as string;
    const result = await cancelWorkspaceInvitation(
      userId,
      workspaceId,
      invitationId,
    );
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};
