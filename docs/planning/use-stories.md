# DevOpsHub - User Stories

## 1. Introduction

This document defines the user stories and acceptance criteria for the DevOpsHub MVP.

User stories translate the product requirements and use cases into smaller, actionable pieces of work that can be implemented and tested during development.

Each user story includes:

- A unique identifier.
- The related module.
- The user story.
- Priority.
- Acceptance criteria.
- Related functional requirements.

## 2. Priority Definitions

| Priority | Description                                                |
| -------- | ---------------------------------------------------------- |
| Must     | Essential for the MVP to function.                         |
| Should   | Important, but the MVP can operate without it temporarily. |
| Could    | Useful improvement that can be considered later.           |

## 3. User Stories

### 3.1 Authentication and Organisation Management

#### US-AUTH-001: Register an Account

**Priority:** Must

As a new user, I want to create an account so that I can start using DevOpsHub.

**Acceptance Criteria:**

- The registration form must collect the user's name, email and password.
- Required fields must be validated.
- Email addresses must be unique.
- Passwords must be stored securely using password hashing.
- Successful registration must create a user account.
- The user must receive appropriate feedback when registration fails.

**Related Requirements:** FR-AUTH-001

#### US-AUTH-002: Log In

**Priority:** Must

As a registered user, I want to log in so that I can access my organisation's workspace.

**Acceptance Criteria:**

- Users must be able to log in using their registered email and password.
- Invalid credentials must produce an appropriate error.
- Successful authentication must establish a secure session.
- Unauthenticated users must not access protected dashboard pages.
- Users must be able to log out.

**Related Requirements:** FR-AUTH-002

#### US-AUTH-003: Create an Organisation

**Priority:** Must

As a new agency owner, I want to create an organisation so that I can manage my agency's clients and websites in one workspace.

**Acceptance Criteria:**

- An authenticated user must be able to create an organisation.
- An organisation name is required.
- The organisation must be associated with its creator.
- The creator must automatically receive the Owner role.
- The user must be redirected to the organisation dashboard after successful creation.

**Related Requirements:** FR-ORG-001, FR-ORG-002

#### US-AUTH-004: Switch Organisations

**Priority:** Should

As a user who belongs to multiple organisations, I want to switch between organisations so that I can manage each workspace separately.

**Acceptance Criteria:**

- The user must see organisations they belong to.
- The user must be able to select another organisation.
- The dashboard must display data belonging only to the selected organisation.
- Switching organisations must not expose data from other organisations.
- The user's organisation selection must remain consistent during navigation within that workspace.

**Related Requirements:** FR-ORG-003

#### US-ORG-001: Invite Team Members

**Priority:** Must

As an agency owner or administrator, I want to invite team members so that they can access and manage the organisation.

**Acceptance Criteria:**

- An authorised user must be able to invite someone using their email address.
- The invitation must include an assigned role.
- The system must send an invitation email containing a secure invitation link.
- The invitation must expire after its configured validity period.
- The invited user must be able to accept the invitation.
- Duplicate active invitations must be handled appropriately.
- Users without permission must not be able to invite members.

**Related Requirements:** FR-ORG-004

#### US-ORG-002: View Team Members

**Priority:** Should

As an agency owner or administrator, I want to view organisation members so that I can understand who has access to the workspace.

**Acceptance Criteria:**

- The team members page must list organisation members.
- Each member's name, email and role must be displayed.
- Pending invitations must be distinguishable from active members.
- Only authorised users can access team management information.

**Related Requirements:** FR-ORG-005

#### US-ORG-003: Manage Member Roles

**Priority:** Should

As an agency owner, I want to manage member roles so that users have appropriate permissions.

**Acceptance Criteria:**

- The owner must be able to change a member's role.
- The system must enforce the updated permissions.
- A user must not be able to grant themselves higher privileges.
- The organisation must always retain at least one owner.
- Role changes must apply to subsequent requests.

**Related Requirements:** FR-ORG-006, FR-ORG-007

---

### 3.2 Client Management

