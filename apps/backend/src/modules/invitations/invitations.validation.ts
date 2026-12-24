import { z } from "zod";
import { MemberRole } from "../../generated/prisma/client.js";

export const createInvitationSchema = z.object({
  email: z.string().trim().email().max(255).toLowerCase(),
  role: z.nativeEnum(MemberRole),
});

export const acceptInvitationSchema = z.object({
  token: z.string().min(1),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;

export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;
