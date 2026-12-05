# Contributing and Git Workflow

1. Keep `main` (or the agreed integration branch) deployable.
2. Create a short-lived branch such as `feature/notifications` or `fix/booking-conflict`.
3. Keep each pull request focused and explain its purpose, tests and screenshots where relevant.
4. Request at least one teammate review before merging.
5. Resolve conflicts with the authors of the affected code where practical.
6. Run API tests/build and frontend build before requesting review.
7. Never commit `.env`, credentials, database dumps or generated build output.
8. Use descriptive commits that explain the change.
9. Update documentation and migrations whenever the data model or API changes.

Suggested pull request checklist:
- [ ] Scope is focused and acceptance criteria are met.
- [ ] DTO validation and authorization are applied.
- [ ] Tests cover new behavior and important failure cases.
- [ ] Database migration is committed when schema changes.
- [ ] Documentation and screenshots are updated.
- [ ] No secrets or unrelated files are included.