#### US-CLIENT-001: Create a Client

**Priority:** Must

As an agency administrator, I want to create a client so that I can organise the websites we manage for that client.

**Acceptance Criteria:**

- The administrator must be able to create a client.
- The client name must be required.
- Optional contact information can be provided.
- The client must belong to the selected organisation.
- The newly created client must appear in the client list.
- Users must not be able to create clients in another organisation.

**Related Requirements:** FR-CLIENT-001

#### US-CLIENT-002: Edit and Archive a Client

**Priority:** Should

As an agency administrator, I want to edit or archive a client so that I can keep client information up to date.

**Acceptance Criteria:**

- An authorised user must be able to edit client details.
- An authorised user must be able to archive a client.
- Archived clients must not appear in the default active client list.
- Archiving must not automatically delete associated websites, incidents or monitoring history.
- Archived client records must remain available where historical references require them.

**Related Requirements:** FR-CLIENT-002

---

### 3.3 Website Management

#### US-WEB-001: Register a Website

**Priority:** Must

As an agency administrator, I want to register a website so that I can manage and monitor it through DevOpsHub.

**Acceptance Criteria:**

- The administrator must be able to enter a website name.
- A valid website URL must be required.
- The website must belong to the selected organisation.
- The website can optionally be associated with a client.
- The system must validate URL format and safety.
- The newly created website must appear in the website list.

**Related Requirements:** FR-WEB-001

#### US-WEB-002: View and Edit Website Details

**Priority:** Must

As an agency administrator, I want to view and edit website details so that I can maintain accurate website information.

**Acceptance Criteria:**

- The website details page must display its name, URL and associated client.
- An authorised user must be able to update website information.
- Changes must be validated before saving.
- Users must only be able to access websites belonging to their organisation.

**Related Requirements:** FR-WEB-002

#### US-WEB-003: Archive a Website

**Priority:** Should

As an agency administrator, I want to archive a website so that websites no longer managed by the agency are removed from the active workspace.

**Acceptance Criteria:**

- An authorised user must be able to archive a website.
- Archived websites must not appear in the default active website list.
- Monitoring must be disabled when a website is archived.
- Existing monitoring history, incidents and deployment records must be preserved.
- Archived website records must remain identifiable in historical data.

**Related Requirements:** FR-WEB-003

#### US-ENV-001: Create Website Environments

**Priority:** Must

As an agency administrator, I want to create environments for a website so that I can manage its production and staging versions separately.

**Acceptance Criteria:**

- A website must support multiple environments.
- Each environment must have a name and valid URL.
- Environment types must include Production and Staging.
- Each environment must belong to one website.
- Environments must not be associated with websites from another organisation.
- Environment details must be available from the website page.

**Related Requirements:** FR-ENV-001, FR-ENV-002

#### US-ENV-002: Edit or Disable an Environment

**Priority:** Should

As an agency administrator, I want to edit or disable an environment so that I can manage changes to the website infrastructure.

**Acceptance Criteria:**

- An authorised user must be able to update environment details.
- An authorised user must be able to disable an environment.
- Disabling an environment must stop future monitoring checks.
- Disabling monitoring must not automatically resolve an existing incident.
- Historical monitoring data must be retained.

**Related Requirements:** FR-ENV-003

---

### 3.4 Website Monitoring

#### US-MON-001: Enable Website Monitoring

**Priority:** Must

As an agency administrator, I want to enable monitoring for an environment so that DevOpsHub can automatically check its availability.

**Acceptance Criteria:**

- Monitoring must be configurable for a website environment.
- The default request method must be HTTP GET.
- The default monitoring interval must be five minutes.
- The default request timeout must be ten seconds.
- The default failure threshold must be three consecutive failures.
- The default recovery threshold must be two consecutive successes.
- The user must be able to enable or disable monitoring.
- Only authorised users can modify monitoring configuration.

**Related Requirements:** FR-MON-001, FR-MON-002

#### US-MON-002: Perform Automated Monitoring Checks

