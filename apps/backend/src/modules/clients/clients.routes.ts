import { Router } from "express";
import {
  archiveClientController,
  createOrganizationClientController,
  getClientByIdController,
  getOrganizationClientsController,
  updateClientController,
} from "./clients.controller.js";
import { authenticate } from "../auth/auth.middleware.js";
import {
  authorizeRoles,
  requireOrganization,
} from "../organizations/organization.middleware.js";
import { csrfProtection } from "../auth/csrf.middleware.js";
import { MemberRole } from "../../generated/prisma/enums.js";

const router = Router();

router.use(authenticate, requireOrganization);

router.get("/", getOrganizationClientsController);
router.post(
  "/",
  authorizeRoles(MemberRole.ADMIN, MemberRole.OWNER),
  csrfProtection,
  createOrganizationClientController,
);
router.get("/:clientId", getClientByIdController);
router.patch(
  "/:clientId",
  authorizeRoles(MemberRole.ADMIN, MemberRole.OWNER),
  csrfProtection,
  updateClientController,
);
router.delete(
  "/:clientId",
  authorizeRoles(MemberRole.ADMIN, MemberRole.OWNER),
  csrfProtection,
  archiveClientController,
);

export default router;
