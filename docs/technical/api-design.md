# DevOpsHub – API Design

**Document:** API Design  
**Version:** 1.0  
**Status:** Proposed  
**Project:** DevOpsHub

## 1. Purpose

This document defines the REST API structure for DevOpsHub.

It establishes how the Next.js frontend communicates with the Express backend, including:

- API endpoint naming conventions.
- HTTP methods and status codes.
- Request and response formats.
- Authentication and authorization.
- Organisation-level access control.
- Error handling.
- Pagination and filtering.

The API will follow REST principles and use JSON for request and response data.

## 2. API Architecture

The frontend communicates with the Express backend through HTTP requests.

```text
Next.js Frontend
       |
       | HTTP / HTTPS
       | JSON
       v
Express 5 Backend
       |
       ├── Authentication Middleware
       |
       ├── Organisation Access Middleware
       |
       ├── Validation Middleware (Zod)
       |
       ├── Feature Controllers
       |
       ├── Feature Services
       |
       v
Prisma ORM
       |
       v
PostgreSQL
```

Background workers process monitoring and notification jobs independently of normal API requests.

## 3. Base URL and Versioning

Development base URL:

```text
http://localhost:4000/api/v1
```

Production example:

```text
https://api.devopshub.com/api/v1
```

All application endpoints will use the `/api/v1` prefix.

Versioning allows future API changes without unexpectedly breaking existing clients.

## 4. API Conventions

### HTTP Methods

| Method | Purpose                                | Example                    |
| ------ | -------------------------------------- | -------------------------- |
| GET    | Retrieve data                          | Get websites               |
| POST   | Create a resource or perform an action | Create website             |
| PATCH  | Partially update a resource            | Update website name        |
| PUT    | Replace a resource                     | Replace full configuration |
| DELETE | Delete or remove a resource            | Remove website             |

Use `PATCH` for normal partial updates. Use `DELETE` when a resource should be removed or archived according to its business rules.

### Naming conventions

- Use lowercase, plural resource names.
- Separate URL words using hyphens where needed.
- Use nouns for resource endpoints.
- Use query parameters for filtering, sorting and pagination.

Examples:

```http
GET /api/v1/websites
GET /api/v1/incidents
GET /api/v1/notifications
```

### JSON format

Request and response bodies will use JSON.

Example:

```json
{
  "name": "Example Client",
  "description": "Client website management"
}
```

Dates and timestamps will use ISO 8601 format in UTC.

Example:

```text
2026-12-03T08:30:00.000Z
```

## 5. Authentication APIs

Authentication will use secure, HTTP-only cookie-based sessions.

The browser will automatically send the session cookie with requests to the configured API origin. The frontend JavaScript will not access the session cookie directly.

| Method | Endpoint         | Description                                        | Authentication |
| ------ | ---------------- | -------------------------------------------------- | -------------- |
| POST   | `/auth/register` | Register a new user and initial organisation       | Public         |
| POST   | `/auth/login`    | Authenticate user                                  | Public         |
| POST   | `/auth/logout`   | End current session                                | Required       |
| GET    | `/auth/me`       | Get authenticated user and current session context | Required       |

### 5.1 Register

**POST** `/auth/register`

Request:

```json
{
  "name": "Sachintha Rashmika",
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

Expected behaviour:

1. Validate registration data.
2. Check whether the email already exists.
3. Hash the password using Argon2id.
4. Create the user.
5. Create the initial organisation using the registered user's name (currently `${name}'s Agency`).
6. Create an OWNER membership for that user.
7. Create an authenticated session and set the session cookie.

Response: `201 Created`

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-uuid",
      "name": "Sachintha Rashmika",
      "email": "user@example.com"
    },
    "organization": {
      "id": "organization-uuid",
      "name": "Sachintha Rashmika's Agency"
    },
    "membership": {
      "id": "membership-uuid",
      "role": "OWNER"
    }
  }
}
```

The actual session cookie will be set using a `Set-Cookie` response header. It will not be included in the JSON response.

### 5.2 Login

**POST** `/auth/login`

Request:

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

Response: `200 OK`

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user-uuid",
      "name": "Sachintha Rashmika",
      "email": "user@example.com"
    }
  }
}
```

### 5.3 Current User

**GET** `/auth/me`

Returns the authenticated user's profile.

This endpoint is used when the frontend needs to restore the user's authenticated application state. Organisation memberships are retrieved separately through `GET /organizations`.

### 5.4 Logout

**POST** `/auth/logout`

Invalidates the current session and clears the session cookie.

Response: `200 OK`

```json
{
  "data": {
    "message": "Logged out successfully"
  }
}
```

