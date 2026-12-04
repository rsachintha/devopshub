# DevOpsHub – System Architecture

**Document:** System Architecture  
**Version:** 1.1  
**Status:** Updated – Initial Architecture Baseline  
**Project:** DevOpsHub – Website Operations Platform for Development Agencies

---

## 1. Overview

DevOpsHub will use a modular monolithic architecture built with Node.js, Express and TypeScript, with separate background worker processes for automated monitoring and notifications.

The application consists of:

- A frontend application built with Next.js and React.
- A backend REST API built with Node.js, Express and TypeScript.
- A PostgreSQL database for persistent application data.
- Prisma ORM for database access.
- Redis for background job queue storage.
- BullMQ for managing background jobs.
- Separate Node.js worker processes for monitoring and notifications.
- External integrations such as GitHub and an email delivery provider.

The frontend and backend will be separate applications. The backend API and background workers will share the same backend codebase and business modules.

### Architecture principles

1. Keep the initial architecture simple.
2. Use feature-based modules to organise backend functionality.
3. Maintain strict organisation-level data isolation.
4. Use background processing for tasks that should not block API requests.
5. Avoid microservices until there is a genuine need.
6. Keep external integrations isolated from core business logic.
7. Use TypeScript throughout the frontend and backend.

---

## 2. High-Level Architecture

```mermaid
flowchart TB
    User["Agency User"]

    subgraph Frontend["Frontend Application"]
        Next["Next.js + React + TypeScript"]
    end

    subgraph Backend["Backend Application"]
        API["Node.js + Express REST API"]
        Middleware["Authentication, Validation & Error Handling"]
        Modules["Business Modules"]
    end

    subgraph Background["Background Processing"]
        Redis["Redis"]
        Queue["BullMQ Job Queues"]
        Worker["Node.js Monitoring Worker"]
        NotificationWorker["Notification Worker"]
    end

    DB[("PostgreSQL Database")]

    subgraph External["External Services"]
        Websites["Client Websites"]
        GitHub["GitHub"]
        Email["Email Provider"]
    end

    User --> Next
    Next --> API
    API --> Middleware
    Middleware --> Modules
    Modules --> DB
    API --> Redis
    Redis --> Queue
    Queue --> Worker
    Queue --> NotificationWorker
    Worker --> Websites
    Worker --> DB
    NotificationWorker --> Email
    NotificationWorker --> DB
    GitHub --> API
```

### Architecture explanation

- **Next.js:** Provides the user interface and communicates with the backend API.
- **Node.js:** Runs the backend application and background workers.
- **Express:** Handles HTTP requests, routing and middleware.
- **TypeScript:** Provides static typing and better maintainability.
- **PostgreSQL:** Stores application data.
- **Prisma:** Provides type-safe database access.
- **Redis:** Stores background job queue data.
- **BullMQ:** Manages scheduled and queued background jobs.
- **Monitoring Worker:** Performs scheduled website health checks.
- **Notification Worker:** Processes notification and email jobs.
- **GitHub:** Sends deployment-related webhook events.
- **Email Provider:** Delivers email notifications.

---

## 3. Technology Stack

| Layer             | Technology         | Responsibility                     |
| ----------------- | ------------------ | ---------------------------------- |
| Frontend          | Next.js            | Frontend application               |
| UI                | React              | User interface components          |
| Language          | TypeScript         | Type safety                        |
| Styling           | Tailwind CSS       | Styling                            |
| UI Components     | shadcn/ui          | Reusable interface components      |
| Backend Runtime   | Node.js            | Backend execution environment      |
| Backend Framework | Express 5          | REST API and HTTP handling         |
| API               | REST               | Frontend/backend communication     |
| Validation        | Zod                | Request data validation            |
| Database          | PostgreSQL         | Persistent data storage            |
| ORM               | Prisma             | Database access and migrations     |
| Background Jobs   | BullMQ             | Job scheduling and processing      |
| Queue Storage     | Redis              | Background queue storage           |
| Testing           | Vitest + Supertest | Unit and API testing               |
| Containerisation  | Docker             | Application containers             |
| Local Environment | Docker Compose     | Running services locally           |
| Integration       | GitHub App         | Repository and deployment tracking |

### Why these technologies?

**Next.js**

Provides a structured React application with routing, layouts and server-side capabilities.

**Node.js**

