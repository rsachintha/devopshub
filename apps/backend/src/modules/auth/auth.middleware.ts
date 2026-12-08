import type { Request, Response, NextFunction } from "express";
import { validateSession } from "./session.service.js";
import rateLimit from "express-rate-limit";

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const sessionToken = req.cookies?.session_token;

    if (!sessionToken || typeof sessionToken !== "string") {
      res.status(401).json({
        success: false,
        message: "Autentication required.",
      });
      return;
    }

    const result = await validateSession(sessionToken);

    if (!result) {
      res.status(401).json({
        success: false,
        message: "Autentication required.",
      });
      return;
    }

    res.locals.user = result.user;
    res.locals.session = result.session;

    next();
  } catch (error) {
    next(error);
  }
};

export const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

export const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset requests. Please try again later.",
  },
});

export const resetPasswordLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset attempts. Please try again later.",
  },
});
