# DevOpsHub - Use Cases

## 1. Introduction

This document describes the primary user interactions and workflows within DevOpsHub.

It defines how users interact with the platform to manage agency clients, register websites, monitor website availability, handle incidents, track GitHub deployment activity and receive notifications.

These use cases will guide the development of user stories, acceptance criteria, API design and testing.

## 2. Actors

| Actor | Description |
|---|---|
| Agency Owner | Owns the organisation and has full administrative access. |
| Administrator | Manages clients, websites, monitoring, integrations and team members. |
| Member / Developer | Views website health, incidents and deployment activity. Can acknowledge incidents and add internal notes. |
| Monitoring Worker | System process that periodically checks website availability and processes monitoring results. |
| GitHub | External service that sends deployment-related webhook events. |
| Email Service | External service used to deliver email notifications. |

**Note:** The Monitoring Worker, GitHub and Email Service are system actors, not human users.

## 3. Use Case Overview

| ID | Use Case | Primary Actor |
|---|---|---|
| UC-001 | Register and create an organisation | Agency Owner |
| UC-002 | Invite a team member | Agency Owner / Administrator |
| UC-003 | Create and manage a client | Administrator |
| UC-004 | Register and manage a website | Administrator |
| UC-005 | Configure website environments | Administrator |
| UC-006 | Enable website monitoring | Administrator |
| UC-007 | Perform automated website checks | Monitoring Worker |
| UC-008 | Detect and create an incident | Monitoring Worker |
| UC-009 | Acknowledge an incident | Administrator / Member |
| UC-010 | Resolve an incident automatically | Monitoring Worker |
| UC-011 | View website monitoring history | Administrator / Member |
| UC-012 | Connect GitHub and select a repository | Administrator |
| UC-013 | Receive and record deployment events | GitHub |
| UC-014 | View deployment history | Administrator / Member |
| UC-015 | Receive and manage notifications | Administrator / Member |
| UC-016 | View the organisation dashboard | Administrator / Member |

---

## 4. Detailed Use Cases

### UC-001: Register and Create an Organisation

**Objective:** Allow a new agency owner to create an account and establish an organisation in DevOpsHub.

**Primary Actor:** Agency Owner

**Preconditions:**
- The user does not already have an account using the registration email.

**Main Flow:**
1. The user opens the registration page.
2. The user enters their name, email and password.
3. The system validates the submitted information.
4. The system creates the user account.
5. The user provides an organisation name.
6. The system creates the organisation.
7. The system assigns the user the Owner role.
8. The user is redirected to the organisation dashboard.

**Alternative / Exception Flows:**
- If the email is already registered, the system displays an appropriate error.
- If required fields are missing or invalid, the system displays validation messages.
- If organisation creation fails, the system informs the user and allows them to retry.

**Expected Result:**
- A user account and organisation are created.
- The user becomes the organisation owner.

### UC-002: Invite a Team Member

**Objective:** Allow an agency owner or administrator to invite another person to the organisation.

**Primary Actor:** Agency Owner / Administrator

**Preconditions:**
- The user is authenticated.
- The user has permission to manage team members.

**Main Flow:**
1. The user opens the Team Members section.
2. The user selects the invite option.
3. The user enters the invitee's email address.
4. The user selects an available role.
5. The system validates the invitation.
6. The system sends an invitation email.
7. The invitee opens the invitation link.
8. The invitee signs in or creates an account.
9. The system adds the invitee to the organisation.
10. The invitee can access the organisation according to their role.

**Alternative / Exception Flows:**
- If the invitee is already a member, the system informs the administrator.
- If an invitation is already pending, the system prevents duplicate invitations or allows an appropriate resend.
- If the invitation has expired, the invitee must request a new one.

**Expected Result:**
- The invited user becomes a member of the organisation with the assigned role.

### UC-003: Create and Manage a Client

**Objective:** Allow an administrator to manage the agency's clients.

**Primary Actor:** Administrator

**Preconditions:**
- The user is authenticated and has permission to manage clients.

**Main Flow:**
1. The user opens the Clients section.
2. The user selects Add Client.
3. The user enters the client name and optional contact information.
4. The system validates the information.
5. The system creates the client under the current organisation.
6. The client appears in the client list.
7. The user can later edit or archive the client.