Allows us to build the backend using JavaScript and TypeScript, keeping the frontend and backend within the same language ecosystem.

**Express 5**

Provides a lightweight framework for building REST APIs. We will establish our own modular structure and application conventions rather than relying on a heavily opinionated framework.

**TypeScript**

Provides static typing, better editor support and improved maintainability.

**PostgreSQL**

A relational database suitable for managing organisations, clients, websites, environments, monitors and incidents.

**Prisma**

Provides type-safe database queries, schema management and migrations.

**Redis and BullMQ**

Allow scheduled monitoring checks and notifications to run independently of API requests.

**Docker Compose**

Allows the required services to run together in a consistent local development environment.

---

## 4. Application Responsibilities

### 4.1 Frontend – Next.js

The frontend is responsible for everything the agency user interacts with.

Main responsibilities:

- User registration and login.
- Organisation dashboard.
- Client management.
- Website and environment management.
- Monitoring status and history.
- Incident management.
- Deployment history.
- Notifications and settings.
- Team member management.

The frontend communicates with Express through REST API endpoints.

The frontend must not connect directly to PostgreSQL or Redis.

### 4.2 Backend – Node.js + Express

The backend handles application logic and provides the REST API.

Main responsibilities:

- Authentication and authorisation.
- Request validation.
- Organisation-level access control.
- Business logic.
- Database operations.
- GitHub webhook handling.
- Background job scheduling.
- Notification management.
- API error handling.

### Proposed backend modules

| Module        | Responsibility                                    |
| ------------- | ------------------------------------------------- |
| Auth          | Registration, login and session management        |
| Users         | User profile management                           |
| Organizations | Organisation management                           |
| Memberships   | Organisation membership and roles                 |
| Invitations   | Team invitations                                  |
| Clients       | Client management                                 |
| Websites      | Website management                                |
| Environments  | Production and staging environments               |
| Monitoring    | Monitor configuration and monitoring history      |
| Incidents     | Incident creation, acknowledgement and resolution |
| Deployments   | Deployment history                                |
| Integrations  | External service integrations                     |
| Notifications | In-app and email notifications                    |
| Dashboard     | Aggregated dashboard information                  |

Each module should own its relevant business logic.

Modules should communicate through clearly defined service interfaces rather than directly accessing another module's internal implementation.

### 4.3 Database – PostgreSQL

PostgreSQL is the primary persistent storage system.

It stores:

- User accounts.
- Organisations and memberships.
- Invitations.
- Clients and websites.
- Website environments.
- Monitoring configurations.
- Monitoring check results.
- Incidents and incident notes.
- GitHub integrations and repository connections.
- Deployment records.
- Notifications.
- Webhook processing records.

Prisma will be used as the ORM.

The Express API and background workers will access PostgreSQL through the shared Prisma database layer.

### 4.4 Background Workers

Background workers are responsible for tasks that run independently of user requests.

The initial implementation will have two worker types.

**Monitoring Worker**

- Processes scheduled website health checks.
- Sends HTTP requests to registered websites.
- Records monitoring results.
- Detects consecutive failures.
- Creates incidents.
- Detects website recovery.
- Resolves incidents.
- Triggers notification jobs.

**Notification Worker**

- Processes notification jobs.
- Sends email notifications through the configured provider.
- Updates notification delivery status.
- Handles retry attempts for temporary delivery failures.

Both workers will use the same backend codebase and shared business services as the Express API.

They will run as separate Node.js processes.

---

## 5. Backend Architecture

We will use a modular monolith rather than microservices.

### What does modular monolith mean?

The backend is one application containing multiple logically separated modules.

For example:

- Auth module.
- Website module.
- Monitoring module.
- Incident module.
- Deployment module.

These modules share the same application codebase and database but have clearly defined responsibilities.

The API and background workers can run as separate processes using this same backend application.

### Proposed backend folder structure