**Priority:** Must

As an agency user, I want DevOpsHub to check my websites automatically so that I do not have to check availability manually.

**Acceptance Criteria:**

- Active monitors must be checked automatically according to their configured interval.
- Each check must record its timestamp.
- Each check must record the HTTP status code when available.
- Each check must record response time.
- Failed requests must record an appropriate error.
- HTTP status codes from 200 to 399 must be considered successful, subject to safe redirect handling.
- Requests must respect the configured timeout.
- Monitoring requests must be protected against SSRF and unsafe redirects.

**Related Requirements:** FR-MON-003, FR-MON-004, FR-MON-005

#### US-MON-003: View Monitoring Status

**Priority:** Must

As an agency user, I want to see the current status of each monitored environment so that I can quickly identify unavailable websites.

**Acceptance Criteria:**

- Each monitored environment must display its monitoring status.
- The interface must distinguish available, unavailable and not-yet-confirmed states.
- The last check time must be displayed.
- The latest response time must be displayed when available.
- Disabled monitors must be clearly identified as inactive.
- Users must not see monitoring information belonging to another organisation.

**Related Requirements:** FR-MON-006

#### US-MON-004: View Monitoring History

**Priority:** Must

As an agency user, I want to view previous monitoring results so that I can investigate website availability issues.

**Acceptance Criteria:**

- Users must be able to view historical monitoring checks.
- Each check must display its result and timestamp.
- HTTP status and response time must be displayed where available.
- Failed checks must display their associated error information.
- Users must be able to view the rolling 30-day uptime percentage.
- Disabled monitoring periods must be excluded from uptime calculations.
- If there are no eligible checks, uptime must display as unavailable rather than 100%.

**Related Requirements:** FR-MON-007

---

### 3.5 Incident Management

#### US-INC-001: Automatically Create an Incident

**Priority:** Must

As an agency user, I want DevOpsHub to create an incident when a monitored website becomes unavailable so that the team can investigate the issue.

**Acceptance Criteria:**

- An incident must be created after three consecutive failed checks.
- The incident must be associated with the relevant monitor.
- The incident start time must represent the first failed check in the consecutive failure sequence.
- The initial incident status must be Open.
- Only one unresolved incident can exist for a monitor.
- A new incident must generate relevant notifications.

**Related Requirements:** FR-INC-001, FR-INC-002

#### US-INC-002: View Incidents

**Priority:** Must

As an agency user, I want to view incidents so that I can identify and investigate website availability problems.

**Acceptance Criteria:**

- Users must be able to view incidents belonging to their organisation.
- Each incident must display the affected website and environment.
- Each incident must display its status and start time.
- Resolved incidents must display their resolution time and duration.
- Users must be able to distinguish open, acknowledged and resolved incidents.

**Related Requirements:** FR-INC-003

#### US-INC-003: Acknowledge an Incident

**Priority:** Must

As an agency member, I want to acknowledge an incident so that the team knows someone is investigating it.

**Acceptance Criteria:**

- An authorised member must be able to acknowledge an open incident.
- The incident status must change to Acknowledged.
- The system must record the acknowledging user.
- The system must record the acknowledgement timestamp.
- An already resolved incident cannot be acknowledged.
- Repeated acknowledgement actions must not create duplicate state changes.

**Related Requirements:** FR-INC-004

#### US-INC-004: Add Internal Incident Notes

**Priority:** Should

As an agency member, I want to add internal notes to an incident so that the team can share investigation updates.

**Acceptance Criteria:**

- An authorised member must be able to add a note to an incident.
- Notes must be associated with the correct incident and organisation.
- Each note must record its author and creation timestamp.
- Notes must only be visible to authorised organisation members.
- Users must not be able to access notes from another organisation.

**Related Requirements:** FR-INC-005

#### US-INC-005: Automatically Resolve an Incident

**Priority:** Must

As an agency user, I want DevOpsHub to resolve an incident when the website recovers so that I can see when the issue has ended.

**Acceptance Criteria:**

