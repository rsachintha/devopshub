# DevOpsHub - Target Users

**Document status:** Initial draft  
**Version:** 1.0  
**Last updated:** 1 December 2026

## 1. Overview

DevOpsHub is primarily designed for small and medium-sized web development agencies that manage multiple websites for different clients.

The platform will support agency owners, administrators and developers who need visibility into website availability, incidents and deployment activity.

The initial release will focus on agency internal operations rather than providing direct access to clients.

## 2. Primary Target Audience

### Web Development Agencies

Agencies that design, develop and maintain websites for multiple clients.

Typical characteristics:

- Manage multiple client websites.
- Work with different hosting providers.
- Use GitHub or similar platforms for source-code management.
- Maintain production and staging environments.
- Have developers responsible for ongoing website maintenance.
- Need to identify website outages and operational issues.

The initial target is small and medium-sized agencies rather than large enterprises with complex infrastructure requirements.

## 3. User Roles

For the MVP, DevOpsHub will support two organisation-level roles.

### 3.1 Owner / Admin

The Owner/Admin manages the agency workspace and its operational configuration.

**Responsibilities:**

- Manage organisation settings.
- Invite and manage team members.
- Create and manage clients.
- Register and manage websites.
- Configure website environments.
- Enable and configure monitoring.
- Connect GitHub integrations.
- View all organisation operational information.

**Main goals:**

- Maintain visibility across all managed websites.
- Organise client websites.
- Ensure monitoring is configured correctly.
- Manage team access.
- Understand the overall operational health of the agency.

### 3.2 Member

Members are developers or other agency team members who use DevOpsHub to monitor website operations.

**Responsibilities:**

- View registered websites.
- Review website availability and monitoring history.
- Investigate active incidents.
- Acknowledge incidents.
- Review deployment history.
- Receive operational notifications.

**Main goals:**

- Identify website availability issues quickly.
- Understand when an incident started and recovered.
- Review recent deployments during investigations.
- Keep track of operational activity.

Members will not have access to organisation administration or sensitive integration settings in the initial permission model.

## 4. User Personas

The following personas represent typical users the product is intended to support. They are illustrative profiles, not actual customer research.

### Persona 1 — Agency Owner

**Role:** Owner of a small web development agency.

**Responsibilities:**

- Oversees client relationships.
- Manages the agency team.
- Ensures websites remain operational.
- Reviews ongoing maintenance activities.

**Pain points:**

- Has limited visibility across all managed websites.
- Relies on team members to report website issues.
- Needs to check multiple platforms to understand operational status.

**Needs from DevOpsHub:**

- Organisation-wide website overview.
- Active incident visibility.
- Recent deployment activity.
- Simple team and client management.

### Persona 2 — Agency Administrator

**Role:** Technical lead or agency administrator.

**Responsibilities:**

- Maintains client and website records.
- Configures website monitoring.
- Manages team access and integrations.

**Pain points:**

- Managing website information across multiple tools.
- Manually maintaining website monitoring configurations.
- Keeping operational information organised.

**Needs from DevOpsHub:**

- Client and website management.
- Environment configuration.
- Monitoring configuration.
- GitHub integration management.

### Persona 3 — Developer

**Role:** Frontend, backend or full-stack developer responsible for client websites.

**Responsibilities:**

- Develops and maintains websites.
- Investigates technical issues.
- Reviews deployment activity.
- Responds to website incidents.

**Pain points:**

- Discovering outages late.
- Finding the start and duration of an issue.
- Checking different platforms to review recent deployments and website health.

**Needs from DevOpsHub:**

- Website health status.
- Monitoring history and response times.
- Incident details and recovery information.
- Deployment history.
- Notifications about important events.

## 5. User Needs Summary

| User          | Primary needs                | Important features                                        |
| ------------- | ---------------------------- | --------------------------------------------------------- |
| Agency Owner  | Organisation-wide visibility | Dashboard, incidents, deployments                         |
| Administrator | Manage agency operations     | Clients, websites, monitoring, integrations               |
| Developer     | Investigate website issues   | Monitoring history, incidents, deployments, notifications |

## 6. Organisation and User Structure

DevOpsHub will use a multi-tenant organisation model.

An organisation represents an agency workspace. Users join an organisation through memberships.

A user may belong to more than one organisation.

Example:

**Organisation A — Web Development Agency**

- Owner/Admin
- Administrator
- Developer 1
- Developer 2

**Organisation B — Independent Development Agency**

- Owner/Admin
- Developer 3

Each organisation manages its own:

- Clients
- Websites
- Environments
- Monitoring configurations
- Incidents
- GitHub integrations
- Deployments
- Notifications

Users must only be able to access information belonging to organisations where they have an active membership and appropriate permissions.

## 7. MVP Permission Model

| Capability                   | Owner/Admin | Member |
| ---------------------------- | ----------: | -----: |
| View dashboard               |         Yes |    Yes |
| View clients                 |         Yes |    Yes |
| Create and edit clients      |         Yes |     No |
| Manage websites              |         Yes |     No |
| Configure environments       |         Yes |     No |
| Configure monitoring         |         Yes |     No |
| View monitoring history      |         Yes |    Yes |
| View incidents               |         Yes |    Yes |
| Acknowledge incidents        |         Yes |    Yes |
| Add incident notes           |         Yes |    Yes |
| View deployments             |         Yes |    Yes |
| Manage GitHub integration    |         Yes |     No |
| Invite team members          |         Yes |     No |
| Manage organisation settings |         Yes |     No |

The organisation owner should retain administrative access. Members should not be able to promote themselves or change their own permissions.

## 8. Out-of-Scope Users for the MVP

The following user groups are not primary targets for the first release:

### Agency Clients

Clients will not have their own login or client-facing dashboard initially.

### Hosting Administrators

DevOpsHub will not initially provide server administration, infrastructure configuration or hosting management.

### Enterprise DevOps Teams

The first release will not target organisations requiring complex deployment orchestration, multi-region monitoring, advanced permissions or enterprise integrations.

## 9. Future User Expansion

Depending on customer feedback, future releases may support:

- Client users with read-only website dashboards.
- Dedicated incident responders.
- Custom organisation roles and permissions.
- External stakeholders receiving selected reports.
- Larger agencies with multiple teams and more advanced access controls.

These roles and capabilities should only be introduced when there is a validated requirement.

## 10. Summary

The initial DevOpsHub user model is intentionally simple.

The product will serve web development agencies through organisation-based workspaces with two primary permission levels: Owner/Admin and Member.

This provides enough structure to support agency operations without introducing unnecessary role complexity during the MVP.
