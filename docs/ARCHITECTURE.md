# System Architecture

## Architecture style
The application uses a modular monolith. The React single-page application calls a NestJS REST API over HTTP. NestJS feature modules encapsulate authentication, users, books, genres, borrowing, spaces, bookings and notifications. Prisma provides typed access to PostgreSQL.

## Component view
```mermaid
flowchart TB
  Browser[React SPA] -->|HTTPS / JSON + JWT| API[NestJS REST API]
  API --> Auth[Auth and RBAC]
  API --> Catalog[Books and Genres]
  API --> Circulation[Borrow Requests and Fines]
  API --> Booking[Spaces and Bookings]
  API --> Notify[Notifications]
  Auth --> Prisma[Prisma ORM]
  Catalog --> Prisma
  Circulation --> Prisma
  Booking --> Prisma
  Notify --> Prisma
  Prisma --> DB[(PostgreSQL)]
```

## Main data relationships
- Genre 1:N Book.
- Book 1:N BorrowRequest.
- User 1:N BorrowRequest.
- User 1:N Booking; Space 1:N Booking.
- User 1:N Notification.
- User 1:N Review; Book 1:N Review, with one review per user/book pair.

## Security boundaries
- Public reads are limited to catalog resources.
- JWT bearer tokens identify the authenticated user.
- JwtAuthGuard protects patron and staff workflows.
- RolesGuard protects librarian-only controllers.
- Services scope patron reads and mutations by authenticated user ID.
- Password hashes are excluded from API responses.
- Production secrets are supplied through host environment variables.

## Booking consistency
The booking service checks for time overlap inside a serializable database transaction. A booking conflicts when an existing confirmed booking for the same space and date has startTime earlier than the requested endTime and endTime later than the requested startTime. Prisma serialization conflicts are mapped to HTTP 409.

## Notification lifecycle
Borrowing and booking services create in-app notifications after successful workflow changes. The notification API always scopes reads and updates to the authenticated user. Notifications are not email or SMS messages.
