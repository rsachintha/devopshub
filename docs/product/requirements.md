# DevOpsHub - Functional and Non-Functional Requirements

**Document status:** Initial draft  
**Version:** 1.0  
**Last updated:** 1 December 2026

## 1. Purpose

This document defines the functional and non-functional requirements for the DevOpsHub MVP.

Functional requirements describe what the system must do.

Non-functional requirements describe how the system should behave in areas such as security, reliability, performance and maintainability.

Each requirement has a unique identifier to support traceability between product documentation, development tasks, API implementation and testing.

## 2. Requirement Priorities

| Priority | Description |
|---|---|
| Must | Required for the MVP |
| Should | Important but can be postponed if necessary |
| Could | Optional enhancement |

## 3. Functional Requirements

### 3.1 Authentication — FR-AUTH

| ID | Requirement | Priority |
|---|---|---|
| FR-AUTH-001 | Users shall be able to register with a name, email and password. | Must |
| FR-AUTH-002 | The system shall reject registration when the email address is already registered. | Must |
| FR-AUTH-003 | Registered users shall be able to log in with valid credentials. | Must |
| FR-AUTH-004 | Authenticated users shall be able to log out and invalidate their active session or refresh-token session. | Must |

### 3.2 Organisation Management — FR-ORG

| ID | Requirement | Priority |
|---|---|---|
| FR-ORG-001 | Authenticated users shall be able to create an organisation. | Must |
| FR-ORG-002 | The creator of an organisation shall automatically become its Owner/Admin. | Must |
| FR-ORG-003 | An Owner/Admin shall be able to invite users by email. | Must |
| FR-ORG-004 | Invitees shall be able to accept valid, unexpired invitations intended for their email address. | Must |
| FR-ORG-005 | The system shall prevent duplicate active memberships for the same user and organisation. | Must |
| FR-ORG-006 | The system shall enforce Owner/Admin and Member permissions. | Must |
| FR-ORG-007 | Organisation-owned records shall only be accessible to users with active membership in that organisation. | Must |
| FR-ORG-008 | The system shall derive organisation access from authenticated context and membership checks, not trust a client-supplied organisation ID by itself. | Must |

### 3.3 Client Management — FR-CLIENT

| ID | Requirement | Priority |
|---|---|---|
| FR-CLIENT-001 | An Owner/Admin shall be able to create clients within the active organisation. | Must |
| FR-CLIENT-002 | An Owner/Admin shall be able to view, update and archive clients within the active organisation. | Must |

### 3.4 Website Management — FR-WEB

| ID | Requirement | Priority |
|---|---|---|
| FR-WEB-001 | An Owner/Admin shall be able to register websites and optionally associate them with clients. | Must |
| FR-WEB-002 | Website URLs shall be validated and only HTTP and HTTPS schemes permitted. | Must |
| FR-WEB-003 | An Owner/Admin shall be able to update and archive websites. | Must |

### 3.5 Environment Management — FR-ENV

| ID | Requirement | Priority |
|---|---|---|
| FR-ENV-001 | An Owner/Admin shall be able to create production and staging environments for a website. | Must |
| FR-ENV-002 | Each environment shall store its name, type and URL and belong to one website and organisation. | Must |
| FR-ENV-003 | An Owner/Admin shall be able to enable or disable an environment. | Must |

### 3.6 Website Monitoring — FR-MON

| ID | Requirement | Priority |
|---|---|---|
| FR-MON-001 | An Owner/Admin shall be able to enable or disable monitoring for an environment. | Must |
| FR-MON-002 | Monitoring shall use HTTP GET by default with a default interval of 300 seconds. | Must |
| FR-MON-003 | Monitoring shall support a configurable request timeout with a default of 10 seconds. | Must |
| FR-MON-004 | Enabled monitoring jobs shall execute automatically without requiring a user session. | Must |
| FR-MON-005 | Each monitoring check shall record its timestamp, outcome, HTTP status where available, response time and error details where applicable. | Must |
| FR-MON-006 | Authorised users shall be able to view monitoring history and filter it by date. | Must |
| FR-MON-007 | Monitoring requests shall be protected against SSRF, including unsafe private-network destinations and redirects. | Must |

