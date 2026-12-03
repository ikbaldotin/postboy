import express from "express";
import isAuth from "../middleware/auth.middleware.js";
import {
  createWorkspace,
  deleteWorkspace,
  getWorkspaceById,
  getWorkspaces,
  updateWorkspace,
} from "../controllers/workspace.controller.js";

const workspaceRouter = express.Router();
workspaceRouter.post("/create", isAuth, createWorkspace);
workspaceRouter.get("/all", isAuth, getWorkspaces);
workspaceRouter.get("/:workspaceId", isAuth, getWorkspaceById);
workspaceRouter.patch("/:workspaceId", isAuth, updateWorkspace);
workspaceRouter.delete("/:workspaceId", isAuth, deleteWorkspace);
export default workspaceRouter;
