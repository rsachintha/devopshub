import { z } from "zod";

export const createClientSchema = z.object({
  name: z.string().trim().min(2).max(150),
  contactEmail: z.string().trim().email().max(255).nullable().optional(),
});

export const updateClientSchema = z
  .object({
    name: z.string().trim().min(2).max(150).optional(),
    contactEmail: z.string().trim().email().max(255).nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