**Alternative / Exception Flows:**
- If the client name is missing, the system displays a validation error.
- If the client cannot be created, the system displays an error.
- If the client has associated websites, archiving it must not silently delete those websites or their monitoring history.

**Expected Result:**
- The client is stored under the organisation and can be associated with its websites.

### UC-004: Register and Manage a Website

**Objective:** Allow an administrator to register a website managed by the agency.

**Primary Actor:** Administrator

**Preconditions:**
- The user is authenticated and has permission to manage websites.
- The organisation exists.

**Main Flow:**
1. The user opens the Websites section.
2. The user selects Add Website.
3. The user enters the website name.
4. The user enters the website's primary URL.
5. The user optionally associates the website with an existing client.
6. The system validates the website information.
7. The system creates the website under the organisation.
8. The website appears in the website list.

**Alternative / Exception Flows:**
- If the URL is invalid, the system displays a validation error.
- If the selected client does not belong to the organisation, the system rejects the association.
- If website creation fails, the system displays an error.

**Expected Result:**
- The website is registered and associated with the correct organisation and optional client.

### UC-005: Configure Website Environments

**Objective:** Allow an administrator to configure the environments belonging to a website.

**Primary Actor:** Administrator

**Preconditions:**
- The website has already been registered.
- The user has permission to manage websites.

**Main Flow:**
1. The user opens a registered website.
2. The user selects Add Environment.
3. The user enters an environment name.
4. The user selects an environment type, such as Production or Staging.
5. The user enters the environment URL.
6. The system validates the information.
7. The system saves the environment under the website.
8. The environment becomes available for monitoring configuration.

**Alternative / Exception Flows:**
- If the URL is invalid, the system displays a validation error.
- If the environment type or required information is missing, the system requests the missing information.
- If the environment cannot be saved, the system displays an error.

**Expected Result:**
- The website has one or more configured environments, each with its own URL.

### UC-006: Enable Website Monitoring

**Objective:** Allow an administrator to enable availability monitoring for a website environment.

**Primary Actor:** Administrator

**Preconditions:**
- The website and environment exist.
- The user has permission to manage monitoring.

**Main Flow:**
1. The user opens the required environment.
2. The user selects Enable Monitoring.
3. The system displays the monitoring configuration.
4. The system applies the default settings:
   - Check method: HTTP GET
   - Check interval: 5 minutes
   - Request timeout: 10 seconds
   - Failure threshold: 3 consecutive failures
   - Recovery threshold: 2 consecutive successes
5. The user confirms the configuration.
6. The system creates the monitor.
7. The monitoring worker schedules the first check.
8. The monitor becomes active.

**Alternative / Exception Flows:**
- If the environment URL is invalid or unsafe, monitoring cannot be enabled.
- If a monitor already exists for the environment, the system prevents an unintended duplicate.
- If scheduling fails, the system records the error and allows the operation to be retried.

**Expected Result:**
- The environment has an active monitor using the configured settings.

### UC-007: Perform Automated Website Checks

**Objective:** Periodically check whether a monitored website is available.

**Primary Actor:** Monitoring Worker

**Preconditions:**
- An active monitor exists.
- The monitor has a valid and safe target URL.

**Main Flow:**
1. The monitoring worker retrieves monitors that are due for checking.
2. The worker sends an HTTP GET request to the configured URL.
3. The worker measures the response time.
4. The worker records the HTTP status code or connection error.
5. The worker determines whether the check was successful.
6. The system stores the result in monitoring history.
7. The system updates the monitor's consecutive success or failure count.
8. The system evaluates whether an incident should be created or resolved.

**Alternative / Exception Flows:**
- If the request times out, the check is recorded as failed.
- If the server returns an unsuccessful HTTP response, the check is recorded as failed.
- If the target cannot be reached, the check is recorded with an appropriate error.
- If the worker fails to process a check, the system should retry or record the processing failure without creating duplicate results.

**Expected Result:**
- Each completed check is stored with its result and timestamp.
- Monitoring data is available for incident detection and uptime calculations.

