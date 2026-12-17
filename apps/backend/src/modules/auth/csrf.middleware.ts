import type { Request, Response, NextFunction } from "express";
import { env } from "../../config/env.js";
import { validateCsrfToken } from "./csrf.service.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

export const csrfProtection = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Safe HTTP methods do not require CSRF validation.
    if (SAFE_METHODS.includes(req.method)) {
      next();
      return;
    }

    // Validate the request origin.
    const origin = req.get("Origin");

    if (origin !== env.FRONTEND_URL) {
      res.status(403).json({
        success: false,
        message: "Invalid request origin.",
      });
      return;
    }

    // Read the authenticated session cookie.
    const sessionToken = req.cookies?.session_token;

    if (!sessionToken || typeof sessionToken !== "string") {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    // Read the CSRF token from the custom request header.
    const csrfToken = req.get("X-CSRF-Token");

    if (!csrfToken || !validateCsrfToken(sessionToken, csrfToken)) {
      res.status(403).json({
        success: false,
        message: "Invalid or missing CSRF token.",
      });
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
};
