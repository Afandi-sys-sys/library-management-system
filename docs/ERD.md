# Entity Relationship Diagram

The following ERD represents the current Prisma data model.

```mermaid
erDiagram
  USER ||--o{ REVIEW : writes
  USER ||--o{ BORROW_REQUEST : submits
  USER ||--o{ BOOKING : reserves
  USER ||--o{ NOTIFICATION : receives
  GENRE ||--o{ BOOK : classifies
  BOOK ||--o{ REVIEW : receives
  BOOK ||--o{ BORROW_REQUEST : requested_in
  SPACE ||--o{ BOOKING : reserved_for

  USER {
    string id PK
    string name
    string email UK
    string passwordHash
    enum role
    datetime createdAt
  }
  GENRE {
    string id PK
    string name UK
    datetime createdAt
  }
  BOOK {
    string id PK
    string title
    string author
    string isbn UK
    int totalCopies
    string genreId FK
  }
  REVIEW {
    string id PK
    int rating
    string bookId FK
    string userId FK
  }
  BORROW_REQUEST {
    string id PK
    string userId FK
    string bookId FK
    string bookTitle
    string bookAuthor
    enum status
    datetime dueDate
    datetime returnDate
    float fineAmount
  }
  SPACE {
    string id PK
    string name UK
    int capacity
    boolean isActive
  }
  BOOKING {
    string id PK
    string userId FK
    string spaceId FK
    date date
    datetime startTime
    datetime endTime
    enum status
  }
  NOTIFICATION {
    string id PK
    string userId FK
    string type
    string message
    datetime readAt
    datetime createdAt
  }
```

## Integrity rules
- User email, Book ISBN, Genre name and Space name are unique.
- A user may review a given book once (unique on bookId + userId).
- Borrow requests and bookings reference existing users and resources.
- Notifications cascade-delete with their owning user.
- Booking end time must be later than start; application logic also rejects overlapping confirmed reservations.