```text
backend/
├── src/
│   ├── app.ts
│   ├── server.ts
│   ├── index.ts
│   │
│   ├── config/
│   │   ├── env.ts
│   │   └── app.config.ts
│   │
│   ├── database/
│   │   └── prisma.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── validation.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── not-found.middleware.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── organizations/
│   │   ├── memberships/
│   │   ├── invitations/
│   │   ├── clients/
│   │   ├── websites/
│   │   ├── environments/
│   │   ├── monitoring/
│   │   ├── incidents/
│   │   ├── deployments/
│   │   ├── integrations/
│   │   ├── notifications/
│   │   └── dashboard/
│   │
│   ├── queues/
│   │   ├── queue.connection.ts
│   │   ├── monitoring.queue.ts
│   │   └── notification.queue.ts
│   │
│   ├── workers/
│   │   ├── monitoring.worker.ts
│   │   └── notification.worker.ts
│   │
│   ├── common/
│   └── utils/
│
├── prisma/
│   └── schema.prisma
│
├── tests/
├── Dockerfile
├── package.json
└── tsconfig.json
```

### Feature module structure

Each business module will have its own files.

Example:

```text
websites/
├── websites.routes.ts
├── websites.controller.ts
├── websites.service.ts
├── websites.validation.ts
└── websites.types.ts
```

Responsibilities:

- **Routes:** Define HTTP endpoints.
- **Controllers:** Handle incoming requests and responses.
- **Services:** Contain business logic.
- **Validation:** Validate incoming request data.
- **Types:** Define module-specific TypeScript types.

This structure keeps the application organised without unnecessary abstraction.

---

## 6. Frontend and Backend Communication

The frontend will communicate with the backend through REST APIs.

Initial API prefix:

```text
/api/v1
```

Example endpoints:

| Method | Endpoint              | Purpose                  |
| ------ | --------------------- | ------------------------ |
| POST   | /api/v1/auth/register | Register account         |
| POST   | /api/v1/auth/login    | Login                    |
| POST   | /api/v1/auth/logout   | Logout                   |
| GET    | /api/v1/users/me      | Get current user         |
| GET    | /api/v1/organizations | Get user's organisations |
| GET    | /api/v1/clients       | Get clients              |
| POST   | /api/v1/clients       | Create client            |
| GET    | /api/v1/websites      | Get websites             |
| POST   | /api/v1/websites      | Register website         |
| GET    | /api/v1/incidents     | Get incidents            |
| GET    | /api/v1/deployments   | Get deployments          |
| GET    | /api/v1/notifications | Get notifications        |

Authentication and organisation membership must be verified before accessing protected resources.

The API will return consistent JSON responses and appropriate HTTP status codes.

---

## 7. Website Monitoring Architecture

Website monitoring is one of the most important parts of DevOpsHub.

Monitoring will be handled by background jobs rather than API requests.

### Monitoring workflow

```mermaid
flowchart TD
    A["Website Monitor Created"] --> B["Schedule Monitoring Job"]
    B --> C["BullMQ Queue"]
    C --> D["Monitoring Worker"]
    D --> E["Send HTTP GET Request"]
    E --> F["Record Check Result"]
    F --> G{"Successful Response?"}

    G -->|Yes| H["Reset Failure Counter"]
    G -->|No| I["Increase Failure Counter"]

    I --> J{"3 Consecutive Failures?"}
    J -->|No| B
    J -->|Yes| K["Create Incident"]

    H --> L{"Existing Open Incident?"}
    L -->|No| B
    L -->|Yes| M{"2 Consecutive Successes?"}
    M -->|No| B
    M -->|Yes| N["Resolve Incident"]

    K --> O["Trigger Notification"]
    N --> O
    O --> B
```

### Initial monitoring configuration

| Setting                | Initial value                              |
| ---------------------- | ------------------------------------------ |
| Monitoring method      | HTTP GET                                   |
| Monitoring interval    | 5 minutes                                  |
| Request timeout        | 10 seconds                                 |
| Failure threshold      | 3 consecutive failures                     |
| Recovery threshold     | 2 consecutive successful checks            |
| Successful HTTP status | 200–399, subject to safe redirect handling |
| Monitoring region      | One region initially                       |

### Monitoring process

1. A user registers a website and enables monitoring.
2. The system schedules a monitoring job.
3. BullMQ makes the job available to the worker.
4. The worker sends an HTTP GET request.
5. The response status, response time and result are recorded.
6. The system evaluates the failure or recovery threshold.
7. If the failure threshold is reached, an incident is created.
8. When recovery is confirmed, the incident is resolved.
9. Relevant notification jobs are generated.

The incident start time should represent the first failure in the consecutive failure sequence, not the time when the third failure is processed.

Only one unresolved incident should exist per monitor.

