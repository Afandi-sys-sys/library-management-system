# Open Shelf — Library Management System

Open Shelf is a full-stack library management application built as a Software Engineering capstone. It supports public book discovery, patron accounts, reading lists, borrowing workflows, study-space reservations, librarian administration and in-app notifications.

## Features
- Public catalog with book details, search, genre filters and pagination.
- Patron registration and login using bcrypt password hashing and JWT authentication.
- Role-based access control for patron and librarian workflows.
- Persistent client-side reading lists.
- Borrow requests with librarian approval, issue and return lifecycle.
- Backend overdue fine calculation (default KSh 10 per overdue day).
- Study-space booking with overlap detection and transactional conflict handling.
- Librarian dashboard for borrow requests and bookings.
- In-app notification centre for borrowing and booking updates.
- PostgreSQL persistence through Prisma ORM.

## Technology stack
| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Axios |
| Backend | NestJS 12, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Authentication | Passport JWT, bcrypt |
| Validation | class-validator, class-transformer |
| Tests | Vitest, Nest testing utilities, Supertest |
| CI | GitHub Actions |

## Repository structure
```text
api/                 NestJS REST API and Prisma schema/migrations
client/              React single-page application
docs/                Requirements, architecture, test and deployment guides
.github/workflows/   API and frontend CI workflows
```

## Local setup

### 1. Clone and configure
```bash
git clone https://github.com/Afandi-sys-sys/library-management-system.git
cd library-management-system
```

Create `api/.env` from `api/.env.example` and set a PostgreSQL `DATABASE_URL` and a strong `JWT_SECRET`. Optionally set `LIBRARIAN_NAME`, `LIBRARIAN_EMAIL` and `LIBRARIAN_PASSWORD` to provision a librarian during seeding.

Create `client/.env` from `client/.env.example`. Set `VITE_API_URL=http://localhost:3000`.

### 2. Start the backend
```bash
cd api
npm ci
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```
The API listens on `http://localhost:3000` by default.

### 3. Start the frontend
In a second terminal:
```bash
cd client
npm install
npm run dev
``
Open the local Vite URL printed in the terminal.

## Tests and builds
API:
```bash
cd api
npm test
npm run test:e2e
npm run build
``
Frontend:
```bash
cd client
npm run build
``

## Main API routes
| Method | Route | Access |
|---|---|---|
| GET | `/books`, `/books/:id` | Public |
| POST | `/books` | Librarian |
| PATCH / DELETE | `/books/:id` | Librarian |
| GET / POST / PATCH / DELETE | `/genres` | Public read; librarian write |
| POST | `/auth/register`, `/auth/login` | Public |
| GET | `/users/profile` | Authenticated |
| POST / GET | `/borrow-requests`, `/borrow-requests/mine` | Authenticated patron |
| PATCH | `/borrow-requests/:id/cancel` | Owner |
| GET / PATCH | `/admin/borrow-requests` | Librarian |
| GET | `/spaces` | Public |
| POST / GET | `/bookings`, `/bookings/mine` | Authenticated |
| PATCH | `/bookings/:id/cancel` | Owner |
| GET / PATCH | `/admin/bookings` | Librarian |
| GET | `/notifications/mine`, `/notifications/unread-count` | Authenticated |
| PATCH | `/notifications/:id/read`, `/notifications/read-all` | Authenticated |

Import `docs/postman_collection.json` into Postman for API exploration. Protected endpoints require `Authorization: Bearer <token>`.

## Documentation
- [Requirements](docs/REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Entity relationship diagram](docs/ERD.md)
- [OpenAPI specification](docs/openapi.yaml)
- [Test plan](docs/TEST-PLAN.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Contribution workflow](docs/CONTRIBUTING.md)
<<<<<
## Production deployment
Deploy the API from `api/` with Prisma Client generation during build and `prisma migrate deploy` before startup. Deploy the React app from `client/` with `VITE_API_URL` pointing to the deployed API. Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). A live URL should only be added here after deployment and smoke testing.

## Security notes
- Never commit real environment files or production credentials.
- Use a strong unique JWT secret in production.
- Set `CORS_ORIGIN` to the exact deployed frontend origin.
- Use a dedicated production database and apply committed migrations.
- The reading list is browser-local; account synchronization is a future enhancement.

## Scope limitations and future work
This release does not include payment processing, external email/SMS delivery, acquisitions, SSO, multi-branch stock management or automated scheduled reminders. Notifications are in-app only. These can be implemented as later extensions.

## Academic integrity
Team members should document their actual contributions, commits, pull requests, code reviews, tests and design decisions. Do not claim deployment, test coverage or performance results that have not been verified.