### 3.7 Incident Management — FR-INC

| ID | Requirement | Priority |
|---|---|---|
| FR-INC-001 | The system shall create an incident after three consecutive failed checks if no unresolved incident exists for that monitor. | Must |
| FR-INC-002 | The system shall prevent multiple unresolved incidents for the same monitor. | Must |
| FR-INC-003 | Each incident shall record its start time, status and associated monitor. | Must |
| FR-INC-004 | An authorised Member or Owner/Admin shall be able to acknowledge an active incident. | Must |
| FR-INC-005 | The system shall record the acknowledging user and acknowledgement timestamp. | Must |
| FR-INC-006 | The system shall automatically resolve an incident after two consecutive successful checks. | Must |
| FR-INC-007 | The system shall record recovery time and calculate incident duration. | Must |
| FR-INC-008 | Authorised users shall be able to view and filter incidents by status and website/environment. | Must |
| FR-INC-009 | Authorised team members shall be able to add and view internal incident notes. | Should |

### 3.8 Notifications — FR-NOT

| ID | Requirement | Priority |
|---|---|---|
| FR-NOT-001 | The system shall create in-app notifications for confirmed outage and recovery events. | Must |
| FR-NOT-002 | Users shall be able to view their notifications and mark them as read. | Must |
| FR-NOT-003 | The system shall send email notifications for configured outage and recovery events. | Must |
| FR-NOT-004 | The system shall prevent duplicate outage notifications for repeated failures within the same incident. | Must |

### 3.9 GitHub Integration — FR-GH

| ID | Requirement | Priority |
|---|---|---|
| FR-GH-001 | An Owner/Admin shall be able to connect a GitHub App installation to an organisation. | Must |
| FR-GH-002 | An Owner/Admin shall be able to associate a connected repository with a website environment. | Must |
| FR-GH-003 | The system shall validate GitHub webhook signatures before processing payloads. | Must |
| FR-GH-004 | The system shall store deployment events with available repository, branch, commit SHA, commit message, status and deployment timestamp information. | Must |
| FR-GH-005 | Repeated webhook deliveries shall not create duplicate deployment records. | Must |
| FR-GH-006 | Authorised users shall be able to view deployment history for an associated environment. | Must |

### 3.10 Dashboard — FR-DASH

| ID | Requirement | Priority |
|---|---|---|
| FR-DASH-001 | The dashboard shall display organisation-scoped website totals and availability states. | Must |
| FR-DASH-002 | The dashboard shall display active incident counts and recent incidents. | Must |
| FR-DASH-003 | The dashboard shall display recent deployment activity for the active organisation. | Must |
| FR-DASH-004 | The dashboard shall display an uptime summary using a documented calculation and time window. | Must |

## 4. Non-Functional Requirements

### 4.1 Security — NFR-SEC

| ID | Requirement | Priority |
|---|---|---|
| NFR-SEC-001 | Passwords shall be stored using a modern password hashing algorithm such as Argon2id. Plaintext passwords shall never be stored. | Must |
| NFR-SEC-002 | Protected API endpoints shall enforce authentication, organisation membership and role permissions. | Must |
| NFR-SEC-003 | Secrets, refresh credentials and GitHub tokens shall not be exposed in API responses or application logs. | Must |
| NFR-SEC-004 | GitHub webhook signatures shall be verified securely. | Must |
| NFR-SEC-005 | Monitoring requests shall defend against SSRF, DNS rebinding and unsafe redirects. | Must |
| NFR-SEC-006 | API inputs shall be validated, and unexpected fields shall be rejected or safely handled. | Must |
| NFR-SEC-007 | Authentication and sensitive endpoints shall apply appropriate rate limits. | Must |

