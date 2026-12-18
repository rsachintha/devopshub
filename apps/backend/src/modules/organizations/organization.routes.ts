import { Router } from "express";
import {
  authorizeRoles,
  requireOrganization,
} from "./organization.middleware.js";
import {
  getOrganizationController,
  getOrganizationMembersController,
  getOrganizationsController,
  removeOrganizationMemberController,
  updateOrganizationController,
  updateOrganizationMemberRoleController,
} from "./organization.controller.js";
import { authenticate } from "../auth/auth.middleware.js";
import { MemberRole } from "../../generated/prisma/enums.js";
import { csrfProtection } from "../auth/csrf.middleware.js";

const router = Router();

router.get("/all", authenticate, getOrganizationsController);
router.get(
  "/current",
  authenticate,
  requireOrganization,
  getOrganizationController,
);
router.get(
  "/:organizationId",
  authenticate,
  requireOrganization,
  getOrganizationController,
);
router.patch(
  "/:organizationId",
  authenticate,
  requireOrganization,
  authorizeRoles(MemberRole.OWNER, MemberRole.ADMIN),
  csrfProtection,
  updateOrganizationController,
);
router.get(
  "/:organizationId/members",
  authenticate,
  requireOrganization,
  getOrganizationMembersController,
);
router.patch(
  "/:organizationId/members/:userId",
  authenticate,
  requireOrganization,
  authorizeRoles(MemberRole.OWNER, MemberRole.ADMIN),
  csrfProtection,
  updateOrganizationMemberRoleController,
);
router.delete(
  "/:organizationId/members/:userId",
  authenticate,
  requireOrganization,
  authorizeRoles(MemberRole.OWNER, MemberRole.ADMIN),
  csrfProtection,
  removeOrganizationMemberController,
);

export default router;