## 6. Organisation APIs

An organisation represents an agency workspace.

A user can belong to multiple organisations through the Memberships table.

The active organisation will be selected by the frontend after retrieving the user's organisations. For organisation-scoped resource endpoints, the frontend sends the active organisation through the `X-Organization-Id` request header.

The organisation management endpoints that include `:organizationId` in the URL use that route parameter as the requested organisation context. Both approaches must validate the authenticated user's membership before accessing organisation data.

`GET /organizations/current` uses the `X-Organization-Id` header to retrieve the selected organisation.

| Method | Endpoint                                         | Description                                               |
| ------ | ------------------------------------------------ | --------------------------------------------------------- |
| GET    | `/organizations`                                 | List organisations accessible to the user                 |
| GET    | `/organizations/current`                         | Get the organisation selected through `X-Organization-Id` |
| GET    | `/organizations/:organizationId`                 | Get organisation details                                  |
| PATCH  | `/organizations/:organizationId`                 | Update organisation details                               |
| GET    | `/organizations/:organizationId/members`         | List organisation members                                 |
| PATCH  | `/organizations/:organizationId/members/:userId` | Update a member's role                                    |
| DELETE | `/organizations/:organizationId/members/:userId` | Remove a member                                           |

### Organisation context

Example request:

```http
GET /api/v1/clients
X-Organization-Id: organization-uuid
```

The backend must verify that the authenticated user belongs to the requested organisation.

The header is only a requested organisation context, not proof of access.

The backend must never trust an organisation ID without checking membership.

### Organisation endpoint behaviour

`GET /organizations` returns only organisations associated with the authenticated user through their memberships. Each item includes the organisation ID, name and the user's role.

Example response:

```json
{
  "success": true,
  "data": {
    "organizations": [
      {
        "id": "organization-uuid",
        "name": "Example Agency",
        "role": "OWNER"
      }
    ]
  }
}
```

The member-management endpoints enforce role permissions on the backend. The organisation must always retain at least one OWNER. A user cannot remove their own membership through the member-removal endpoint.

### Invitations

| Method | Endpoint                                                   | Description       |
| ------ | ---------------------------------------------------------- | ----------------- |
| POST   | `/organizations/:organizationId/invitations`               | Invite a user     |
| GET    | `/organizations/:organizationId/invitations`               | List invitations  |
| DELETE | `/organizations/:organizationId/invitations/:invitationId` | Cancel invitation |
| POST   | `/invitations/accept`                                      | Accept invitation |

Invitation acceptance will use a secure, single-use invitation token.

## 7. Client APIs

Clients represent the agency's customers.

| Method | Endpoint             | Description        |
| ------ | -------------------- | ------------------ |
| GET    | `/clients`           | List clients       |
| POST   | `/clients`           | Create client      |
| GET    | `/clients/:clientId` | Get client details |
| PATCH  | `/clients/:clientId` | Update client      |
| DELETE | `/clients/:clientId` | Archive client     |

### Create Client

**POST** `/clients`

Request:

```json
{
  "name": "ABC Company",
  "contactEmail": "contact@abc.com"
}
```

Response: `201 Created`

```json
{
  "data": {
    "id": "client-uuid",
    "name": "ABC Company",
    "email": "contact@abc.com",
    "description": "Business website client",
    "createdAt": "2026-12-03T08:30:00.000Z"
  }
}
```

Client records will be scoped to the active organisation.

## 8. Website APIs

Websites represent the domains managed by an agency.

| Method | Endpoint               | Description         |
| ------ | ---------------------- | ------------------- |
| GET    | `/websites`            | List websites       |
| POST   | `/websites`            | Register website    |
| GET    | `/websites/:websiteId` | Get website details |
| PATCH  | `/websites/:websiteId` | Update website      |
| DELETE | `/websites/:websiteId` | Archive website     |

### Create Website

**POST** `/websites`

Request:

```json
{
  "clientId": "client-uuid",
  "name": "ABC Main Website",
  "primaryUrl": "https://www.abc.com"
}
```

Response: `201 Created`

```json
{
  "data": {
    "id": "website-uuid",
    "clientId": "client-uuid",
    "name": "ABC Main Website",
    "url": "https://www.abc.com",
    "description": "Main company website",
    "createdAt": "2026-12-03T08:30:00.000Z"
  }
}
```

The backend must validate the URL and apply SSRF protections before any monitoring request is made.

## 9. Environment APIs

A website can have multiple environments, such as production and staging.

