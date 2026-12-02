import express from "express";
import {
  changePassword,
  getCurrentUser,
  login,
  logout,
  register,
} from "../controllers/auth.controller.js";
import isAuth from "../middleware/auth.middleware.js";

const authRouter = express.Router();
authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/me", isAuth, getCurrentUser);
authRouter.post("/logout", isAuth, logout);
authRouter.patch("/changePassword", isAuth, changePassword);

export default authRouter;