### 4.2 Privacy and Data Isolation — NFR-PRIV

| ID | Requirement | Priority |
|---|---|---|
| NFR-PRIV-001 | An organisation's clients, websites, environments, checks, incidents, integrations, deployments and notifications shall not be accessible to another organisation. | Must |

### 4.3 Reliability — NFR-REL

| ID | Requirement | Priority |
|---|---|---|
| NFR-REL-001 | Background monitoring jobs shall be retryable where appropriate and shall not create duplicate incidents or deployment records when retried. | Must |
| NFR-REL-002 | A failed monitoring job shall not stop unrelated scheduled checks. | Must |
| NFR-REL-003 | The worker shall support graceful shutdown without losing acknowledged in-progress work. | Should |

### 4.4 Performance — NFR-PERF

| ID | Requirement | Priority |
|---|---|---|
| NFR-PERF-001 | Dashboard and list endpoints shall use pagination or bounded result windows for potentially large collections. | Must |
| NFR-PERF-002 | Frequently queried relationships and monitoring-history lookups shall have appropriate database indexes. | Must |
| NFR-PERF-003 | Monitoring requests shall enforce connection and total request timeouts and limit response data read by the worker. | Must |

### 4.5 Maintainability — NFR-MAINT

| ID | Requirement | Priority |
|---|---|---|
| NFR-MAINT-001 | Backend functionality shall be organised into cohesive NestJS modules within a modular monolith. | Must |
| NFR-MAINT-002 | API contracts and important configuration shall be documented, and the API shall expose OpenAPI/Swagger documentation in development. | Should |

### 4.6 Testing — NFR-TEST

| ID | Requirement | Priority |
|---|---|---|
| NFR-TEST-001 | Critical business rules for tenant isolation, monitoring thresholds, incident lifecycle and webhook idempotency shall have automated tests. | Must |
| NFR-TEST-002 | The project shall include unit tests for domain logic and integration tests for critical database/API workflows. | Must |

### 4.7 Deployment — NFR-DEP

| ID | Requirement | Priority |
|---|---|---|
| NFR-DEP-001 | The application and required local dependencies shall be runnable using Docker Compose for development. | Must |
| NFR-DEP-002 | Production deployment shall not expose PostgreSQL or Redis directly to the public internet. | Must |

### 4.8 Observability — NFR-OBS

| ID | Requirement | Priority |
|---|---|---|
| NFR-OBS-001 | Application and worker logs shall include useful structured context while excluding secrets and sensitive personal data. | Should |

### 4.9 Usability — NFR-UX

| ID | Requirement | Priority |
|---|---|---|
| NFR-UX-001 | The interface shall clearly distinguish online, offline, monitoring-disabled and unknown states. | Must |
| NFR-UX-002 | The interface shall provide clear loading, empty, validation and error states for primary workflows. | Should |

## 5. Business Rules

The following rules define important product behaviour.

### 5.1 Organisation and Permissions

- Every organisation has its own clients, websites, environments and operational data.
- Users must have an active membership to access an organisation.
- The Owner/Admin role has organisation administration permissions.
- Members can view operational information and acknowledge incidents.
- Organisation IDs supplied by the frontend are not sufficient to establish access.
- A user may belong to multiple organisations.

### 5.2 Website and Environment Management

- A client belongs to one organisation.
- A website belongs to one organisation.
- A website may optionally be associated with a client.
- A website may have multiple environments.
- The initial supported environment types are Production and Staging.
- Each environment has its own URL and monitoring configuration.
- Archiving or disabling an environment must prevent new monitoring jobs from being scheduled for it.

### 5.3 Monitoring

Initial default configuration:

