# DevOpsHub – Project Structure

**Document:** Project Structure  
**Version:** 1.0  
**Status:** Proposed  
**Project:** DevOpsHub

## 1. Purpose

This document defines the folder structure, file organisation, naming conventions and coding practices for the DevOpsHub application.

The project will use a monorepo structure containing the frontend and backend in one Git repository.

The structure should:

- Keep frontend and backend responsibilities separate.
- Organise backend code by business feature.
- Make the application easy to maintain and extend.
- Support background workers without introducing microservices.
- Avoid unnecessary abstractions and duplicated code.

## 2. High-Level Project Structure

```text
devopshub/
│
├── apps/
│   ├── web/
│   │   └── Next.js frontend
│   │
│   └── backend/
│       └── Express API and background workers
│
├── docs/
│   ├── 01-product/
│   ├── 02-planning/
│   └── 03-technical/
│
├── docker/
│
├── .gitignore
├── docker-compose.yml
├── README.md
└── package.json
```

### Responsibilities

| Directory      | Responsibility                          |
| -------------- | --------------------------------------- |
| `apps/web`     | User interface and frontend application |
| `apps/backend` | REST API and background workers         |
| `docs`         | Product and technical documentation     |
| `docker`       | Supporting Docker configuration         |
| Root files     | Project-wide configuration and scripts  |

## 3. Frontend Structure

Technology: Next.js, React, TypeScript, Tailwind CSS and shadcn/ui.

The frontend will use the Next.js App Router.

```text
apps/web/
│
├── public/
│   ├── images/
│   └── icons/
│
├── src/
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   └── register/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx
│   │   │   ├── clients/
│   │   │   ├── websites/
│   │   │   ├── incidents/
│   │   │   ├── deployments/
│   │   │   └── settings/
│   │   │
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── clients/
│   │   ├── websites/
│   │   ├── incidents/
│   │   ├── deployments/
│   │   └── notifications/
│   │
│   ├── hooks/
│   ├── lib/
│   │   ├── api/
│   │   ├── utils.ts
│   │   └── constants.ts
│   │
│   ├── types/
│   └── styles/
│
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

### Frontend folder responsibilities

**`app/`**

Contains routes, layouts and pages using the Next.js App Router.

**`components/`**

Contains reusable UI components.

- `ui/`: shadcn/ui components.
- `layout/`: sidebar, header and navigation.
- `shared/`: reusable application-level components.

**`features/`**

Contains feature-specific frontend components, hooks and logic.

For example:

```text
features/websites/
├── components/
│   ├── website-list.tsx
│   ├── website-card.tsx
│   └── website-form.tsx
├── hooks/
└── types.ts
```

**`lib/`**

Contains shared frontend utilities and API communication logic.

**`types/`**

Contains genuinely shared frontend type definitions that do not belong to a specific feature.

## 4. Backend Structure

Technology: Node.js, Express 5, TypeScript, Prisma and PostgreSQL.

The backend will follow a feature-based modular structure.

```text
apps/backend/
│
├── src/
│   │
│   ├── app.ts
│   ├── server.ts
│   │
│   ├── config/
│   │   ├── env.ts
│   │   └── app.config.ts
│   │
│   ├── database/
│   │   └── prisma.ts
│   │
│   ├── middleware/
│   │   ├── authenticate.ts
│   │   ├── authorize.ts
│   │   ├── error-handler.ts
│   │   └── validate.ts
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
│   ├── schema.prisma
│   └── migrations/
│
├── tests/
│   ├── integration/
│   └── helpers/
│
├── .env.example
├── Dockerfile
├── package.json
└── tsconfig.json
```

## 5. Backend Feature Module Structure

Each backend feature will contain its own routes, controllers, services, validation and types where needed.

Example: Websites module.

```text
modules/websites/
│
├── websites.routes.ts
├── websites.controller.ts
├── websites.service.ts
├── websites.validation.ts
└── websites.types.ts
```

### Responsibilities

| File       | Responsibility                             |
| ---------- | ------------------------------------------ |
| Routes     | Defines API endpoints                      |
| Controller | Handles HTTP requests and responses        |
| Service    | Contains business logic                    |
| Validation | Validates request data using Zod           |
| Types      | Contains feature-specific TypeScript types |

### Example request flow

```text
HTTP Request
     |
     v
Websites Route
     |
     v
Validation Middleware
     |
     v
Websites Controller
     |
     v
Websites Service
     |
     v
Prisma Database
     |
     v
