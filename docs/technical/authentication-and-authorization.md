# DevOpsHub – Authentication and Authorization

**Document:** Authentication and Authorization  
**Version:** 1.0  
**Status:** Proposed  
**Project:** DevOpsHub

## 1. Purpose

This document defines how users authenticate with DevOpsHub and how access to application resources is controlled.

The authentication system must:

- Allow users to register and log in securely.
- Maintain authenticated sessions.
- Support users belonging to multiple organisations.
- Enforce organisation-level access restrictions.
- Apply role-based permissions.
- Protect sensitive operations and user data.

## 2. Authentication Strategy

DevOpsHub will use **server-side session-based authentication with secure cookies**.

JWT authentication will not be used for the initial browser-based MVP.

### Selected technologies

| Area              | Technology           |
| ----------------- | -------------------- |
| Password hashing  | Argon2id             |
| Authentication    | Server-side sessions |
| Session storage   | PostgreSQL           |
| Session transport | HTTP-only cookies    |
| Backend           | Express 5            |
| Validation        | Zod                  |

### Why server-side sessions?

- Sessions can be revoked immediately.
- Logout is straightforward.
- Session management is handled by the backend.
- Sensitive authentication tokens are not accessible to frontend JavaScript.
- It avoids unnecessary JWT refresh-token complexity.

## 3. Registration

New users can register using their name, email and password.

### Registration workflow

1. User submits registration details.
2. Backend validates the request.
3. Backend checks whether the email is already registered.
4. Password is hashed using Argon2id.
5. A new user account is created.
6. An organisation is created.
7. An OWNER membership is created for the user.
8. An authenticated session is created.
9. A secure session cookie is returned.

### Registration fields

| Field             | Requirement      |
| ----------------- | ---------------- |
| First name        | Required         |
| Last name         | Required         |
| Email             | Required, unique |
| Password          | Required         |
| Organisation name | Required         |

### Initial organisation

The first user who registers becomes the OWNER of the newly created organisation.

This provides an initial agency workspace without requiring a separate organisation setup process.

## 4. Login

Users authenticate using their registered email and password.

### Login workflow

1. User submits email and password.
2. Backend retrieves the user account.
3. Backend verifies the password using Argon2id.
4. Backend creates a new server-side session.
5. Session cookie is returned.
6. Frontend retrieves the authenticated user's information.

Invalid email and password combinations should return a generic authentication error rather than revealing whether an email address exists.

## 5. Session Management

Sessions will be stored server-side in PostgreSQL.

### Session lifecycle

```text
User Login
    |
    v
Verify Credentials
    |
    v
Create Session
    |
    v
Store Session in PostgreSQL
    |
    v
Set Secure HTTP-only Cookie
    |
    v
User Makes API Request
    |
    v
Validate Session
    |
    v
Authenticated Request
    |
    v
Logout / Expiration / Revocation
    |
    v
Invalidate Session
```

### Session data

A session should contain:

- Session ID (stored as a secure, unpredictable identifier).
- User ID.
- Creation timestamp.
- Last activity timestamp.
- Expiration timestamp.

The browser cookie should contain only the opaque session identifier, not the user profile or sensitive application data.

### Initial session policies

| Setting             | Policy                                                      |
| ------------------- | ----------------------------------------------------------- |
| Idle expiration     | 7 days                                                      |
| Absolute expiration | 30 days                                                     |
| Session renewal     | Rotate session identifier after login and privilege changes |
| Logout              | Revoke current session                                      |
| Password change     | Revoke other active sessions                                |

These are initial policy values and can be adjusted after security testing.

## 6. Cookie Security

The authentication cookie will use the following configuration in production:

```text
HttpOnly: true
Secure: true
SameSite: Lax
Path: /
```

The cookie will have an appropriate expiration and will not be accessible through JavaScript.

### Cookie responsibilities

- `HttpOnly` prevents frontend JavaScript from reading the session cookie.
- `Secure` ensures the cookie is transmitted over HTTPS.
- `SameSite` provides an additional layer of cross-site request protection.

CSRF protection must also be implemented for state-changing authenticated requests.

The frontend and backend deployment should use compatible cookie and domain configurations. CORS must allow only approved frontend origins and credentials.

## 7. Logout

When a user logs out:

1. Frontend sends a logout request.
2. Backend identifies the current session.
3. Backend invalidates the session in PostgreSQL.
4. Backend clears the session cookie.
5. User is redirected to the login page.

A revoked session must not be accepted for subsequent requests.

## 8. Multi-Organisation Support

A user can belong to multiple organisations.

The relationship between users and organisations is managed through the `memberships` table.

### Example

| User      | Organisation | Role   |
| --------- | ------------ | ------ |
| Sachintha | Agency A     | OWNER  |
| Sachintha | Agency B     | ADMIN  |
| John      | Agency A     | MEMBER |
| David     | Agency B     | MEMBER |

A single user account can access multiple agency workspaces without creating duplicate accounts.

### Organisation switching workflow

1. User logs in.
2. Backend retrieves their organisation memberships.
3. Frontend displays available organisations.
4. User selects an organisation.
5. Frontend sends the selected organisation ID in the `X-Organization-Id` header.
6. Backend verifies the user's membership.
7. Backend processes the request within that organisation's context.

The selected organisation is application context, not an authentication credential.

The backend must verify membership on every organisation-scoped request.

## 9. Authorization Strategy

DevOpsHub will use Role-Based Access Control (RBAC).

Each organisation membership has a role.

Initial roles:

- OWNER
- ADMIN
- MEMBER

### Role permissions

