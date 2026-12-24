import { prisma } from "../../database/prisma.js";
import { CreateClientInput, UpdateClientInput } from "./clients.validation.js";

export class ClientServiceError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "ClientServiceError";
  }
}

export const getOrganizationClients = async (
  organizationId: string,
  includeArchived: boolean,
) => {
  return prisma.client.findMany({
    where: {
      organizationId: organizationId,
      ...(includeArchived ? {} : { isArchived: false }),
    },
    select: {
      id: true,
      name: true,
      contactEmail: true,
      isArchived: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          websites: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};

export const createOrganizationClient = async (
  organizationId: string,
  input: CreateClientInput,
) => {
  return prisma.client.create({
    data: {
      organizationId,
      name: input.name,
      contactEmail: input.contactEmail ?? null,
    },
    select: {
      id: true,
      name: true,
      contactEmail: true,
      isArchived: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const getClientById = async (
  organizationId: string,
  cliendId: string,
) => {
  const client = await prisma.client.findFirst({
    where: {
      id: cliendId,
      organizationId,
      isArchived: false,
    },
    select: {
      id: true,
      name: true,
      contactEmail: true,
      isArchived: true,
      createdAt: true,
      updatedAt: true,
      websites: {
        where: {
          isArchived: false,
        },
        select: {
          id: true,
          name: true,
          primaryUrl: true,
          createdAt: true,
        },
      },
    },
  });

  if (!client) {
    throw new ClientServiceError("CLIENT_NOT_FOUND", "Client not found.");
  }

  return client;
};

export const updateClientById = async (
  organizationId: string,
  clientId: string,
  input: UpdateClientInput,
) => {
  const result = await prisma.client.updateMany({
    where: {
      id: clientId,
      organizationId,
      isArchived: false,
    },
    data: {
      ...input,
    },
  });

  if (result.count === 0) {
    throw new ClientServiceError("CLIENT_NOT_FOUND", "Client not found.");
  }

  return prisma.client.findFirstOrThrow({
    where: {
      id: clientId,
      organizationId,
    },
    select: {
      id: true,
      name: true,
      contactEmail: true,
      isArchived: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const archiveClient = async (
  organizationId: string,
  clientId: string,
) => {
  const result = await prisma.client.updateMany({
    where: {
      id: clientId,
      organizationId,
    },
    data: {
      isArchived: true,
    },
  });

  if (result.count === 0) {
    throw new ClientServiceError("CLIENT_NOT_FOUND", "Client not found.");
  }

  return { id: clientId, isArchived: true };
};
