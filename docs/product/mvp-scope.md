# DevOpsHub - MVP Scope

**Document status:** Initial draft  
**Version:** 1.0  
**Last updated:** 1 December 2026

## 1. Purpose

This document defines the scope of the Minimum Viable Product (MVP) for DevOpsHub.

The objective is to build a functional website operations platform for web development agencies without introducing unnecessary features or technical complexity.

The MVP will focus on website management, availability monitoring, incident management, notifications and GitHub deployment tracking.

Features outside these areas will be considered for future releases.

## 2. MVP Objectives

The first release must allow an agency to:

1. Create an organisation and manage team members.
2. Register clients and their websites.
3. Configure production and staging environments.
4. Automatically monitor website availability.
5. Detect website outages and recoveries.
6. Manage incidents and notify team members.
7. Connect GitHub and track deployment activity.
8. View the operational health of all managed websites.

The primary objective is to demonstrate a complete workflow from website registration to monitoring, incident detection and recovery.

## 3. MVP Feature Scope

### 3.1 Authentication and Organisation Management

**Priority:** Must Have

Included:

- User registration.
- User login and logout.
- Secure authentication.
- Organisation creation.
- Organisation membership management.
- Team member invitations.
- Basic role-based access control.

Roles:

- Owner/Admin
- Member

Excluded:

- Social login.
- Enterprise SSO.
- Advanced custom roles.
- Complex permission configuration.

### 3.2 Client and Website Management

**Priority:** Must Have

Included:

- Create clients.
- Edit client details.
- Archive clients.
- Register websites.
- Associate websites with clients.
- Edit website details.
- Archive websites.
- View individual website details.

Excluded:

- Client-facing accounts.
- Client billing management.
- Advanced customer relationship management.

### 3.3 Environment Management

**Priority:** Must Have

Included:

- Create production environments.
- Create staging environments.
- Configure environment URLs.
- Edit environment details.
- Enable or disable environments.
- Configure monitoring separately for each environment.

Excluded:

- Development environment automation.
- Hosting provider integrations.
- Environment provisioning.
- Infrastructure management.

### 3.4 Website Monitoring

**Priority:** Must Have

Included:

- HTTP/HTTPS availability checks.
- HTTP GET requests.
- Five-minute default monitoring interval.
- Configurable request timeout.
- HTTP response status tracking.
- Response-time tracking.
- Monitoring result history.
- Enable and disable monitoring.
- Automatic failure detection.
- Automatic recovery detection.

Initial monitoring configuration:

| Setting             | Default                 |
| ------------------- | ----------------------- |
| Request method      | GET                     |
| Monitoring interval | 5 minutes               |
| Request timeout     | 10 seconds              |
| Failure threshold   | 3 consecutive failures  |
| Recovery threshold  | 2 consecutive successes |
| Monitoring regions  | 1                       |

Excluded:

- Multi-region monitoring.
- DNS monitoring.
- SSL certificate expiry monitoring.
- Domain expiry monitoring.
- Lighthouse audits.
- Browser-based synthetic testing.
- Advanced performance analytics.

### 3.5 Incident Management

**Priority:** Must Have

Included:

- Automatic incident creation.
- Active and resolved incident statuses.
- Incident start timestamp.
- Incident recovery timestamp.
- Incident duration calculation.
- Incident acknowledgement.
- Internal incident notes.
- Incident history.
- Incident filtering.

Excluded:

- Advanced incident escalation policies.
- On-call scheduling.
- Complex incident assignment workflows.
- Public status pages.
- External incident management integrations.

### 3.6 Notifications

**Priority:** Must Have

Included:

- In-app notifications.
- Website outage notifications.
- Website recovery notifications.
- Email notifications.
- Mark notifications as read.
- Basic notification preferences.

Excluded:

- SMS notifications.
- Slack integration.
- Microsoft Teams integration.
- Advanced notification routing.
- Custom escalation rules.

### 3.7 GitHub Deployment Tracking

**Priority:** Must Have

Included:

- GitHub App integration.
- Repository selection.
- Repository-to-environment association.
- Deployment event reception.
- Deployment status tracking.
- Commit SHA.
- Commit message.
- Branch information.
- Deployment timestamps.
- Deployment history.

Excluded:

- Triggering deployments.
- Managing CI/CD pipelines.
- Running build processes.
- Editing GitHub workflows.
- Managing source code.
- Deployment rollback functionality.

DevOpsHub will only track deployment events and display relevant information.

### 3.8 Dashboard

**Priority:** Must Have

Included:

- Total websites.
- Online websites.
- Offline websites.
- Average uptime.
- Active incidents.
- Recent incidents.
- Recent deployments.
- Recent operational activity.

Excluded:

- Advanced custom dashboard layouts.
- Custom widgets.
- Complex business analytics.
- Custom report builders.

## 4. Feature Priority Classification

Features will be classified using three priority levels.

| Priority    | Meaning                                    |
| ----------- | ------------------------------------------ |
| Must Have   | Essential for the first usable release     |
| Should Have | Valuable but can be postponed if necessary |
| Could Have  | Optional improvements for future releases  |

