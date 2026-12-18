import { prisma } from "../../database/prisma.js";
import { MemberRole } from "../../generated/prisma/enums.js";
import {
  UpdateMemberRoleInput,
  UpdateOrganizationInput,
} from "./organization.validation.js";

export const getOrganizations = async (userId: string) => {
  return prisma.membership.findMany({
    where: {
      userId,
    },
    select: {
      role: true,
      organization: {
        select: {
          id: true,
          name: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};

export const getOrganizationById = async (organizationId: string) => {
  return prisma.organization.findUnique({
    where: {
      id: organizationId,
    },
    select: {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const updateOrganizationById = async (
  organizationId: string,
  input: UpdateOrganizationInput,
) => {
  return prisma.organization.update({
    where: { id: organizationId },
    data: { name: input.name },
    select: {
      id: true,
      name: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const getOrganizationMembers = async (organizationId: string) => {
  return prisma.membership.findMany({
    where: { organizationId: organizationId },
    select: {
      userId: true,
      role: true,
      createdAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};

export const updateOrganizationMemberRole = async (
  organizationId: string,
  userId: string,
  actorRole: MemberRole,
  input: UpdateMemberRoleInput,
) => {
  return prisma.$transaction(async (tx) => {
    const membership = await tx.membership.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!membership) {
      throw new Error("MEMBER_NOT_FOUND");
    }

    const currentUserRole = actorRole;

    // Only OWNER can assign or remove OWNER privileges.
    if (
      (membership.role === MemberRole.OWNER ||
        input.role === MemberRole.OWNER) &&
      currentUserRole !== MemberRole.OWNER
    ) {
      throw new Error("INSUFFICIENT_MEMBER_PERMISSION");
    }

    // ADMIN cannot modify another ADMIN.
    if (
      currentUserRole === MemberRole.ADMIN &&
      membership.role === MemberRole.ADMIN
    ) {
      throw new Error("INSUFFICIENT_MEMBER_PERMISSION");
    }

    if (
      membership.role === MemberRole.OWNER &&
      input.role !== MemberRole.OWNER
    ) {
      const ownerCount = await tx.membership.count({
        where: {
          organizationId,
          role: MemberRole.OWNER,
        },
      });

      if (ownerCount <= 1) {
        throw new Error("LAST_OWNER");
      }
    }

    return tx.membership.update({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
      data: {
        role: input.role,
      },
      select: {
        userId: true,
        role: true,
        createdAt: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });
  });
};

export const removeOrganizationMember = async (
  organizationId: string,
  userId: string,
  actorUserId: string,
  actorRole: MemberRole,
) => {
  return prisma.$transaction(async (tx) => {
    const membership = await tx.membership.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    if (!membership) {
      throw new Error("MEMBER_NOT_FOUND");
    }

    if (userId === actorUserId) {
      throw new Error("CANNOT_REMOVE_SELF");
    }

    // An ADMIN cannot remove another ADMIN or an OWNER.
    if (
      actorRole === MemberRole.ADMIN &&
      membership.role !== MemberRole.MEMBER
    ) {
      throw new Error("INSUFFICIENT_MEMBER_PERMISSION");
    }

    // Only an OWNER can remove another OWNER.
    if (
      membership.role === MemberRole.OWNER &&
      actorRole !== MemberRole.OWNER
    ) {
      throw new Error("INSUFFICIENT_MEMBER_PERMISSION");
    }

    // Prevent removing the last OWNER.
    if (membership.role === MemberRole.OWNER) {
      const ownerCount = await tx.membership.count({
        where: {
          organizationId,
          role: MemberRole.OWNER,
        },
      });

      if (ownerCount <= 1) {
        throw new Error("LAST_OWNER");
      }
    }

    await tx.membership.delete({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
    });

    return {
      userId,
      organizationId,
    };
  });
};