Monitoring must also include SSRF protection, DNS validation, redirect validation, timeouts and response size limits.

---

## 8. Incident Management Architecture

Incidents are created automatically when monitoring detects a confirmed outage.

### Incident lifecycle

```mermaid
stateDiagram-v2
    [*] --> Open
    Open --> Acknowledged
    Acknowledged --> Resolved
    Open --> Resolved
    Resolved --> [*]
```

### Incident information

Each incident should store:

- Associated monitor.
- Incident status.
- Start time.
- Acknowledgement time.
- Resolution time.
- Duration.
- Relevant monitoring check information.

Users should also be able to add internal notes.

An incident can be acknowledged by an authorised organisation member. Recovery is determined automatically by the monitoring system.

---

## 9. GitHub Integration Architecture

DevOpsHub will use a GitHub App to receive deployment-related events.

The MVP will track deployments only. It will not deploy applications or control CI/CD pipelines.

### GitHub integration workflow

```mermaid
flowchart TD
    A["Agency Connects GitHub App"] --> B["Select Repository"]
    B --> C["Associate Repository with Environment"]
    C --> D["GitHub Deployment Event"]
    D --> E["Express Webhook Endpoint"]
    E --> F["Verify Webhook Signature"]
    F --> G["Check Event Idempotency"]
    G --> H["Process Deployment Event"]
    H --> I["Store Deployment in PostgreSQL"]
    I --> J["Display Deployment in Dashboard"]
```

### Deployment information

The application should capture:

- GitHub repository.
- Branch.
- Commit SHA.
- Commit message, when available.
- Deployment environment.
- Deployment status.
- Deployment timestamp.
- External deployment identifier.

### Important considerations

- A Git push does not automatically mean a deployment occurred.
- Deployment records should be created from supported deployment-related events.
- Webhook signatures must be verified.
- Duplicate webhook events must not create duplicate deployment records.
- Repository connections must be associated with the correct organisation and environment.

---

## 10. Notification Architecture

Notifications will be generated when important events occur.

Initial notification events:

- Website outage detected.
- Website recovered.
- Incident created.
- Incident resolved.
- Relevant GitHub deployment event received.

### Notification workflow

```mermaid
flowchart TD
    A["Application Event"] --> B["Notification Service"]
    B --> C["Create Notification Record"]
    C --> D["Notification Queue"]
    D --> E["Notification Worker"]
    E --> F["Email Provider"]
    C --> G["In-App Notifications"]
```

The notification service will create an in-app notification record and queue an email notification where appropriate.

Notification processing should be asynchronous so that an email provider outage does not block monitoring or API requests.

Repeated outage notifications should be suppressed while the same incident remains open.

---

## 11. Multi-Tenant Architecture and Security

DevOpsHub is designed for multiple agencies using the same application.

Each organisation must only access its own data.

### Organisation-level data isolation

```text
DevOpsHub
│
├── Organisation A
│   ├── Members
│   ├── Clients
│   ├── Websites
│   ├── Monitoring
│   └── Incidents
│
└── Organisation B
    ├── Members
    ├── Clients
    ├── Websites
    ├── Monitoring
    └── Incidents
```

Both organisations share the same PostgreSQL database, but their records must remain isolated through organisation-level authorisation and query scoping.

### Security requirements

- Authenticate users before accessing protected resources.
- Verify organisation membership on every organisation-scoped request.
- Apply role-based permissions.
- Never trust an organisation ID supplied by the frontend without verifying membership.
- Validate all incoming request data.
- Hash passwords using Argon2id.
- Protect authentication sessions and refresh tokens.
- Encrypt sensitive integration credentials.
- Verify GitHub webhook signatures.
- Rate-limit sensitive API endpoints.
- Do not expose PostgreSQL or Redis publicly.

### Monitoring-specific security

Since users can register arbitrary website URLs, the monitoring worker must be protected against Server-Side Request Forgery (SSRF).

It must:

- Allow only HTTP and HTTPS URLs.
- Block loopback, private and link-local IP addresses.
- Validate DNS resolution and redirect destinations.
- Protect against DNS rebinding.
- Apply request timeouts and response size limits.
- Avoid forwarding internal credentials to monitored websites.

---

## 12. Docker and Local Development Architecture

Docker Compose will be used to run the application's services locally.

### Initial services

