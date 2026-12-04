# DevOpsHub

DevOpsHub is a website operations platform designed for web development agencies.

It provides a centralised workspace to manage client websites, monitor website availability, track incidents, and view GitHub deployment activity.

## Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend

- Node.js
- Express 5
- TypeScript
- Prisma ORM

### Database and Infrastructure

- PostgreSQL
- Redis
- BullMQ
- Docker

### Integrations

- GitHub App

## Project Structure

```text
opscore/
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

## Documentation

Project documentation is maintained in the `docs/` directory.

## Development Status

Currently in the initial project setup and implementation planning stage.
