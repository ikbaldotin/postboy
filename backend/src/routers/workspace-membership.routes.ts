import express from "express";
import {
  acceptInvitation,
  cancelInvitation,
  createInvitation,
  listInvitations,
  rejectInvitation,
} from "../controllers/workspace-invitation.controller.js";
import isAuth from "../middleware/auth.middleware.js";
import {
  deleteWorkspaceMember,
  getALLWorkspaceMembers,
  getWorkspaceMemberById,
  updateWorkspaceMember,
} from "../controllers/workspace-member.controller.js";

const workspaceMembershipRouter = express.Router();
//invitation
workspaceMembershipRouter.post("/:workspaceId", isAuth, createInvitation);
workspaceMembershipRouter.get("/:workspaceId", isAuth, listInvitations);
workspaceMembershipRouter.delete(
  "/:workspaceId/invitations/:invitationId",
  isAuth,

  cancelInvitation,
);
workspaceMembershipRouter.post("/invitations/accept", isAuth, acceptInvitation);
workspaceMembershipRouter.post("/invitations/reject", isAuth, rejectInvitation);

//workspace member
workspaceMembershipRouter.get(
  "/:workspaceId/members",
  isAuth,
  getALLWorkspaceMembers,
);
workspaceMembershipRouter.get(
  "/:workspaceId/members/:memberId",
  isAuth,
  getWorkspaceMemberById,
);
workspaceMembershipRouter.patch(
  "/:workspaceId/members/:memberId",
  isAuth,
  updateWorkspaceMember,
);
workspaceMembershipRouter.delete(
  "/:workspaceId/members/:memberId",
  isAuth,
  deleteWorkspaceMember,
);
export default workspaceMembershipRouter;