| Method | Endpoint                            | Description             |
| ------ | ----------------------------------- | ----------------------- |
| GET    | `/websites/:websiteId/environments` | List environments       |
| POST   | `/websites/:websiteId/environments` | Create environment      |
| GET    | `/environments/:environmentId`      | Get environment details |
| PATCH  | `/environments/:environmentId`      | Update environment      |
| DELETE | `/environments/:environmentId`      | Remove environment      |

### Create Environment

**POST** `/websites/:websiteId/environments`

Request:

```json
{
  "name": "Production",
  "type": "PRODUCTION",
  "url": "https://www.abc.com"
}
```

The environment type will use an enum:

```text
PRODUCTION
STAGING
```

Each environment belongs to a website.

## 10. Monitoring APIs

Monitoring endpoints manage the checks performed against website environments.

| Method | Endpoint                               | Description                             |
| ------ | -------------------------------------- | --------------------------------------- |
| GET    | `/environments/:environmentId/monitor` | Get monitoring configuration and status |
| POST   | `/environments/:environmentId/monitor` | Enable monitoring                       |
| PATCH  | `/monitors/:monitorId`                 | Update monitoring configuration         |
| POST   | `/monitors/:monitorId/pause`           | Pause monitoring                        |
| POST   | `/monitors/:monitorId/resume`          | Resume monitoring                       |
| GET    | `/monitors/:monitorId/checks`          | Retrieve monitoring history             |

### Enable Monitoring

**POST** `/environments/:environmentId/monitor`

Request:

```json
{
  "intervalSeconds": 300,
  "timeoutSeconds": 10
}
```

The MVP defaults are:

- HTTP GET request.
- 5-minute monitoring interval.
- 10-second timeout.
- HTTP 200–399 considered successful.
- 3 consecutive failures create an incident.
- 2 consecutive successes resolve an incident.

These are server-enforced defaults. The API should not expose advanced monitoring options unless they are intentionally supported by the MVP.

### Monitoring History

**GET** `/monitors/:monitorId/checks`

Example query:

```http
GET /api/v1/monitors/monitor-uuid/checks?limit=20&cursor=check-uuid
```

Response:

```json
{
  "data": [
    {
      "id": "check-uuid",
      "status": "UP",
      "statusCode": 200,
      "responseTimeMs": 245,
      "checkedAt": "2026-12-03T08:30:00.000Z"
    }
  ],
  "meta": {
    "nextCursor": null,
    "hasMore": false
  }
}
```

## 11. Incident APIs

Incidents represent detected website availability problems.

| Method | Endpoint                             | Description          |
| ------ | ------------------------------------ | -------------------- |
| GET    | `/incidents`                         | List incidents       |
| GET    | `/incidents/:incidentId`             | Get incident details |
| POST   | `/incidents/:incidentId/acknowledge` | Acknowledge incident |
| POST   | `/incidents/:incidentId/resolve`     | Resolve incident     |
| GET    | `/incidents/:incidentId/notes`       | List incident notes  |
| POST   | `/incidents/:incidentId/notes`       | Add internal note    |

Incidents will normally be created and resolved automatically by the monitoring worker.

The API will support acknowledgement and internal notes.

Manual resolution should be restricted to authorised users and must be recorded in incident history.

### Incident Statuses

```text
OPEN
ACKNOWLEDGED
RESOLVED
```

### Incident response example

```json
{
  "data": {
    "id": "incident-uuid",
    "websiteId": "website-uuid",
    "environmentId": "environment-uuid",
    "status": "OPEN",
    "startedAt": "2026-12-03T08:30:00.000Z",
    "resolvedAt": null
  }
}
```

## 12. GitHub Integration and Deployment APIs

GitHub integration will allow agencies to track deployment activity.

The application will use a GitHub App and receive deployment-related webhook events.

| Method | Endpoint                                             | Description                           |
| ------ | ---------------------------------------------------- | ------------------------------------- |
| GET    | `/integrations/github/installations`                 | List GitHub installations             |
| POST   | `/integrations/github/installations`                 | Start GitHub App installation flow    |
| DELETE | `/integrations/github/installations/:installationId` | Remove installation                   |
| GET    | `/integrations/github/repositories`                  | List accessible repositories          |
| POST   | `/environments/:environmentId/repository`            | Associate repository with environment |
| DELETE | `/environments/:environmentId/repository`            | Remove repository association         |
| GET    | `/deployments`                                       | List deployment events                |
| GET    | `/deployments/:deploymentId`                         | Get deployment details                |
| POST   | `/webhooks/github`                                   | Receive GitHub webhook events         |

### Repository association

**POST** `/environments/:environmentId/repository`

Request:

