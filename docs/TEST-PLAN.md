# Test Plan

## Strategy
Use Vitest for unit tests and Supertest through Nest's testing module for end-to-end HTTP tests. Unit tests should mock Prisma to isolate business rules. E2E tests should use a disposable PostgreSQL database with committed migrations.

## Risk-based test matrix
| Risk | Test level | Expected result |
|---|---|---|
| Invalid fine calculation | Unit | Correct daily-rate calculation and zero for early/on-time return |
| Role bypass | E2E | Patron receives 403 from librarian-only route |
| Missing token | E2E | Protected route returns 401 |
| Booking overlap | Service/integration | Overlap returns 409; adjacent non-overlapping slot succeeds |
| Booking concurrency | Integration | Concurrent conflicting writes cannot both be committed |
| Patron data isolation | Unit/E2E | User cannot read or mutate another user's records |
| Notification privacy | Unit/E2E | User cannot mark another user's notification as read |
| DTO validation | E2E | Invalid and unexpected fields are rejected |
| Catalog search | Unit/E2E | Search and pagination return expected results |
| Frontend production build | CI | Vite build completes successfully |

## Commands
From `api/`:
```bash
npm test
npm run test:e2e
npm run build
```
From `client/`:
```bash
npm run build
```

## CI database
The API CI workflow starts an ephemeral PostgreSQL service, applies committed migrations with `prisma migrate deploy`, and runs unit and e2e tests. CI credentials are disposable and must never be reused in production.

## Release gate
Do not release if a build fails, a critical authorization test fails, a migration is missing, or the deployed frontend cannot reach the API. Record the CI run and manually smoke-test authentication, catalog, borrowing, booking and notifications after deployment.
