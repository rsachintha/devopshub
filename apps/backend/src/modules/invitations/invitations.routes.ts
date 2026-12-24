import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { authorizeRoles } from "../organizations/organization.middleware.js";
import { MemberRole } from "../../generated/prisma/enums.js";
import { csrfProtection } from "../auth/csrf.middleware.js";
import {
  acceptOrganizationInvitationsController,
  createInvitationController,
  getOrganizationInvitationsController,
} from "./invitations.controller.js";

const router = Router();

router.post(
  "/organizations/:organizationId/invitations",
  authenticate,
  authorizeRoles(MemberRole.OWNER, MemberRole.ADMIN),
  csrfProtection,
  createInvitationController,
);
router.get(
  "/organizations/:organizationId/invitations",
  authenticate,
  authorizeRoles(MemberRole.OWNER, MemberRole.ADMIN),
  getOrganizationInvitationsController,
);
router.delete(
  "/organizations/:organizationId/invitations/:invitationId",
  authenticate,
  authorizeRoles(MemberRole.OWNER, MemberRole.ADMIN),
  csrfProtection,
  createInvitationController,
);
router.post(
  "/invitations/accept",
  authenticate,
  csrfProtection,
  acceptOrganizationInvitationsController,
);

export default router;