### UC-008: Detect and Create an Incident

**Objective:** Automatically create an incident when a monitored website experiences consecutive failures.

**Primary Actor:** Monitoring Worker

**Preconditions:**
- Monitoring is enabled.
- The monitor has recorded consecutive failed checks.
- No unresolved incident already exists for the monitor.

**Main Flow:**
1. The monitoring worker completes a failed website check.
2. The system updates the consecutive failure count.
3. The system checks whether the failure threshold has been reached.
4. When three consecutive failures are recorded, the system creates an incident.
5. The incident start time is set to the timestamp of the first failure in that sequence.
6. The incident is assigned an Open status.
7. The system records the incident against the relevant monitor.
8. The system generates notifications for the relevant organisation members.

**Alternative / Exception Flows:**
- If a successful check occurs before the failure threshold is reached, the consecutive failure count resets.
- If an unresolved incident already exists, the system continues recording failed checks without creating another incident.
- If notification delivery fails, the incident remains recorded and the notification can be retried.

**Expected Result:**
- One incident is created for the affected monitor.
- The incident is visible to authorised organisation members.

### UC-009: Acknowledge an Incident

**Objective:** Allow a team member to acknowledge an incident and indicate that it is being investigated.

**Primary Actor:** Administrator / Member

**Preconditions:**
- The user is authenticated and belongs to the organisation.
- An unresolved incident exists.

**Main Flow:**
1. The user opens the Incidents section.
2. The user selects an open incident.
3. The user reviews its details and monitoring history.
4. The user selects Acknowledge.
5. The system records the acknowledgement.
6. The system updates the incident status to Acknowledged.
7. The system records the acknowledgement timestamp and user.

**Alternative / Exception Flows:**
- If the incident has already been resolved, it cannot be acknowledged.
- If another member has already acknowledged it, the system displays the latest status.
- If the user does not have permission, the system denies the action.

**Expected Result:**
- The incident is marked as Acknowledged, with the responsible user's details and timestamp recorded.

### UC-010: Resolve an Incident Automatically

**Objective:** Automatically resolve an incident when the monitored website becomes available again.

**Primary Actor:** Monitoring Worker

**Preconditions:**
- An unresolved incident exists.
- Monitoring remains enabled.

**Main Flow:**
1. The monitoring worker performs another website check.
2. The check is successful.
3. The system updates the consecutive success count.
4. The system checks whether the recovery threshold has been reached.
5. After two consecutive successful checks, the system resolves the incident.
6. The system records the resolution timestamp.
7. The system calculates the incident duration.
8. The system generates a recovery notification.

**Alternative / Exception Flows:**
- If a failed check occurs before the recovery threshold is reached, the consecutive success count resets.
- If the monitor is disabled, the system must not treat that action as proof that the website recovered.
- If notification delivery fails, the resolved incident remains stored and the notification can be retried.

**Expected Result:**
- The incident is marked as Resolved.
- The incident duration and recovery time are recorded.

### UC-011: View Website Monitoring History

**Objective:** Allow users to review the availability and response-time history of a website.

**Primary Actor:** Administrator / Member

**Preconditions:**
- The user is authenticated and has access to the organisation.
- The website has an active or previously configured monitor.

**Main Flow:**
1. The user opens a website or environment.
2. The user opens its Monitoring section.
3. The system displays the current monitoring status.
4. The system displays recent check results.
5. The system displays response times and failed checks.
6. The system displays uptime for the rolling 30-day period where sufficient data exists.

**Alternative / Exception Flows:**
- If no checks have been recorded, the system displays an appropriate empty state.
- If the monitor is disabled, the system indicates that monitoring is inactive.
- If monitoring data is unavailable, the system displays an error rather than presenting misleading statistics.

**Expected Result:**
- The user can understand the website's availability and recent monitoring performance.

### UC-012: Connect GitHub and Select a Repository

**Objective:** Allow an administrator to connect GitHub and associate a repository with a website environment.

**Primary Actor:** Administrator

**Preconditions:**
- The user is authenticated and has permission to manage integrations.
- The relevant website and environment exist.

