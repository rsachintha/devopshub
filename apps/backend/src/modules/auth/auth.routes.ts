import { Router } from "express";
import {
  forgotPasswordController,
  loginController,
  logoutController,
  meController,
  registerController,
  resetPasswordController,
} from "./auth.controller.js";

import {
  authenticate,
  forgotPasswordLimiter,
  loginLimiter,
  resetPasswordLimiter,
} from "./auth.middleware.js";

const router = Router();

router.post("/register", registerController);
router.post("/login", loginLimiter, loginController);
router.post("/logout", logoutController);
router.get("/me", authenticate, meController);
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  forgotPasswordController,
);
router.post("/reset-password", resetPasswordLimiter, resetPasswordController);

export default router;
