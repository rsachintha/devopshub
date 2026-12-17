import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";

function generateToken(sessionToken: string): string {
  return createHmac("sha256", env.CSRF_SECRET)
    .update(sessionToken)
    .digest("hex");
}

export const createCsrfToken = (sessionToken: string): string => {
  return generateToken(sessionToken);
};

export const validateCsrfToken = (
  sessionToken: string,
  csrfToken: string,
): boolean => {
  if (!/^[a-f0-9]{64}$/i.test(csrfToken)) {
    return false;
  }

  const expectedToken = Buffer.from(generateToken(sessionToken), "hex");
  const providedToken = Buffer.from(csrfToken, "hex");

  return (
    expectedToken.length === providedToken.length &&
    timingSafeEqual(expectedToken, providedToken)
  );
};