```json
{
  "repositoryId": "github-repository-id",
  "repositoryName": "example-website",
  "owner": "example-agency"
}
```

The backend must validate that the selected repository belongs to an installation accessible to the organisation.

### Deployment event example

```json
{
  "data": {
    "id": "deployment-uuid",
    "environmentId": "environment-uuid",
    "repositoryName": "example-website",
    "branch": "main",
    "commitSha": "a1b2c3d4",
    "commitMessage": "Update homepage",
    "status": "SUCCESS",
    "deployedAt": "2026-12-03T08:30:00.000Z"
  }
}
```

Deployment statuses must reflect the actual deployment information received from the integration.

A Git push or commit alone must not be presented as a successful deployment.

### Webhook security

The GitHub webhook endpoint is an external integration endpoint and does not use the normal browser session authentication.

It must:

- Verify the GitHub webhook signature.
- Validate the event type.
- Handle duplicate webhook deliveries safely.
- Store processed webhook event identifiers.
- Process events asynchronously where appropriate.

## 13. Notification APIs

Notifications inform users about incidents and recovery events.

| Method | Endpoint                              | Description                    |
| ------ | ------------------------------------- | ------------------------------ |
| GET    | `/notifications`                      | List notifications             |
| GET    | `/notifications/unread-count`         | Get unread notification count  |
| PATCH  | `/notifications/:notificationId/read` | Mark notification as read      |
| POST   | `/notifications/read-all`             | Mark all notifications as read |

### Notification response

```json
{
  "data": [
    {
      "id": "notification-uuid",
      "type": "INCIDENT_CREATED",
      "title": "Website is unavailable",
      "message": "ABC Main Website is currently unavailable.",
      "isRead": false,
      "createdAt": "2026-12-03T08:30:00.000Z"
    }
  ]
}
```

Notifications must be visible only to their intended recipients.

## 14. Dashboard API

The dashboard will use a summary endpoint to retrieve the information required for its overview.

| Method | Endpoint             | Description                                       |
| ------ | -------------------- | ------------------------------------------------- |
| GET    | `/dashboard/summary` | Retrieve dashboard statistics and recent activity |

Example:

**GET** `/dashboard/summary`

Response:

```json
{
  "data": {
    "totalWebsites": 12,
    "websitesOnline": 10,
    "websitesOffline": 2,
    "activeIncidents": 2,
    "averageUptimePercentage": 99.85,
    "recentIncidents": [],
    "recentDeployments": []
  }
}
```

Statistics will be calculated using the active organisation's data.

Uptime percentages will use eligible monitoring checks from the relevant reporting period. If no eligible checks exist, the value should be unavailable rather than assumed to be 100%.

## 15. Pagination, Filtering and Sorting

List endpoints should support pagination where the result set can grow.

The initial API will use cursor-based pagination for monitoring history and other potentially large activity lists.

Example:

```http
GET /api/v1/incidents?limit=20&cursor=incident-uuid&status=OPEN
```

Example response:

```json
{
  "data": [],
  "meta": {
    "nextCursor": null,
    "hasMore": false
  }
}
```

Common filters:

| Parameter       | Purpose                         |
| --------------- | ------------------------------- |
| `limit`         | Maximum records returned        |
| `cursor`        | Continue from a previous result |
| `status`        | Filter by resource status       |
| `clientId`      | Filter by client                |
| `websiteId`     | Filter by website               |
| `environmentId` | Filter by environment           |
| `from`          | Start date                      |
| `to`            | End date                        |

Only supported filters should be implemented for each endpoint.

## 16. Standard Response Structure

Successful responses use a consistent structure. The currently implemented controllers include a boolean `success` property.

### Success

```json
{
  "success": true,
  "data": {
    "id": "resource-uuid",
    "name": "Example"
  }
}
```

For list endpoints:

```json
{
  "data": [],
  "meta": {
    "nextCursor": null,
    "hasMore": false
  }
}
```

### Error

The currently implemented controllers return `success: false` and a message. Validation endpoints may also include field-level errors.

```json
{
  "success": false,
  "message": "The supplied data is invalid.",
  "errors": {
    "email": ["A valid email address is required."]
  }
}
```

A shared error envelope and error-code convention can be standardised as part of the API-wide error-handling implementation.

Sensitive internal information, stack traces and database errors must never be returned to clients.

## 17. HTTP Status Codes