| Functionality                | OWNER | ADMIN | MEMBER |
| ---------------------------- | ----- | ----- | ------ |
| View dashboard               | Yes   | Yes   | Yes    |
| View clients                 | Yes   | Yes   | Yes    |
| Create clients               | Yes   | Yes   | Yes    |
| Update clients               | Yes   | Yes   | Yes    |
| Archive clients              | Yes   | Yes   | No     |
| View websites                | Yes   | Yes   | Yes    |
| Create websites              | Yes   | Yes   | Yes    |
| Update websites              | Yes   | Yes   | Yes    |
| Archive websites             | Yes   | Yes   | No     |
| Manage monitoring            | Yes   | Yes   | Yes    |
| View incidents               | Yes   | Yes   | Yes    |
| Acknowledge incidents        | Yes   | Yes   | Yes    |
| Add incident notes           | Yes   | Yes   | Yes    |
| Manage GitHub integrations   | Yes   | Yes   | No     |
| View deployments             | Yes   | Yes   | Yes    |
| Manage members               | Yes   | Yes   | No     |
| Manage organisation settings | Yes   | Yes   | No     |
| Change OWNER role            | Yes   | No    | No     |
| Delete organisation          | Yes   | No    | No     |

The OWNER role is reserved for ownership-level operations. ADMIN users can manage the agency workspace but cannot transfer or delete ownership.

The permission matrix can be refined as the application develops.

## 10. Backend Authorization Middleware

The Express backend will use middleware to authenticate requests and enforce permissions.

### Authentication middleware

Responsibilities:

1. Read the session cookie.
2. Retrieve the session from PostgreSQL.
3. Validate session expiry and revocation status.
4. Retrieve the associated user.
5. Attach the authenticated user context to the request.

Example:

```text
Request
   |
   v
Session Authentication
   |
   v
Valid Session?
   |
   ├── No → 401 Unauthorized
   |
   └── Yes
         |
         v
   Continue Request
```

### Organisation middleware

Responsibilities:

1. Read the requested organisation ID.
2. Retrieve the user's membership.
3. Verify that the membership is active.
4. Attach the organisation and membership context to the request.
5. Reject unauthorised organisation access.

### Role authorization middleware

Responsibilities:

1. Retrieve the user's organisation role.
2. Check whether the role allows the requested operation.
3. Allow or reject the request.

Example:

```text
Authenticated Request
        |
        v
Organisation Membership Check
        |
        v
Role Permission Check
        |
        ├── Allowed → Continue
        |
        └── Denied → 403 Forbidden
```

## 11. Multi-Tenant Data Isolation

All organisation-owned data must be isolated.

Examples include:

- Clients.
- Websites.
- Environments.
- Monitors.
- Incidents.
- Integrations.
- Deployments.
- Notifications.

### Data access rules

1. Every organisation-owned record must be associated with an organisation, directly or through its parent resource.
2. Every database query must be scoped to the authenticated organisation.
3. The backend must validate parent-child relationships.
4. Users must not access resources belonging to another organisation.
5. Frontend organisation IDs must never be trusted without membership validation.

### Example

A user from Agency A requests:

```http
GET /api/v1/clients/client-from-agency-b
X-Organization-Id: agency-a-id
```

The backend must not return Agency B's client data.

It should return a `404 Not Found` response for inaccessible tenant-owned resources to avoid revealing their existence.

## 12. Password Security

Passwords will be hashed using Argon2id.

Security requirements:

- Never store plaintext passwords.
- Never log passwords.
- Never return password hashes in API responses.
- Apply password length and validation rules.
- Rate-limit login attempts.
- Use generic login failure messages.
- Require re-authentication for sensitive account operations where appropriate.

Password reset can be introduced using short-lived, single-use reset tokens delivered through email.

## 13. Security Requirements

The authentication system must implement:

1. Secure password hashing using Argon2id.
2. HTTP-only session cookies.
3. HTTPS in production.
4. CSRF protection.
5. CORS restrictions.
6. Login rate limiting.
7. Session expiration and revocation.
8. Organisation membership validation.
9. Role-based authorization.
10. Tenant-scoped database queries.
11. Input validation using Zod.
12. Protection against session fixation through session ID rotation.
13. Secure handling of password reset tokens.

## 14. Authentication API Endpoints

| Method | Endpoint                    | Description                              |
| ------ | --------------------------- | ---------------------------------------- |
| POST   | `/auth/register`            | Register user and initial organisation   |
| POST   | `/auth/login`               | Authenticate user                        |
| POST   | `/auth/logout`              | Revoke current session                   |
| GET    | `/auth/me`                  | Retrieve current user and memberships    |
| POST   | `/auth/forgot-password`     | Request password reset                   |
| POST   | `/auth/reset-password`      | Reset password                           |
| POST   | `/auth/switch-organization` | Validate and select organisation context |

The organisation switching endpoint may be used to validate the selected workspace and return its context. Subsequent organisation-scoped API requests will still include the organisation ID and independently verify membership.

## 15. Out of Scope for MVP

The following authentication features will not be included initially:

- Social login.
- Google or GitHub OAuth login.
- Multi-factor authentication.
- Enterprise SSO / SAML.
- Advanced device management.
- Complex permission customisation.
- JWT access and refresh token architecture.

These can be considered when customer requirements justify them.

## 16. Summary

DevOpsHub will use server-side session authentication with secure HTTP-only cookies.

Organisation access will be controlled through memberships and role-based permissions.

The backend will validate sessions, organisation memberships and permissions before accessing protected resources.

This approach provides a straightforward and secure foundation for a multi-tenant agency SaaS application without introducing unnecessary authentication complexity.