**Main Flow:**
1. The user opens the Integrations section.
2. The user selects Connect GitHub.
3. The system redirects the user to GitHub's App installation or authorisation flow.
4. The user installs or authorises the DevOpsHub GitHub App for the required repositories.
5. GitHub redirects the user back to DevOpsHub.
6. The system records the installation details securely.
7. The user selects an available repository.
8. The user associates the repository with a website environment.
9. The system saves the association.

**Alternative / Exception Flows:**
- If the user cancels the GitHub authorisation process, the integration is not connected.
- If the selected repository is inaccessible, the system displays an appropriate error.
- If the repository is already associated with another environment, the system prevents an unintended duplicate association.

**Expected Result:**
- GitHub is connected and the selected repository is associated with the relevant website environment.

### UC-013: Receive and Record Deployment Events

**Objective:** Receive deployment-related events from GitHub and store them in DevOpsHub.

**Primary Actor:** GitHub

**Preconditions:**
- The GitHub integration is connected.
- A repository is associated with a website environment.
- The GitHub App is configured to deliver the required events.

**Main Flow:**
1. A deployment-related event occurs in GitHub.
2. GitHub sends a webhook to DevOpsHub.
3. DevOpsHub verifies the webhook signature.
4. The system validates the event and checks for duplicate delivery.
5. The system identifies the associated repository and environment.
6. The system extracts available deployment information, including:
   - Repository
   - Branch
   - Commit SHA
   - Commit message, when available
   - Deployment status
   - Event timestamp
7. The system stores the deployment event.
8. The deployment appears in the organisation's deployment history.

**Alternative / Exception Flows:**
- If the webhook signature is invalid, the system rejects the request.
- If the event has already been processed, the system avoids creating a duplicate record.
- If the repository is not associated with an environment, the event is not incorrectly assigned to a website.
- If required event information is missing, the system records or rejects the event according to the supported event schema.
- If GitHub retries a webhook, the system processes it idempotently.

**Expected Result:**
- Valid deployment events are recorded and associated with the correct website environment.

**Important Business Rule:** A Git push or commit alone must not be treated as a completed deployment. DevOpsHub tracks deployment events reported by the connected deployment integration.

### UC-014: View Deployment History

**Objective:** Allow users to review deployment activity associated with their websites.

**Primary Actor:** Administrator / Member

**Preconditions:**
- The user has access to the organisation.
- Deployment records are available.

**Main Flow:**
1. The user opens the Deployments section or a website's deployment history.
2. The system retrieves deployment records for the organisation.
3. The system displays relevant information:
   - Website and environment
   - Repository
   - Branch
   - Commit information
   - Deployment status
   - Deployment timestamp
4. The user reviews recent deployment activity.

**Alternative / Exception Flows:**
- If no deployments have been received, the system displays an empty state.
- If a repository is disconnected, previously stored deployment history remains accessible.
- If a deployment cannot be associated with an environment, it must not be displayed as belonging to an unrelated website.

**Expected Result:**
- Users can review deployment activity without leaving DevOpsHub.

### UC-015: Receive and Manage Notifications

**Objective:** Inform users about website outages and recoveries and allow them to manage their notifications.

**Primary Actor:** Administrator / Member

**Supporting Actor:** Email Service

**Preconditions:**
- The user belongs to the organisation.
- A notification-triggering event has occurred.

**Main Flow:**
1. An incident is created or resolved.
2. The system identifies the relevant organisation members.
3. The system creates in-app notifications.
4. The system queues email notifications where applicable.
5. The Email Service processes the queued messages.
6. The user opens the Notifications section.
7. The user reviews notifications.
8. The user marks a notification as read.

**Alternative / Exception Flows:**
- If email delivery fails, the system records the failure and allows a retry.
- If a notification has already been marked as read, the system keeps its read status.
- If a user does not have access to the relevant organisation, they cannot access its notification data.
- Repeated failed checks during an existing incident must not generate repeated outage notifications.

**Expected Result:**
- Relevant users receive incident and recovery notifications.
- Notifications can be reviewed and marked as read.

### UC-016: View the Organisation Dashboard

**Objective:** Provide a central overview of the organisation's websites, monitoring status, incidents and deployments.

