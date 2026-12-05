# Library Management System — Requirements Specification

## Purpose
Open Shelf is a full-stack library application for discovering books, managing patron borrowing activity, and reserving study spaces. This document defines the current capstone scope and acceptance criteria.

## Actors
- Guest: browse the public catalog and book details.
- Patron: register, authenticate, manage a reading list, request books, cancel eligible requests, reserve spaces, cancel eligible bookings, and view personal notifications.
- Librarian: manage catalog records and genres, process borrow requests, calculate return fines, and administer bookings.
- Administrator: future extension; the current application uses the Librarian role for privileged library operations.

## Functional requirements
| ID | Requirement | Acceptance evidence |
|---|---|---|
| FR-01 | Public catalog | Guest can list and view books |
| FR-02 | Search and pagination | Catalog supports search, genre filtering and paginated results |
| FR-03 | Genre management | Librarian can create, update and delete eligible genres |
| FR-04 | Authentication | Patron registration and login issue a signed JWT |
| FR-05 | Authorization | Protected routes reject missing/invalid tokens and disallowed roles |
| FR-06 | Reading list | Patron can add/remove books; list persists in browser storage |
| FR-07 | Borrow requests | Patron can request a book and view/cancel their own pending requests |
| FR-08 | Borrow lifecycle | Librarian can approve, issue, return or cancel eligible requests |
| FR-09 | Fine calculation | Backend calculates overdue fines at return using the configured daily rate |
| FR-10 | Study spaces | Patrons can view active spaces and create bookings |
| FR-11 | Booking conflict prevention | Overlapping confirmed bookings for one space are rejected |
| FR-12 | Booking administration | Patron manages own bookings; librarian updates booking status |
| FR-13 | Notifications | Users can view, count and mark their own notifications as read |
| FR-14 | Seed data | Database seed creates sample genres, books and optional librarian account |

## Non-functional requirements
- Security: bcrypt password hashes, JWT validation, server-side RBAC, DTO validation, environment-based secrets.
- Data integrity: relational foreign keys, unique email/ISBN/genre constraints, and transactional booking conflict checks.
- Performance: paginated catalog reads and indexes on frequently filtered workflow records.
- Usability: responsive layouts, clear loading/empty/error/success states, semantic controls and keyboard-accessible forms.
- Maintainability: modular NestJS features, typed DTOs, reusable React components and documented environment setup.
- Reliability: automated build/test checks and production migrations applied non-interactively.

## Out of scope for this capstone release
SSO, online payment processing, acquisitions/purchasing, external email/SMS delivery, multi-branch inventory, and advanced analytics are future extensions. The notification centre in this release is in-app only.
