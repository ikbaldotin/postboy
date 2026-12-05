import express from "express";
import {
  createCollection,
  deleteCollection,
  getCollectionById,
  getCollections,
  updateCollection,
} from "../controllers/collection.controller.js";
import isAuth from "../middleware/auth.middleware.js";
const collectionRouter = express.Router();

collectionRouter.post("/create/:workspaceId", isAuth, createCollection);
collectionRouter.get("/get/:workspaceId", isAuth, getCollections);
collectionRouter.get(
  "/get/:workspaceId/collectionId/:collectionId",
  isAuth,
  getCollectionById,
);
collectionRouter.patch(
  "/update/:workspaceId/collectionId/:collectionId",
  isAuth,
  updateCollection,
);
collectionRouter.delete("/delete/:collectionId", isAuth, deleteCollection);

export default collectionRouter;
