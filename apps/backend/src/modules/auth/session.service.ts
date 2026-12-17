import { createHash, randomBytes } from "node:crypto";
import { prisma } from "../../database/prisma.js";

const SESSION_ABSOLUTE_DURATION_DAYS = 30;
const SESSION_IDLE_DURATION_DAYS = 7;

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export const createSession = async (userId: string) => {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(token);

  const now = new Date();

  const expiresAt = new Date(
    now.getTime() + SESSION_ABSOLUTE_DURATION_DAYS * DAY_IN_MS,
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

  const now = new Date();

  // Check absolute expiration.
  if (!session.expiresAt || session.expiresAt <= now) {
    await prisma.session.deleteMany({
      where: {
        id: session.id,
      },
    });

    return null;
  }

  // Check idle expiration.
  const idleExpirationTime = new Date(
    session.lastSeenAt.getTime() + SESSION_IDLE_DURATION_DAYS * DAY_IN_MS,
  );

  if (idleExpirationTime <= now) {
    await prisma.session.deleteMany({
      where: {
        id: session.id,
      },
    });

    return null;
  }

  // Update last activity timestamp.
  const updatedSession = await prisma.session.updateMany({
    where: {
      id: session.id,
    },
    data: {
      lastSeenAt: now,
    },
  });

  if (updatedSession.count === 0) {
    return null;
  }

  return {
    session: {
      ...session,
      lastSeenAt: now,
    },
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