- An incident must be resolved after two consecutive successful checks.
- A failed check between successful checks must reset the consecutive success count.
- The system must record the resolution timestamp.
- The system must calculate incident duration.
- A recovery notification must be generated.
- Disabling a monitor must not automatically resolve an incident.

**Related Requirements:** FR-INC-006, FR-INC-007

#### US-INC-006: View Incident History

**Priority:** Should

As an agency user, I want to view historical incidents so that I can understand previous website availability problems.

**Acceptance Criteria:**

- Users must be able to view resolved incidents.
- Historical incidents must display their start and resolution times.
- Incident duration must be displayed.
- Historical incidents must remain available after a website or environment is archived.
- Users must only access incidents belonging to their organisation.

**Related Requirements:** FR-INC-008, FR-INC-009

---

### 3.6 Notifications

#### US-NOT-001: Receive Outage Notifications

**Priority:** Must

As an agency member, I want to receive a notification when a website becomes unavailable so that I can respond quickly.

**Acceptance Criteria:**

- An outage notification must be generated when an incident is created.
- Relevant organisation members must receive in-app notifications.
- Email notifications must be queued for delivery.
- The notification must identify the affected website and environment.
- Repeated failures during the same incident must not generate repeated outage alerts.
- Notification failures must not prevent incident creation.

**Related Requirements:** FR-NOT-001, FR-NOT-002

#### US-NOT-002: Receive Recovery Notifications

**Priority:** Must

As an agency member, I want to receive a notification when a website recovers so that I know the incident has ended.

**Acceptance Criteria:**

- A recovery notification must be generated when an incident is resolved.
- Relevant organisation members must receive an in-app notification.
- An email notification must be queued for delivery.
- The notification must identify the affected website and environment.
- The notification must indicate that the incident has been resolved.

**Related Requirements:** FR-NOT-003

#### US-NOT-003: View and Manage Notifications

**Priority:** Should

As an agency member, I want to view and mark notifications as read so that I can manage important updates.

**Acceptance Criteria:**

- Users must be able to view their notifications.
- Unread notifications must be distinguishable.
- Users must be able to mark a notification as read.
- Read status must persist after refreshing the page.
- Users must not be able to access another user's private notification records.

**Related Requirements:** FR-NOT-004

---

### 3.7 GitHub Integration and Deployment Tracking

#### US-GH-001: Connect GitHub

**Priority:** Must

As an agency administrator, I want to connect GitHub so that DevOpsHub can receive deployment activity from our repositories.

**Acceptance Criteria:**

- An authorised administrator must be able to initiate GitHub App installation.
- GitHub must handle the installation and repository authorisation flow.
- DevOpsHub must store installation information securely.
- The system must identify the connected GitHub installation.
- Users must be able to disconnect the integration.
- Disconnecting must not delete previously recorded deployment history.

**Related Requirements:** FR-GH-001

#### US-GH-002: Associate a Repository with an Environment

**Priority:** Must

As an agency administrator, I want to associate a GitHub repository with a website environment so that deployment events can be linked to the correct website.

**Acceptance Criteria:**

- Users must be able to view repositories available through the connected installation.
- Users must be able to select a repository.
- Users must be able to associate it with an existing website environment.
- The association must belong to the current organisation.
- The system must prevent invalid or duplicate associations.

**Related Requirements:** FR-GH-002

#### US-GH-003: Receive Deployment Events

**Priority:** Must

As an agency user, I want DevOpsHub to receive deployment events from GitHub so that deployment activity is recorded automatically.

**Acceptance Criteria:**

- DevOpsHub must receive supported GitHub deployment-related webhook events.
- Webhook signatures must be verified.
- Invalid webhook requests must be rejected.
- Duplicate webhook deliveries must not create duplicate deployment records.
- Events must be associated with the correct repository and environment.
- Git pushes and commits alone must not be treated as deployments.

**Related Requirements:** FR-GH-003, FR-GH-004

#### US-GH-004: Store Deployment Information

**Priority:** Must

