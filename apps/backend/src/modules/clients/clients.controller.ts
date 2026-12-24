import { NextFunction, Request, Response } from "express";
import {
  archiveClient,
  ClientServiceError,
  createOrganizationClient,
  getClientById,
  getOrganizationClients,
  updateClientById,
} from "./clients.service.js";
import {
  createClientSchema,
  updateClientSchema,
} from "./clients.validation.js";

export const getOrganizationClientsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const includeArchived = req.query.includeArchived === "true";

    const clients = await getOrganizationClients(
      res.locals.organizationId,
      includeArchived,
    );

    return res.status(200).json({
      success: true,
      data: clients,
    });
  } catch (error) {
    return next(error);
  }
};

export const createOrganizationClientController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = createClientSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid client details.",
        errors: parsed.error.flatten(),
      });
    }

    const client = await createOrganizationClient(
      res.locals.organizationId,
      parsed.data,
    );

    return res.status(200).json({
      success: true,
      data: client,
    });
  } catch (error) {
    return next(error);
  }
};

export const getClientByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const clientId = req.params.clientId;

    if (typeof clientId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid client ID.",
      });
    }

    const client = await getClientById(res.locals.organizationId, clientId);

    return res.status(200).json({
      success: true,
      data: client,
    });
  } catch (error) {
    if (error instanceof ClientServiceError) {
      return res.status(404).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    return next(error);
  }
};

export const updateClientController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = updateClientSchema.safeParse(req.body);

    const clientId = req.params.clientId;

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid client details.",
        errors: parsed.error.flatten(),
      });
    }

    if (typeof clientId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid client ID.",
      });
    }

    const updatedClient = await updateClientById(
      res.locals.organizationId,
      clientId,
      parsed.data,
    );

    return res.status(200).json({
      success: true,
      data: updatedClient,
    });
  } catch (error) {
    if (error instanceof ClientServiceError) {
      return res.status(404).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    return next(error);
  }
};

export const archiveClientController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const clientId = req.params.clientId;

    if (typeof clientId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid client ID.",
      });
    }

    const result = await archiveClient(res.locals.organizationId, clientId);

    return res.status(200).json({
      success: true,
      data: result,
      message: "Client archived successfully.",
    });
  } catch (error) {
    if (error instanceof ClientServiceError) {
      return res.status(404).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    return next(error);
  }
};
