import type { Request, Response, NextFunction } from "express";
import {
  loginUser,
  registerUser,
  requestPasswordReset,
  resetPassword,
} from "./auth.service.js";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "./auth.validation.js";
import { deleteSession } from "./session.service.js";
import { createCsrfToken } from "./csrf.service.js";

export const registerController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  {
    try {
      const input = registerSchema.parse(req.body);

      const result = await registerUser(input);

      const { sessionToken, ...responseData } = result;

      res.cookie("session_token", sessionToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: "/",
      });

      res.status(201).json({
        success: true,
        message: "Account created successfully.",
        data: responseData,
      });
    } catch (error) {
      next(error);
    }
  }
};

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const input = loginSchema.parse(req.body);

    const result = await loginUser(input);

    if (!result) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    const { sessionToken, ...responseData } = result;

    res.cookie("session_token", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.status(200).json({
      success: true,
      message: "User logged in successfully.",
      data: responseData,
    });
  } catch (error) {
    next(error);
  }
};

export const meController = async (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: {
      user: res.locals.user,
    },
  });
};

export const logoutController = async (req: Request, res: Response) => {
  const sessionToken = req.cookies?.session_token;

  if (sessionToken && typeof sessionToken === "string") {
    await deleteSession(sessionToken);
  }

  res.clearCookie("session_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });

  res.status(200).json({
    success: true,
    message: "User logged out successfully.",
  });
};

export const forgotPasswordController = async (req: Request, res: Response) => {
  const input = forgotPasswordSchema.parse(req.body);

  await requestPasswordReset(input);

  res.status(200).json({
    success: true,
    message:
      "If an account exists with that email, you will receive password reset instructions.",
  });
};

export const resetPasswordController = async (req: Request, res: Response) => {
  const input = resetPasswordSchema.parse(req.body);

  const success = await resetPassword(input);

  if (!success) {
    res.status(400).json({
      success: false,
      message: "Invalid or expired password reset token.",
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: "Password has been reset successfully.",
  });
};

export const csrfController = async (req: Request, res: Response) => {
  const sessionToken = req.cookies?.session_token;

  if (!sessionToken || typeof sessionToken !== "string") {
    res.status(401).json({
      success: false,
      message: "Authentication required.",
    });
    return;
  }

  const csrfToken = createCsrfToken(sessionToken);

  res.status(200).json({
    success: true,
    data: {
      csrfToken,
    },
  });
};