| Setting | Value |
|---|---|
| HTTP method | GET |
| Interval | 300 seconds |
| Request timeout | 10 seconds |
| Failure threshold | 3 consecutive failures |
| Recovery threshold | 2 consecutive successes |

Additional rules:

- Only enabled monitors are scheduled.
- A successful check is one that completes within the configured timeout and returns an accepted HTTP status.
- For the initial implementation, HTTP status codes from 200 through 399 are accepted as successful responses, subject to safe redirect handling.
- Failed checks include timeouts, connection failures and unsuccessful HTTP responses.
- Each check must be stored even when the request fails.
- Monitoring jobs must not access loopback, private, link-local or otherwise prohibited network destinations.
- Redirect destinations must be validated again before following them.
- A monitor may have only one unresolved incident at a time.

### 5.4 Incident Lifecycle

Initial incident statuses:

- Open
- Acknowledged
- Resolved

Rules:

1. Three consecutive failed checks create an incident.
2. The incident start time represents the first failure in the consecutive failure sequence, not the time the third failure is processed.
3. An active incident may be acknowledged by an authorised member.
4. Acknowledgement does not resolve an incident.
5. Two consecutive successful checks confirm recovery.
6. The incident is then marked Resolved.
7. The recovery timestamp and incident duration are stored.
8. Repeated failures during an existing incident do not create another incident.

### 5.5 Uptime Calculation

The initial dashboard uptime summary will use a rolling 30-day window.

Formula:

**Uptime percentage = (Successful eligible checks / Total eligible checks) × 100**

Rules:

- Only checks from enabled monitoring periods are included.
- Disabled or paused monitoring periods are excluded.
- Failed checks count as unavailable.
- The calculation must use stored monitoring results.
- The dashboard must identify the reporting period.
- If no eligible checks exist, the system must display an unavailable or not-yet-calculated state rather than 100%.

### 5.6 Deployment Tracking

- GitHub is the initial supported deployment provider.
- DevOpsHub receives deployment information; it does not execute deployments.
- Deployment records must be associated with the correct organisation and environment.
- Webhook processing must be idempotent.
- A Git push must not automatically be treated as a successful deployment.
- Deployment status must reflect the information received from the deployment event source.
- Deployment history must remain available for authorised users.

### 5.7 Notifications

- Confirmed outages generate notifications.
- Confirmed recoveries generate notifications.
- Repeated failed checks during an existing incident must not generate repeated outage alerts.
- Users can mark their notifications as read.
- Notifications must be associated with the correct organisation and user.

## 6. Requirement Traceability

Each requirement ID should be referenced in relevant development and testing artefacts.

Example:

| Requirement | Development artefact | Verification |
|---|---|---|
| FR-AUTH-001 | Authentication module | Registration integration test |
| FR-MON-002 | Monitoring module | Monitor default configuration test |
| FR-INC-001 | Incident service | Failure threshold unit test |
| FR-GH-003 | GitHub webhook controller | Signature verification test |
| NFR-PRIV-001 | Organisation access guard and data services | Cross-tenant integration test |
| NFR-SEC-005 | Monitoring URL validation service | SSRF security test |

A requirement should only be marked Verified when its expected behaviour has been tested and the evidence is recorded.

## 7. Requirement Change Management

Any proposed change to an existing requirement or addition of a new requirement should be reviewed against the MVP scope.

When a requirement changes:

1. Update the relevant requirement in this document.
2. Update the matching requirement in the tracking spreadsheet.
3. Record the reason for the change.
4. Review affected user stories, database design, API contracts and tests.
5. Update the document version or change history where appropriate.

## 8. Completion Definition

A requirement is considered complete when:

- Its implementation is finished.
- Relevant automated or manual verification has passed.
- Required authorisation and organisation isolation have been tested.
- Error and edge cases have been considered.
- Relevant documentation has been updated.
- Verification evidence has been recorded in the Requirements Tracker.

The spreadsheet is the progress-tracking source, while this document remains the detailed requirements reference.