# Library Management System — React Catalog

Patron-facing React/Vite catalog for browsing books, searching by title or author, filtering by genre, and opening book details.

## Run locally

1. Start the NestJS API in `../api` (default port 3000).
2. Install and start the client:

```bash
npm install
npm run dev
```

Vite prints the local development URL (usually http://localhost:5173).

## Environment

`.env` contains `VITE_API_URL=http://localhost:3000`. Copy `.env.example` and change the URL if your API uses another host/port. Restart Vite after editing environment variables.

## Implemented

- BrowserRouter routes for `/` and `/books/:id`
- Shared search and genre state on HomePage
- 400 ms debounced search with setTimeout cleanup
- API-backed genre filter and catalog grid
- Loading skeletons, error and no-results states
- Book details with not-found/error handling
- Client-side title/author sorting
- Responsive layout and reduced-motion support

The API's GET /books returns a paginated `{ data, meta }` response and supports `search`, `genreId`, `page`, and `limit`. The client requests up to 100 matching books per filter and sorts the returned page in the browser.