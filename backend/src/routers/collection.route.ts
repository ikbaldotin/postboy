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

collectionRouter.post("/create", isAuth, createCollection);
collectionRouter.get("/get", isAuth, getCollections);
collectionRouter.get("/get/:collectionId", isAuth, getCollectionById);
collectionRouter.patch("/update/:collectionId", isAuth, updateCollection);
collectionRouter.delete("/delete/:collectionId", isAuth, deleteCollection);

export default collectionRouter;