### Must Have

- Authentication.
- Organisation management.
- Team membership.
- Client management.
- Website management.
- Environment management.
- Website monitoring.
- Monitoring history.
- Incident detection and recovery.
- In-app and email notifications.
- GitHub deployment tracking.
- Basic operational dashboard.
- Organisation-level data isolation.

### Should Have

- Search and filtering.
- Date-range filtering for monitoring history.
- Incident internal notes.
- Basic notification preferences.
- Dashboard refresh indicators.
- Deployment-to-incident timeline view.

### Could Have

- CSV export.
- Additional notification channels.
- More detailed dashboard analytics.
- Custom monitoring intervals beyond the initial supported options.

Priorities may be adjusted during implementation, but Must Have capabilities should remain the foundation of the first release.

## 5. Out-of-Scope Features

The following capabilities will not be developed as part of the MVP.

| Feature               | Reason for exclusion                        |
| --------------------- | ------------------------------------------- |
| AI assistant          | Not required for the core workflow          |
| Automated deployments | Deployment tracking is sufficient initially |
| Client portal         | Focus on agency internal users              |
| Subscription billing  | Validate product value first                |
| White-label reports   | Not essential initially                     |
| PDF reports           | Can be introduced later                     |
| SSL monitoring        | Separate monitoring capability              |
| Domain expiry alerts  | Separate monitoring capability              |
| DNS monitoring        | Adds additional complexity                  |
| Multi-region checks   | Increases infrastructure requirements       |
| Lighthouse monitoring | Separate performance feature                |
| Kubernetes            | Not required for initial deployment         |
| Microservices         | Modular monolith is sufficient              |

## 6. MVP Operational Workflow

The complete MVP workflow should operate as follows:

1. Agency owner creates an account.
2. Owner creates an organisation.
3. Owner invites team members.
4. Administrator registers clients.
5. Administrator adds client websites.
6. Administrator creates production or staging environments.
7. Administrator enables monitoring.
8. Monitoring jobs are scheduled.
9. Background workers check the registered URLs.
10. Monitoring results are stored.
11. Three consecutive failures trigger an incident.
12. Team members receive notifications.
13. Two consecutive successful checks confirm recovery.
14. The incident is automatically resolved.
15. GitHub deployment events are stored and displayed in the application.
16. Team members can review website health, incidents and deployments from the dashboard.

## 7. MVP Completion Criteria

The MVP will be considered functionally complete when the following conditions are satisfied.

### Organisation Management

- Users can register and authenticate.
- Organisations can be created.
- Team members can be invited.
- Organisation data is isolated.

### Website Management

- Clients can be created.
- Websites can be registered and associated with clients.
- Production and staging environments can be configured.

### Monitoring

- Enabled monitors execute scheduled checks.
- Results are stored correctly.
- Failed checks are identified.
- Outages trigger incidents.
- Successful recovery checks resolve incidents.

### Incident Management

- Active and resolved incidents can be viewed.
- Incidents can be acknowledged.
- Incident timestamps and durations are recorded.
- Notifications are generated.

### GitHub Integration

- GitHub can be connected.
- Relevant deployment events can be received.
- Webhook signatures are validated.
- Deployment information is displayed against the correct environment.

### Dashboard

- Website health statistics are displayed.
- Active incidents are visible.
- Recent deployments are accessible.
- Users only see information belonging to their organisation.

### Quality and Security

- Important business logic has automated tests.
- API inputs are validated.
- Authentication and authorisation are enforced.
- Monitoring URLs are protected against SSRF.
- Application services can run using Docker.
- The application can be deployed to a staging environment.

## 8. Future Release Planning

Potential features will be evaluated after the MVP has been completed and validated.

### Release 1.1 — Operational Improvements

Potential additions:

- SSL certificate monitoring.
- Domain expiry monitoring.
- CSV and PDF reports.
- More advanced monitoring history.
- Additional notification channels.

### Release 1.2 — Agency Features

Potential additions:

- Client-facing read-only portal.
- White-label reports.
- Advanced team permissions.
- Subscription management.

### Release 2.0 — Advanced Capabilities

Potential additions:

- Lighthouse performance monitoring.
- AI-assisted incident investigation.
- Deployment and performance correlation.
- Advanced analytics.
- Multi-region monitoring.

These releases are possible future directions, not committed delivery dates.

## 9. Scope Management

Any new feature proposed during development should be evaluated against the following questions:

1. Does it solve a problem experienced by our target users?
2. Is it necessary for the core MVP workflow?
3. Does it introduce significant infrastructure or maintenance complexity?
4. Can it be postponed without affecting the primary product value?

Features that do not directly support the MVP objectives should generally be postponed.

## 10. Final MVP Definition

DevOpsHub MVP is a multi-tenant website operations platform for web development agencies.

It enables agencies to manage clients and websites, monitor website availability, detect incidents, receive notifications and track GitHub deployments from a centralised dashboard.

The first release will prioritise reliability, security, maintainability and a focused user experience over feature quantity.
