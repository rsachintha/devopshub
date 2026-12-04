# DevOpsHub - Product Overview

**Document status:** Initial draft  
**Version:** 1.0  
**Last updated:** 1 December 2026

## 1. Product Introduction

DevOpsHub is a website operations management platform designed for web development agencies.

It provides a centralised workspace where agencies can manage their clients' websites, monitor website availability, track incidents and view deployment activity from GitHub.

The platform aims to simplify website operations by bringing essential information from different tools into one dashboard.

DevOpsHub will complement existing development and hosting tools rather than replace them.

## 2. Product Vision

To become a central operations platform that helps web development agencies monitor, manage and maintain their clients' websites more efficiently.

DevOpsHub aims to give agency teams better visibility into website health, downtime and deployment activity without requiring them to switch between multiple tools.

## 3. Problem Statement

Web development agencies often manage multiple websites across different clients.

Information about website availability, deployments and technical issues is usually spread across different platforms, including:

- Hosting provider dashboards
- GitHub repositories and deployment workflows
- Website monitoring services
- Communication tools
- Spreadsheets and internal records

This creates several operational challenges:

- Agencies lack a centralised overview of all managed websites.
- Website downtime may go unnoticed until someone reports it.
- Investigating when an outage started and how long it lasted can be difficult.
- Deployment history and website health information are disconnected.
- Development teams need to check multiple platforms to understand recent website activity.

Agencies need a simpler way to oversee the operational health of their clients' websites.

## 4. Proposed Solution

DevOpsHub will provide a centralised platform for managing website operations.

The platform will allow agencies to:

1. Create an organisation and manage team members.
2. Register clients and associate their websites.
3. Configure production and staging environments.
4. Automatically monitor website availability.
5. Detect website outages and recoveries.
6. Manage incidents and notify team members.
7. Connect GitHub repositories and track deployment activity.
8. View website health and operational activity through a dashboard.

The initial product will focus on these essential capabilities without introducing unnecessary infrastructure management or automation features.

## 5. Target Users

### Primary Target Audience

Small and medium-sized web development agencies managing multiple client websites.

### User Roles

**Agency Owner**

- Oversees the organisation.
- Views the overall health of managed websites.
- Manages organisation settings and team access.
- Monitors operational activity.

**Agency Administrator**

- Manages clients and websites.
- Configures website environments and monitoring.
- Manages GitHub integrations.
- Invites team members.

**Developer / Team Member**

- Views website health and monitoring history.
- Investigates and acknowledges incidents.
- Reviews deployment activity.
- Receives operational notifications.

For the MVP, organisation permissions will use two basic roles:

- Owner/Admin
- Member

More granular permissions may be introduced if required in the future.

## 6. Core Product Modules

### 6.1 Dashboard

Provides an overview of the organisation's website operations.

Key features:

- Total number of managed websites.
- Online and offline website counts.
- Average uptime.
- Active incident count.
- Recent incidents.
- Recent deployments.
- Recent operational activity.

### 6.2 Client and Website Management

Allows agencies to organise and manage their clients' websites.

Key features:

- Create, edit and archive clients.
- Register and manage websites.
- Associate websites with clients.
- Configure production and staging environments.
- View individual website details.

### 6.3 Website Monitoring

Automatically checks whether registered websites are accessible.

Key features:

- HTTP/HTTPS availability checks.
- Five-minute default monitoring interval.
- Configurable request timeout.
- HTTP response status tracking.
- Response-time tracking.
- Monitoring history.
- Automatic outage and recovery detection.

### 6.4 Incident Management

Records and manages website availability issues.

Key features:

- Automatic incident creation.
- Active and resolved incident statuses.
- Incident start and recovery timestamps.
- Incident duration tracking.
- Incident acknowledgement.
- Internal incident notes.
- Incident history.

### 6.5 GitHub Deployment Tracking

Connects GitHub repositories to managed website environments to display deployment activity.

Key features:

- GitHub App integration.
- Repository association.
- Deployment status tracking.
- Commit message and commit SHA.
- Branch information.
- Deployment timestamps.
- Deployment history.

DevOpsHub will track deployments only. It will not trigger, execute or manage deployments.

