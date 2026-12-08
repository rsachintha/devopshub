import argon2 from "argon2";
import { prisma } from "../../database/prisma.js";
import type {
  RegisterInput,
  LoginInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from "./auth.validation.js";
import { createSession } from "./session.service.js";
import { createHash, randomBytes } from "node:crypto";
import { env } from "node:process";
import { sendEmail } from "../../services/email/email.service.js";

const PASSWORD_RESET_DURATION_MINUTES = 15;

function hashRequestToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const registerUser = async (input: RegisterInput) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email: input.email,
    },
  });

  if (existingUser) {
    throw new Error("An account with this email already exists!");
  }

  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
  });

  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    });

    const organization = await tx.organization.create({
      data: {
        name: `${input.name}'s Agency`,
      },
    });

    const membership = await tx.membership.create({
      data: {
        userId: newUser.id,
        organizationId: organization.id,
        role: "OWNER",
      },
      select: {
        id: true,
        role: true,
        organizationId: true,
      },
    });

    return {
      user: newUser,
      organization: organization,
      membership: membership,
    };
  });

  const sessionToken = await createSession(user.user.id);

  return {
    ...user,
    sessionToken,
  };
};

export const loginUser = async (input: LoginInput) => {
  const user = await prisma.user.findUnique({
    where: {
      email: input.email,
    },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
    },
  });

  if (!user) {
    return null;
  }

  const isValidPassword = await argon2.verify(
    user.passwordHash,
    input.password,
  );

  if (!isValidPassword) {
    return null;
  }

  const sessionToken = await createSession(user.id);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    sessionToken,
  };
};

export const requestPasswordReset = async (input: ForgotPasswordInput) => {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (!user) {
    return null;
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashRequestToken(token);

  const expiresAt = new Date(
    Date.now() + PASSWORD_RESET_DURATION_MINUTES * 60 * 1000,
  );

  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: {
        userId: user.id,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    }),

    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}`;

  await sendEmail({
    to: input.email,
    subject: "Reset your DevOpsHub password",
    html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Reset your password</h2>

      <p>We received a request to reset your DevOpsHub account password.</p>

      <p>Click the button below to choose a new password:</p>

      <a
        href="${resetUrl}"
        style="
          display: inline-block;
          padding: 12px 24px;
          background-color: #2563eb;
          color: #ffffff;
          text-decoration: none;
          border-radius: 6px;
        "
      >
        Reset Password
      </a>

      <p>This link will expire in 15 minutes.</p>

      <p>If you did not request a password reset, you can safely ignore this email.</p>

      <p>Regards,<br />DevOpsHub Team</p>
    </div>
  `,
  });

  return { success: true };
};

export const resetPassword = async (input: ResetPasswordInput) => {
  const tokenHash = hashRequestToken(input.token);

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: {
      tokenHash,
    },
  });

  if (!resetToken || resetToken.usedAt || resetToken.expiresAt <= new Date()) {
    return false;
  }

  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
  });

  const now = new Date();

  const result = prisma.$transaction(async (tx) => {
    const tokenUpdate = await tx.passwordResetToken.updateMany({
      where: {
        id: resetToken.id,
        usedAt: null,
        expiresAt: { gt: now },
      },
      data: {
        usedAt: now,
      },
    });

    if (tokenUpdate.count === 0) {
      return false;
    }

    await tx.user.update({
      where: { id: resetToken.userId },
      data: { passwordHash },
    });

    await tx.session.deleteMany({
      where: { userId: resetToken.userId },
    });

    return true;
  });

  return result;
};
