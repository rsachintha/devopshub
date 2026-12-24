import { createHash, randomBytes } from "node:crypto";
import { MemberRole } from "../../generated/prisma/client.js";
import { prisma } from "../../database/prisma.js";
import { sendEmail } from "../../services/email/email.service.js";
import type {
  AcceptInvitationInput,
  CreateInvitationInput,
} from "./invitations.validation.js";

const INVITATION_EXPIRY_DAYS = 7;

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export class InvitationServiceError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "InvitationServiceError";
  }
}

const hashToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};

interface CreateInvitationOptions {
  organizationId: string;
  actorUserId: string;
  actorRole: MemberRole;
  input: CreateInvitationInput;
}

export const createInvitation = async ({
  organizationId,
  actorUserId,
  actorRole,
  input,
}: CreateInvitationOptions) => {
  const email = input.email.toLowerCase();

  // Only OWNER and ADMIN can invite members.
  if (actorRole !== MemberRole.OWNER && actorRole !== MemberRole.ADMIN) {
    throw new InvitationServiceError(
      "INSUFFICIENT_PERMISSION",
      "You do not have permission to invite members.",
    );
  }

  // ADMIN can only invite MEMBER.
  if (actorRole === MemberRole.ADMIN && input.role !== MemberRole.MEMBER) {
    throw new InvitationServiceError(
      "INSUFFICIENT_PERMISSION",
      "Admins can only invite members with the MEMBER role.",
    );
  }

  // Prevent inviting an existing organisation member.
  const existingMembership = await prisma.membership.findFirst({
    where: {
      organizationId,
      user: {
        email,
      },
    },
  });

  if (existingMembership) {
    throw new InvitationServiceError(
      "ALREADY_A_MEMBER",
      "This user is already a member of the organisation.",
    );
  }

  const now = new Date();

  // Reuse an existing pending invitation if it has not expired.
  const existingInvitation = await prisma.invitation.findFirst({
    where: {
      organizationId,
      email,
      acceptedAt: null,
      expiresAt: {
        gt: now,
      },
    },
  });

  if (existingInvitation) {
    throw new InvitationServiceError(
      "INVITATION_ALREADY_EXISTS",
      "A pending invitation already exists for this email.",
    );
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);

  const expiresAt = new Date(
    now.getTime() + INVITATION_EXPIRY_DAYS * DAY_IN_MS,
  );

  const invitation = await prisma.invitation.create({
    data: {
      organizationId,
      email,
      role: input.role,
      tokenHash,
      expiresAt,
    },
    select: {
      id: true,
      email: true,
      role: true,
      expiresAt: true,
      createdAt: true,
    },
  });

  // Email delivery happens after the invitation is saved.
  const invitationUrl = `${process.env.FRONTEND_URL}/accept-invitation?token=${token}`;

  try {
    await sendEmail({
      to: email,
      subject: "You're invited to join DevOpsHub",
      html: `
        <h2>You've been invited to DevOpsHub</h2>
        <p>You have been invited to join an organisation on DevOpsHub.</p>
        <p>Your assigned role: <strong>${input.role}</strong></p>
        <p>
          <a href="${invitationUrl}">Accept invitation</a>
        </p>
        <p>This invitation expires in 7 days.</p>
      `,
    });
  } catch {
    // Remove the invitation if the email could not be sent.
    await prisma.invitation.delete({
      where: { id: invitation.id },
    });

    throw new InvitationServiceError(
      "INVITATION_EMAIL_FAILED",
      "The invitation email could not be sent.",
    );
  }

  return invitation;
};

export const getOrganizationInvitations = async (organizationId: string) => {
  return prisma.invitation.findMany({
    where: {
      organizationId,
      acceptedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    select: {
      id: true,
      email: true,
      role: true,
      expiresAt: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const revokeInvitation = async (
  organizationId: string,
  invitationId: string,
) => {
  const invitation = await prisma.invitation.findFirst({
    where: {
      id: invitationId,
      organizationId,
      acceptedAt: null,
    },
    select: {
      id: true,
    },
  });

  if (!invitation) {
    throw new InvitationServiceError(
      "INVITATION_NOT_FOUND",
      "Invitation not found or already accepted.",
    );
  }

  await prisma.invitation.delete({
    where: {
      id: invitation.id,
    },
  });

  return { id: invitation.id };
};

export const acceptInvitation = async (
  userId: string,
  userEmail: string,
  input: AcceptInvitationInput,
) => {
  const tokenHash = hashToken(input.token);
  const normalizedEmail = userEmail.toLowerCase();

  return prisma.$transaction(async (tx) => {
    const invitation = await tx.invitation.findUnique({
      where: { tokenHash },
    });

    if (!invitation) {
      throw new InvitationServiceError(
        "INVALID_INVITATION",
        "This invitation is invalid.",
      );
    }

    if (invitation.acceptedAt) {
      throw new InvitationServiceError(
        "INVITATION_ALREADY_ACCEPTED",
        "This invitation has already been accepted.",
      );
    }

    if (invitation.expiresAt <= new Date()) {
      throw new InvitationServiceError(
        "INVITATION_EXPIRED",
        "This invitation has expired.",
      );
    }

    if (invitation.email.toLocaleLowerCase() !== normalizedEmail) {
      throw new InvitationServiceError(
        "EMAIL_MISMATCH",
        "Your account email does not match the invitation.",
      );
    }

    const existingMembership = await tx.membership.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId: invitation.organizationId,
        },
      },
    });

    if (existingMembership) {
      throw new InvitationServiceError(
        "ALREADY_A_MEMBER",
        "You are already a member of this organisation.",
      );
    }

    await tx.membership.create({
      data: {
        userId,
        organizationId: invitation.organizationId,
        role: invitation.role,
      },
    });

    await tx.invitation.update({
      where: { id: invitation.id },
      data: { acceptedAt: new Date() },
    });

    return {
      organizationId: invitation.organizationId,
      role: invitation.role,
    };
  });
};