| Status | Meaning               | Example                                    |
| ------ | --------------------- | ------------------------------------------ |
| 200    | OK                    | Successful retrieval or update             |
| 201    | Created               | Resource created                           |
| 204    | No Content            | Successful deletion with no response body  |
| 400    | Bad Request           | Invalid request structure                  |
| 401    | Unauthorized          | Missing or invalid session                 |
| 403    | Forbidden             | User lacks permission                      |
| 404    | Not Found             | Resource does not exist or is inaccessible |
| 409    | Conflict              | Duplicate email or conflicting resource    |
| 422    | Unprocessable Entity  | Valid JSON but invalid business data       |
| 429    | Too Many Requests     | Rate limit exceeded                        |
| 500    | Internal Server Error | Unexpected server error                    |

The API should avoid revealing whether a resource exists in another organisation. Inaccessible tenant-owned resources may return `404` to avoid leaking their existence.

## 18. Authentication and Security Rules

The following security rules apply to all relevant API endpoints:

1. Protect private endpoints with authentication middleware.
2. Validate request bodies and query parameters using Zod.
3. Verify organisation membership for organisation-scoped requests.
4. Enforce role-based permissions for sensitive actions.
5. Scope database queries to the authenticated organisation.
6. Never trust an organisation ID supplied by the client without checking membership.
7. Use secure, HTTP-only, SameSite cookies and HTTPS in production.
8. Apply CSRF protection to cookie-authenticated state-changing requests.
9. Configure CORS for approved frontend origins.
10. Rate-limit sensitive endpoints such as login and registration.
11. Validate website URLs and prevent server-side request forgery (SSRF).
12. Verify GitHub webhook signatures.
13. Never expose passwords, session secrets or GitHub private keys through API responses.

## 19. Organisation Roles and Permissions

The initial organisation roles are:

| Role   | Permissions                                                       |
| ------ | ----------------------------------------------------------------- |
| OWNER  | Full organisation access and ownership management                 |
| ADMIN  | Manage clients, websites, integrations and team members           |
| MEMBER | Access operational data and perform permitted operational actions |

The backend must enforce permissions. Hiding buttons in the frontend is not sufficient security.

The backend enforces role permissions for organisation management actions. The implemented member-management rules are:

- OWNER can manage member roles, subject to the last-owner safeguard.
- ADMIN can promote MEMBER to ADMIN and demote ADMIN to MEMBER, but cannot assign or remove OWNER privileges or modify another ADMIN's role.
- OWNER can remove other members, but cannot remove the last OWNER.
- ADMIN can remove MEMBER accounts only.
- A member cannot remove their own membership through the member-removal endpoint.

Permissions for other modules must be defined as those modules are implemented.

## 20. API Development Priorities

The API will be implemented incrementally.

| Priority | Module             | Main functionality                             |
| -------- | ------------------ | ---------------------------------------------- |
| 1        | Authentication     | Register, login, logout, current user          |
| 2        | Organisations      | Organisation details, context and memberships  |
| 3        | Clients            | Client management                              |
| 4        | Websites           | Website management                             |
| 5        | Environments       | Production and staging management              |
| 6        | Monitoring         | Monitoring configuration and history           |
| 7        | Incidents          | Incident lifecycle and notes                   |
| 8        | Dashboard          | Summary statistics                             |
| 9        | Notifications      | In-app notifications and email events          |
| 10       | GitHub integration | Repository connections and deployment tracking |

The GitHub integration can be implemented after the core website and monitoring workflows are working.

## 21. Summary

DevOpsHub will expose a versioned REST API using Express 5.

The API will provide functionality for authentication, organisations, clients, websites, environments, monitoring, incidents, GitHub deployment tracking, notifications and dashboard statistics.

All organisation-owned data will be protected through membership validation and tenant-scoped database queries.

This API design provides the contract required to begin implementing the backend and connecting the Next.js frontend.

## 22. Version 1.1 implementation notes

This version records the API contract against the current backend implementation and Prisma schema.

Implemented organisation endpoints:

- `GET /organizations`
- `GET /organizations/current`
- `GET /organizations/:organizationId`
- `PATCH /organizations/:organizationId`
- `GET /organizations/:organizationId/members`
- `PATCH /organizations/:organizationId/members/:userId`
- `DELETE /organizations/:organizationId/members/:userId`

The following implementation details should remain consistent as additional modules are developed:

- The current user model uses a single `name` field rather than separate `firstName` and `lastName` fields.
- Client records currently use `contactEmail`; the Prisma Client model does not currently define a `description` field.
- Website records currently use `primaryUrl`; the Prisma Website model does not currently define a `description` field.
- Environment types in the MVP are `PRODUCTION` and `STAGING`.
- Organisation-scoped database queries must validate both organisation membership and the ownership relationship between related records.
- Last-owner protection must remain safe under concurrent requests before production release.