### 6.6 Notifications

Keeps agency team members informed about important operational events.

Key features:

- Website outage notifications.
- Website recovery notifications.
- In-app notification centre.
- Email notifications.
- Mark notifications as read.

## 7. Core Product Workflow

The primary workflow of DevOpsHub is:

1. An agency owner registers an account.
2. The owner creates an organisation.
3. The organisation administrator invites team members.
4. The agency creates client records.
5. The agency registers client websites.
6. Production and staging environments are configured.
7. Website monitoring is enabled.
8. DevOpsHub periodically checks website availability.
9. When an outage is confirmed, an incident is created.
10. Relevant team members receive notifications.
11. When the website recovers, the incident is automatically resolved.
12. GitHub deployment events are recorded and displayed alongside website activity.

## 8. MVP Goals

The first release should successfully demonstrate the following capabilities:

- Secure user authentication.
- Organisation and team management.
- Organisation-level data isolation.
- Client and website management.
- Production and staging environment management.
- Automated website monitoring.
- Monitoring history and response-time tracking.
- Automatic incident detection and recovery.
- In-app and email notifications.
- GitHub deployment tracking.
- An operational dashboard.

The MVP should be reliable, secure, easy to use.

## 9. Features Outside the MVP Scope

The following features will not be included in the initial release.

| Feature                       | Reason                                      |
| ----------------------------- | ------------------------------------------- |
| Automated deployments         | Initial release focuses on tracking only    |
| AI assistant                  | Not essential to the core product           |
| Client-facing portal          | Agency internal operations are the priority |
| Subscription billing          | Commercialisation can be addressed later    |
| White-label reporting         | Not essential for initial validation        |
| PDF reports                   | Can be introduced in a later release        |
| SSL certificate monitoring    | Future enhancement                          |
| Domain expiry monitoring      | Future enhancement                          |
| DNS monitoring                | Not part of the initial scope               |
| Multi-region monitoring       | Adds infrastructure complexity              |
| Lighthouse performance audits | Separate performance-monitoring capability  |
| Kubernetes                    | Not required for the initial architecture   |
| Microservices                 | A modular monolith is sufficient            |

## 10. Key Product and Technical Decisions

The following decisions define the initial direction of the project.

| Area                        | Decision                         |
| --------------------------- | -------------------------------- |
| Product type                | SaaS website operations platform |
| Target audience             | Web development agencies         |
| Organisation structure      | Multi-tenant                     |
| Frontend                    | Next.js with TypeScript          |
| Backend                     | NestJS                           |
| Database                    | PostgreSQL                       |
| ORM                         | Prisma                           |
| Background jobs             | BullMQ with Redis                |
| Containerisation            | Docker                           |
| API architecture            | REST API                         |
| Backend architecture        | Modular monolith                 |
| Monitoring method           | HTTP requests                    |
| Default monitoring interval | 5 minutes                        |
| Default failure threshold   | 3 consecutive failures           |
| Default recovery threshold  | 2 consecutive successes          |
| Deployment integration      | GitHub App                       |
| Deployment functionality    | Tracking only                    |

## 11. Future Product Direction

After the MVP is completed and validated, DevOpsHub may be extended with additional capabilities.

Potential future enhancements include:

- SSL certificate expiry monitoring.
- Domain expiry monitoring.
- Website performance monitoring.
- Lighthouse audit history.
- Client-facing dashboards.
- Automated client reports.
- White-label functionality.
- Subscription plans and billing.
- AI-assisted incident investigation.
- Deployment and monitoring analytics.

These features will be prioritised based on customer feedback, product usage and business requirements.

## 12. Product Success Criteria

The initial product will be considered successful when an agency can:

1. Create an organisation and invite its team.
2. Manage multiple clients and their websites.
3. Monitor website availability automatically.
4. Identify outages without manually checking websites.
5. Review incident history and outage duration.
6. Receive notifications about outages and recoveries.
7. View GitHub deployment activity associated with websites.
8. Understand the overall health of its managed websites from one dashboard.

The primary objective is to deliver a focused and reliable website operations platform that solves a genuine problem for development agencies.
