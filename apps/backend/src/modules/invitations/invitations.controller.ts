import { NextFunction, Request, Response } from "express";
import {
  acceptInvitationSchema,
  createInvitationSchema,
} from "./invitations.validation.js";
import {
  acceptInvitation,
  createInvitation,
  getOrganizationInvitations,
  InvitationServiceError,
  revokeInvitation,
} from "./invitations.service.js";

export const createInvitationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = createInvitationSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation details.",
        errors: parsed.error.flatten(),
      });
    }

    const invitation = await createInvitation({
      organizationId: res.locals.organizationId,
      actorUserId: res.locals.userId,
      actorRole: res.locals.organizationRole,
      input: parsed.data,
    });

    return res.status(201).json({
      success: true,
      data: invitation,
    });
  } catch (error) {
    if (error instanceof InvitationServiceError) {
      const statusCode =
        error.code === "INSUFFICIENT_PERMISSION"
          ? 403
          : error.code === "ALREADY_A_MEMBER"
            ? 409
            : error.code === "INVITATION_ALREADY_EXISTS"
              ? 409
              : error.code === "INVITATION_EMAIL_FAILED"
                ? 502
                : 400;

      return res.status(statusCode).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    return next(error);
  }
};

export const getOrganizationInvitationsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const invitations = await getOrganizationInvitations(
      res.locals.organizationId,
    );

    return res.status(200).json({
      success: true,
      data: invitations,
    });
  } catch (error) {
    return next(error);
  }
};

export const revokeInvitationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const invitationId = req.params.invitationId;

    if (typeof invitationId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation ID.",
      });
    }

    if (!invitationId) {
      return res.status(400).json({
        success: false,
        message: "Invitation ID is required.",
      });
    }

    const result = await revokeInvitation(
      res.locals.organizationId,
      invitationId,
    );

    return res.status(200).json({
      success: true,
      data: result,
      message: "Invitation revoked successfully.",
    });
  } catch (error) {
    if (error instanceof InvitationServiceError) {
      const statusCode = error.code === "INVITATION_NOT_FOUND" ? 404 : 400;

      return res.status(statusCode).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    return next(error);
  }
};

export const acceptOrganizationInvitationsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = acceptInvitationSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation details.",
        errors: parsed.error.flatten(),
      });
    }

    const result = await acceptInvitation(
      res.locals.userId,
      res.locals.user.email,
      parsed.data,
    );

    return res.status(200).json({
      success: true,
      data: result,
      message: "Invitation accepted successfully.",
    });
  } catch (error) {
    if (error instanceof InvitationServiceError) {
      const statusCode =
        error.code === "INVALID_INVITATION" ||
        error.code === "INVITATION_EXPIRED" ||
        error.code === "INVITATION_ALREADY_ACCEPTED"
          ? 400
          : error.code === "EMAIL_MISMATCH"
            ? 403
            : error.code === "ALREADY_A_MEMBER"
              ? 409
              : 400;

      return res.status(statusCode).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }

    return next(error);
  }
};
