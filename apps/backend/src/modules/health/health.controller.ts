import { RequestHandler } from "express";

export const getHealth: RequestHandler = (_req, res) => {
  res.status(200).json({
    success: true,
    message: "DevOpsHub API is running",
    timestamp: new Date().toISOString(),
  });
};