| Service             | Purpose                        |
| ------------------- | ------------------------------ |
| frontend            | Next.js application            |
| api                 | Express REST API               |
| monitoring-worker   | Monitoring background worker   |
| notification-worker | Notification background worker |
| postgres            | PostgreSQL database            |
| redis               | Redis queue storage            |

### Docker Compose architecture

```mermaid
flowchart TB
    Browser["Developer Browser"]

    subgraph Docker["Docker Compose"]
        Frontend["frontend"]
        API["api"]
        MonitoringWorker["monitoring-worker"]
        NotificationWorker["notification-worker"]
        PostgreSQL[("postgres")]
        Redis[("redis")]
    end

    Browser --> Frontend
    Frontend --> API
    API --> PostgreSQL
    API --> Redis
    MonitoringWorker --> Redis
    MonitoringWorker --> PostgreSQL
    NotificationWorker --> Redis
    NotificationWorker --> PostgreSQL
```

All services will communicate through the Docker Compose network.

Only the required application ports should be exposed to the host machine. PostgreSQL and Redis should remain internal to the Docker network by default.

Docker Compose will also manage environment variables, service dependencies and persistent database storage.

---

## 13. Deployment Architecture – Initial Approach

For the initial production deployment, the application can run on a single server or suitable managed hosting environment.

The deployment will contain:

- Next.js frontend.
- Express API.
- Monitoring worker.
- Notification worker.
- PostgreSQL database.
- Redis instance.

The frontend, API and workers can be deployed as separate application processes or containers.

PostgreSQL and Redis should use persistent, appropriately secured storage.

As the product grows, the API and workers can be scaled independently without changing the overall architecture.

Managed PostgreSQL and Redis services can also replace self-hosted instances when appropriate.

---

## 14. Architectural Decisions

| Decision             | Selected approach            | Reason                                        |
| -------------------- | ---------------------------- | --------------------------------------------- |
| Backend architecture | Modular monolith             | Simple to develop and maintain                |
| Backend runtime      | Node.js                      | JavaScript/TypeScript ecosystem               |
| Backend framework    | Express 5                    | Lightweight and flexible                      |
| Language             | TypeScript                   | Maintainability and type safety               |
| Frontend             | Next.js + React              | Structured React application                  |
| Database             | PostgreSQL                   | Relational data management                    |
| ORM                  | Prisma                       | Type-safe database access                     |
| Validation           | Zod                          | Consistent request validation                 |
| Background jobs      | BullMQ + Redis               | Asynchronous task processing                  |
| Monitoring           | Separate worker process      | Independent monitoring execution              |
| API style            | REST                         | Straightforward frontend integration          |
| Deployment tracking  | GitHub App webhooks          | Official repository integration               |
| Local environment    | Docker Compose               | Consistent development environment            |
| Authentication       | Secure cookie-based sessions | Centralised authentication and access control |

---

## 15. Out of Scope for the Initial Architecture

To avoid unnecessary complexity, the initial architecture will not include:

- Microservices.
- Kubernetes.
- Multiple monitoring regions.
- Automated deployment pipelines.
- WebSocket-based real-time updates.
- Event streaming platforms.
- Dedicated analytics databases.
- AI-based incident analysis.
- Complex distributed tracing infrastructure.

These can be considered later if actual product requirements justify them.

---

## 16. Future Architecture Considerations

The architecture should allow future improvements without requiring a complete rewrite.

Possible future additions:

- Multiple monitoring regions.
- Slack and other notification integrations.
- More detailed uptime reporting.
- SSL certificate monitoring.
- Domain expiry monitoring.
- Additional Git hosting providers.
- Increased monitoring worker capacity.
- Dedicated reporting and analytics capabilities.

These are not part of the MVP implementation.

---

## 17. Summary

DevOpsHub will use a modular monolithic architecture built around Next.js, Node.js, Express and PostgreSQL.

The Express backend will contain the application's business modules. Separate Node.js worker processes will handle scheduled monitoring and background notifications using BullMQ and Redis.

GitHub webhooks will provide deployment tracking, while the notification service will handle in-app and email alerts.

The architecture prioritises simplicity, security, maintainability and the ability to scale individual workloads when required.

**This is the initial architecture baseline.** Implementation details such as exact authentication strategy, queue configuration, database indexes and hosting choices can be finalised during the relevant development stages.
