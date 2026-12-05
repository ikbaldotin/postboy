import express from "express";
import {
  createRequest,
  deleteRequest,
  getRequestById,
  getRequests,
  updateRequest,
} from "../controllers/request.controller.js";

const requestRouter = express.Router();
requestRouter.post("/:collectionId", createRequest);
requestRouter.get("/:collectionId", getRequests);
requestRouter.get("/:collectionId/requestId/:requestId", getRequestById);
requestRouter.patch("/:collectionId/requestId/:requestId", updateRequest);
requestRouter.delete("/:collectionId/requestId/:requestId", deleteRequest);

export default requestRouter;