HTTP Response
```

Controllers should remain lightweight. Business rules and database operations should generally live in services.

Not every module needs every file. Add files when the feature actually requires them.

## 6. Background Workers

DevOpsHub requires background processing for website monitoring and notifications.

These workers will share the backend codebase but run independently from the Express API.

### Monitoring Worker

```text
workers/monitoring.worker.ts
```

Responsibilities:

- Process scheduled monitoring jobs.
- Send HTTP requests to registered websites.
- Record monitoring results.
- Detect consecutive failures.
- Create incidents when failure thresholds are reached.
- Detect recovery and resolve incidents.

### Notification Worker

```text
workers/notification.worker.ts
```

Responsibilities:

- Process notification jobs.
- Send email notifications.
- Create in-app notifications.
- Handle notification failures and retries.

### Process execution

The backend will support three processes:

| Process             | Responsibility          |
| ------------------- | ----------------------- |
| API                 | Handles HTTP requests   |
| Monitoring worker   | Executes website checks |
| Notification worker | Processes notifications |

Example development commands:

```bash
npm run dev
npm run worker:monitoring
npm run worker:notifications
```

All three processes use the same backend source code and configuration.

## 7. Database Structure

Database-related files will be maintained inside:

```text
apps/backend/prisma/
```

Files:

```text
prisma/
├── schema.prisma
└── migrations/
```

**`schema.prisma`**

Defines database models, relationships, enums and indexes.

**`migrations/`**

Stores database migration history generated by Prisma.

The Prisma schema will be created after the ERD has been reviewed and finalised.

## 8. Environment Configuration

Each application will have its own environment configuration.

Example:

**Frontend – `apps/web/.env.example`**

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

**Backend – `apps/backend/.env.example`**

```env
PORT=4000
NODE_ENV=development

DATABASE_URL=

REDIS_URL=

SESSION_SECRET=

GITHUB_APP_ID=
GITHUB_PRIVATE_KEY=
GITHUB_WEBHOOK_SECRET=

EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASSWORD=
EMAIL_FROM=
```

Actual secrets must never be committed to Git.

The backend will validate required environment variables during application startup.

## 9. Naming Conventions

| Item             | Convention       | Example              |
| ---------------- | ---------------- | -------------------- |
| Folders          | kebab-case       | `monitoring/`        |
| TypeScript files | kebab-case       | `website.service.ts` |
| React components | PascalCase       | `WebsiteCard`        |
| Variables        | camelCase        | `websiteId`          |
| Functions        | camelCase        | `createWebsite()`    |
| Classes          | PascalCase       | `MonitoringService`  |
| Constants        | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT`    |
| Database tables  | snake_case       | `monitor_checks`     |
| Database columns | snake_case       | `created_at`         |

## 10. Testing Structure

Testing will use Vitest and Supertest.

Backend tests:

```text
apps/backend/tests/
├── integration/
│   ├── auth.test.ts
│   ├── websites.test.ts
│   └── incidents.test.ts
│
└── helpers/
```

Feature-specific unit tests can also be placed alongside their source files when useful.

Testing priorities:

- Authentication and authorization.
- Organisation-level data isolation.
- Website creation and management.
- Monitoring failure and recovery logic.
- Incident creation and resolution.
- GitHub webhook processing.
- Notification processing.

## 11. Docker Configuration

Docker will provide a consistent local development environment.

The root `docker-compose.yml` will manage supporting services such as:

- PostgreSQL.
- Redis.

The frontend, backend API and workers can initially run using their local development commands.

Production deployment configuration can be added when the hosting environment is selected.

## 12. Architectural Guidelines

The following principles should guide development:

1. Keep frontend and backend responsibilities separate.
2. Organise backend modules by business feature.
3. Keep controllers lightweight.
4. Put business logic in services.
5. Validate incoming API data using Zod.
6. Use Prisma for database access.
7. Keep tenant-owned data scoped to the authenticated organisation.
8. Do not expose secrets in frontend code.
9. Reuse existing components and utilities instead of creating unnecessary abstractions.
10. Avoid microservices and unnecessary infrastructure for the MVP.

## 13. Future Considerations

The project structure can evolve when the application grows.

Potential future additions include:

- Shared packages for frontend and backend types.
- Dedicated end-to-end tests.
- CI/CD configuration.
- Production deployment infrastructure.
- Additional background workers.

These should only be introduced when there is a practical need.

## 14. Summary

DevOpsHub will use a single Git repository with two main applications:

- `apps/web`: Next.js frontend.
- `apps/backend`: Express API and background workers.

The backend will follow a feature-based modular structure. PostgreSQL and Redis will support persistent data and background processing.

This structure provides a maintainable foundation without introducing unnecessary architectural complexity.
