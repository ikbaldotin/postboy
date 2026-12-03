import { Request, Response, NextFunction } from "express";
import {
  getWorkspaceMember,
  getWorkspaceMembers,
  removeWorkspaceMember,
  updateWorkspaceMemberRole,
} from "../services/workspace-member.service.js";
import { updateMemberRoleSchema } from "../validators/workspace-member.validator.js";

export const getALLWorkspaceMembers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const members = await getWorkspaceMembers(workspaceId);
    res.status(200).json({
      success: true,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

export const getWorkspaceMemberById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const workspaceId = req.params.workspaceId as string;
    const memberId = req.params.memberId as string;
    const member = await getWorkspaceMember(workspaceId, memberId);
    res.status(200).json({
      success: true,
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

export const updateWorkspaceMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId as string;
    const workspaceId = req.params.workspaceId as string;
    const memberId = req.params.memberId as string;
    const { role } = updateMemberRoleSchema.parse(req.body);
    const member = await updateWorkspaceMemberRole(
      workspaceId,
      memberId,
      userId,
      role,
    );
    res.status(200).json({
      success: true,
      message: "Member role updated successfully",
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteWorkspaceMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.userId as string;
    const workspaceId = req.params.workspaceId as string;
    const memberId = req.params.memberId as string;
    const result = await removeWorkspaceMember(workspaceId, memberId, userId);
    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    next(error);
  }
};