**Primary Actor:** Administrator / Member

**Preconditions:**
- The user is authenticated and belongs to the organisation.

**Main Flow:**
1. The user opens the dashboard.
2. The system retrieves organisation-level data.
3. The system displays the total number of registered websites.
4. The system displays online and offline website counts.
5. The system displays active incidents.
6. The system displays the organisation's uptime summary.
7. The system displays recent incidents.
8. The system displays recent deployment activity.

**Alternative / Exception Flows:**
- If the organisation has no websites, the dashboard displays an appropriate empty state.
- If no incidents or deployments exist, the relevant sections display empty states.
- If monitoring data is unavailable, the dashboard indicates that the information could not be retrieved.

**Expected Result:**
- Users can understand the current operational status of their organisation from one place.

---

## 5. Shared Business Rules

The following rules apply across multiple use cases.

| ID | Business Rule |
|---|---|
| BR-UC-001 | All organisation data must be accessible only to authorised organisation members. |
| BR-UC-002 | A user can belong to multiple organisations, with separate membership and permissions. |
| BR-UC-003 | A website can belong to one organisation and optionally be associated with a client. |
| BR-UC-004 | A website can have multiple environments, such as Production and Staging. |
| BR-UC-005 | Monitoring uses HTTP GET by default, with a 5-minute interval and 10-second timeout. |
| BR-UC-006 | Three consecutive failed checks trigger an incident. |
| BR-UC-007 | Two consecutive successful checks resolve an incident. |
| BR-UC-008 | An incident's start time is the timestamp of the first failure in the consecutive failure sequence. |
| BR-UC-009 | Only one unresolved incident can exist per monitor. |
| BR-UC-010 | Successful HTTP responses are status codes from 200 to 399, subject to safe redirect handling. |
| BR-UC-011 | Uptime is calculated over a rolling 30-day period using eligible monitoring checks. Disabled monitoring periods are excluded. |
| BR-UC-012 | If no eligible checks exist, uptime is displayed as unavailable rather than 100%. |
| BR-UC-013 | Git pushes and commits are not considered deployment events. |
| BR-UC-014 | Repeated webhook deliveries must not create duplicate deployment records. |
| BR-UC-015 | Repeated failed checks during an existing incident must not create duplicate incidents or repeated outage alerts. |
| BR-UC-016 | A monitoring configuration change or disabled monitor must not automatically resolve an existing incident without evidence of recovery. |

## 6. Use Case Dependencies

The following diagram shows the main dependencies between the use cases.

```mermaid
flowchart TD
    A[UC-001: Register Organisation]
    B[UC-002: Invite Team]
    C[UC-003: Manage Clients]
    D[UC-004: Register Website]
    E[UC-005: Configure Environments]
    F[UC-006: Enable Monitoring]
    G[UC-007: Automated Checks]
    H[UC-008: Create Incident]
    I[UC-009: Acknowledge Incident]
    J[UC-010: Resolve Incident]
    K[UC-011: Monitoring History]
    L[UC-012: Connect GitHub]
    M[UC-013: Record Deployment]
    N[UC-014: Deployment History]
    O[UC-015: Notifications]
    P[UC-016: Dashboard]

    A --> B
    A --> C
    A --> D
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    G --> J
    G --> K
    E --> L
    L --> M
    M --> N
    H --> O
    J --> O
    G --> P
    H --> P
    M --> P
```

## 7. MVP Use Case Completion Criteria

The MVP use cases are considered implemented when:

- An agency owner can register and create an organisation.
- Organisation members can be invited and access is controlled by role.
- Administrators can create clients, websites and environments.
- Website monitoring can be enabled and disabled.
- Monitoring checks run automatically and their results are stored.
- Three consecutive failures create an incident.
- Team members can acknowledge incidents.
- Two consecutive successful checks resolve incidents.
- Monitoring history and uptime information are available.
- GitHub can be connected and repositories associated with environments.
- Valid deployment events are stored without duplicates.
- Users can view deployment history.
- Outage and recovery notifications are generated.
- The dashboard displays the organisation's operational overview.
- Organisation data remains isolated from other organisations.