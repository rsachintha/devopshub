import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../../database/prisma.js";

const SESSION_DURATION_DAYS = 30;

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const createSession = async (userId: string) => {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(token);

  const now = new Date();

  const expiresAt = new Date(
    now.getTime() + SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000,
  );

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
      lastSeenAt: now,
    },
  });

  return token;
};

export const validateSession = async (token: string) => {
  const tokenHash = hashSessionToken(token);

  const session = await prisma.session.findUnique({
    where: {
      tokenHash,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!session) {
    return null;
  }

  if (session.expiresAt && session.expiresAt <= new Date()) {
    await prisma.session.delete({
      where: {
        id: session.id,
      },
    });

    return null;
  }

  return {
    session,
    user: session.user,
  };
};

export const deleteSession = async (token: string) => {
  const tokenHash = hashSessionToken(token);

  await prisma.session.deleteMany({
    where: {
      tokenHash,
    },
  });
};
