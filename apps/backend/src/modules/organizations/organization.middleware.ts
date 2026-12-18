import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../../database/prisma.js";
import { MemberRole } from "../../generated/prisma/enums.js";

const organizationIdSchema = z.string().uuid();

export const requireOrganization = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const organizationId =
      req.params.organizationId || req.header("X-Organization-Id");

    const parsedOrganizationId = organizationIdSchema.safeParse(organizationId);

    if (!parsedOrganizationId.success) {
      res.status(400).json({
        success: false,
        message: "A valid organization ID is required.",
      });
      return;
    }

    const user = res.locals.user;

    if (!user?.id) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const membership = await prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId: user.id,
          organizationId: parsedOrganizationId.data,
        },
      },
      select: {
        organizationId: true,
        role: true,
      },
    });

    if (!membership) {
      res.status(403).json({
        success: false,
        message: "You do not have access to this organization.",
      });
      return;
    }

    res.locals.organizationId = membership.organizationId;
    res.locals.organizationRole = membership.role;

    next();
  } catch (error) {
    next(error);
  }
};

export const authorizeRoles = (...allowedRoles: MemberRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = res.locals.organizationRole as MemberRole | undefined;

    if (!userRole) {
      res.status(403).json({
        success: false,
        message: "Organization access is required.",
      });
      return;
    }

    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action.",
      });
      return;
    }

    next();
  };
};
