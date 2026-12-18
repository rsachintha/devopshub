import type { Request, Response, NextFunction } from "express";
import {
  getOrganizationById,
  getOrganizationMembers,
  getOrganizations,
  removeOrganizationMember,
  updateOrganizationById,
  updateOrganizationMemberRole,
} from "./organization.service.js";
import {
  updateMemberRoleSchema,
  updateOrganizationSchema,
} from "./organization.validation.js";

export const getOrganizationsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = res.locals?.userId;

    const organizations = await getOrganizations(userId);

    if (!organizations) {
      res.status(404).json({
        success: false,
        message: "Organizations not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        organizations: organizations.map((membership) => ({
          id: membership.organization.id,
          name: membership.organization.name,
          role: membership.role,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrganizationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organizationId = res.locals.organizationId;

    const organization = await getOrganizationById(organizationId);

    if (!organization) {
      res.status(404).json({
        success: false,
        message: "Organization not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        organization,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrganizationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organizationId = res.locals.organizationId;
    const parsed = updateOrganizationSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid organization details.",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const organization = await updateOrganizationById(
      organizationId,
      parsed.data,
    );

    res.status(200).json({
      success: true,
      data: { organization },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrganizationMembersController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organizationId = res.locals.organizationId;

    const members = await getOrganizationMembers(organizationId);

    res.status(200).json({
      success: true,
      data: {
        members: members.map((membership) => ({
          userId: membership.user.id,
          name: membership.user.name,
          email: membership.user.email,
          role: membership.role,
          joinedAt: membership.createdAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrganizationMemberRoleController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = updateMemberRoleSchema.safeParse(req.body);

    const { userId } = req.params;

    if (typeof userId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid user id.",
      });
      return;
    }

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Invalid member role.",
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const membership = await updateOrganizationMemberRole(
      res.locals.organizationId,
      userId,
      res.locals.organizationRole,
      parsed.data,
    );

    res.status(200).json({
      success: true,
      data: { membership },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "MEMBER_NOT_FOUND") {
      res.status(404).json({
        success: false,
        message: "Organization member not found.",
      });
      return;
    }

    if (error instanceof Error && error.message === "LAST_OWNER") {
      res.status(409).json({
        success: false,
        message: "An organization must have at least one owner.",
      });
      return;
    }

    if (
      error instanceof Error &&
      error.message === "INSUFFICIENT_MEMBER_PERMISSION"
    ) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to change this member's role.",
      });
      return;
    }

    next(error);
  }
};

export const removeOrganizationMemberController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { userId } = req.params;

    if (typeof userId !== "string") {
      res.status(400).json({
        success: false,
        message: "Invalid user id.",
      });
      return;
    }

    const membership = await removeOrganizationMember(
      res.locals.organizationId,
      userId,
      res.locals.userId,
      res.locals.organizationRole,
    );

    res.status(200).json({
      success: true,
      data: { membership },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "MEMBER_NOT_FOUND") {
        res.status(404).json({
          success: false,
          message: "Organization member not found.",
        });
        return;
      }

      if (error.message === "INSUFFICIENT_MEMBER_PERMISSION") {
        res.status(403).json({
          success: false,
          message: "You do not have permission to change this member's role.",
        });
        return;
      }

      if (error.message === "CANNOT_REMOVE_SELF") {
        res.status(400).json({
          success: false,
          message: "You cannot remove yourself using this endpoint.",
        });
        return;
      }
    }

    next(error);
  }
};