As an agency user, I want deployment details to be stored so that I can review previous deployment activity.

**Acceptance Criteria:**

- Each deployment record must include its associated website environment where identifiable.
- The record must include the repository.
- The record must include branch information when available.
- The record must include commit SHA and commit message when available.
- The record must include deployment status.
- The record must include the event timestamp.
- Existing records must remain available when the integration is disconnected.

**Related Requirements:** FR-GH-005

#### US-GH-005: View Deployment History

**Priority:** Must

As an agency user, I want to view deployment history so that I can understand recent deployment activity across our websites.

**Acceptance Criteria:**

- Users must be able to view deployment records.
- Deployment records must display website and environment information where available.
- Users must be able to identify the repository and branch.
- Users must be able to view commit information when available.
- Deployment status and timestamp must be displayed.
- Users must only see deployment records belonging to their organisation.

**Related Requirements:** FR-GH-006

#### US-GH-006: Compare Deployment and Incident Timelines

**Priority:** Should

As an agency developer, I want to view deployment activity alongside incident history so that I can investigate whether a recent deployment may be related to a website issue.

**Acceptance Criteria:**

- Users must be able to view recent deployments and incidents associated with the same website environment.
- Both timelines must display timestamps.
- Users must be able to identify deployments that occurred before an incident.
- The system must not automatically claim that a deployment caused an incident.
- The information must be presented as investigative context only.

**Related Requirements:** FR-GH-006, FR-INC-003

---

### 3.8 Dashboard

#### US-DASH-001: View Organisation Overview

**Priority:** Must

As an agency member, I want to view an organisation dashboard so that I can understand the overall operational status of our websites.

**Acceptance Criteria:**

- The dashboard must display the total number of active websites.
- The dashboard must display the number of online websites.
- The dashboard must display the number of offline websites.
- The dashboard must display the number of active incidents.
- All statistics must belong to the selected organisation.
- Archived websites must not be counted as active websites.

**Related Requirements:** FR-DASH-001, FR-DASH-002

#### US-DASH-002: View Recent Incidents

**Priority:** Must

As an agency member, I want to see recent incidents on the dashboard so that I can quickly identify issues requiring attention.

**Acceptance Criteria:**

- The dashboard must display recent incidents.
- Each item must show the affected website.
- Each item must show the incident status.
- Each item must show the incident start time.
- Selecting an incident must open its details.

**Related Requirements:** FR-DASH-003

#### US-DASH-003: View Recent Deployments

**Priority:** Must

As an agency member, I want to see recent deployments on the dashboard so that I can quickly review deployment activity.

**Acceptance Criteria:**

- The dashboard must display recent deployment records.
- Each item must show the relevant website and environment where available.
- Each item must show the deployment status.
- Each item must show the deployment timestamp.
- Selecting a deployment must open its details or relevant website history.

**Related Requirements:** FR-DASH-004

---

## 4. MVP Implementation Priority

The following implementation order is recommended. Dependencies should be completed before dependent features.

| Phase | Modules                                                     | Priority |
| ----- | ----------------------------------------------------------- | -------- |
| 1     | Authentication and organisation management                  | Must     |
| 2     | Client management                                           | Must     |
| 3     | Website and environment management                          | Must     |
| 4     | Monitoring and monitoring history                           | Must     |
| 5     | Incident detection and management                           | Must     |
| 6     | In-app and email notifications                              | Must     |
| 7     | GitHub integration and deployment tracking                  | Must     |
| 8     | Dashboard                                                   | Must     |
| 9     | Additional notes, role management and timeline improvements | Should   |

## 5. Definition of Done

A user story is considered complete when:

1. The functionality matches its acceptance criteria.
2. Required input validation is implemented.
3. Authentication and organisation-level permissions are enforced.
4. Relevant success and error states are handled.
5. The feature works with the agreed frontend and backend architecture.
6. Relevant automated tests are written and passing.
7. No critical security or data-isolation issues remain.
8. The implementation has been reviewed and documented where necessary.
