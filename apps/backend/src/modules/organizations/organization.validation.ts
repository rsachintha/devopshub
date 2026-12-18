import { z } from "zod";
import { MemberRole } from "../../generated/prisma/enums.js";

export const updateOrganizationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Organization name must be at least 2 characters.")
    .max(150, "Organization name cannot exceed 150 characters."),
});

export const updateMemberRoleSchema = z.object({
  role: z.nativeEnum(MemberRole),
});

export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;
