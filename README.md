# Reading List Manager — Full-Stack REST API & React Client (Assignment 9)

A full-stack Reading List application built with **Node.js**, **Express 5** (ES modules), and **React** (Vite).

---

## Installation & Running

### 1. Server
```bash
cd server
npm install
npm run dev
```
- **Port:** `3000` (`PORT` env var) | **Allowed Origin:** `http://localhost:5173` (`CLIENT_ORIGIN` env var)
- **Scripts:** `npm start` (`node server.js`) | `npm run dev` (`node --watch server.js`)

### 2. Client
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
- **URL:** `http://localhost:5173` | **Env Var:** `VITE_API_URL=http://localhost:3000` (see `client/.env.example`)

---

## Project Structure

```text
/assignment9
 ├─ server/
 │   ├─ server.js          # Express 5 app, CORS, routes, error middleware
 │   ├─ booksStore.js      # Async in-memory store with immutable updates
 │   ├─ validate.js        # Manual request & query parameter validation
 │   ├─ package.json
 │   └─ package-lock.json
 ├─ client/
 │   ├─ src/
 │   │   ├─ api/books.js   # Dedicated Fetch API client module
 │   │   ├─ components/    # BookForm, BookList, FilterControls, StatsPanel
 │   │   ├─ App.jsx
 │   │   ├─ App.css
 │   │   ├─ index.css
 │   │   └─ main.jsx
 │   ├─ .env.example
 │   ├─ index.html
 │   ├─ vite.config.js
 │   └─ package.json
 ├─ .gitignore
 └─ README.md
```

> **Note:** `GET /api/crash` was temporarily added during development to verify Express 5's async error forwarding to the global 500 error middleware and removed before the final commit.

---

## Testing Evidence (`curl --include`)

### 1. `200 OK` — Combined query parameters (`genre=fantasy&read=true&sort=rating&order=desc`)
```http
$ curl --include "http://localhost:3000/api/books?genre=fantasy&read=true&sort=rating&order=desc"
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:5173
Content-Type: application/json; charset=utf-8

[{"id":1,"title":"Dune","author":"Frank Herbert","year":1965,"genre":"fantasy","read":true,"rating":5}]
```

### 2. `200 OK` — Single book (`GET /api/books/1`)
```http
$ curl --include http://localhost:3000/api/books/1
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:5173
Content-Type: application/json; charset=utf-8

{"id":1,"title":"Dune","author":"Frank Herbert","year":1965,"genre":"fantasy","read":true,"rating":5}
```

### 3. `201 Created` — Create book with `Location` header (`POST /api/books`)
```http
$ curl --include -X POST http://localhost:3000/api/books -H "Content-Type: application/json" \
  -d '{"title":"Clean Code","author":"Robert C. Martin","year":2008,"genre":"science","read":true,"rating":5}'
HTTP/1.1 201 Created
Access-Control-Allow-Origin: http://localhost:5173
Location: /api/books/7
Content-Type: application/json; charset=utf-8

{"id":7,"title":"Clean Code","author":"Robert C. Martin","year":2008,"genre":"science","read":true,"rating":5}
```

### 4. `400 Bad Request` — Invalid body (`rating` set when `read` is `false`)
```http
$ curl --include -X POST http://localhost:3000/api/books -H "Content-Type: application/json" \
  -d '{"title":"Test","author":"Author","year":2020,"genre":"fiction","read":false,"rating":4}'
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":"rating is only allowed when read is true"}
```

### 5. `400 Bad Request` — Repeated query parameter
```http
$ curl --include "http://localhost:3000/api/books?genre=fiction&genre=history"
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":"Repeated query parameter is not allowed: genre"}
```

### 6. `404 Not Found` — Missing book (`GET /api/books/999`)
```http
$ curl --include http://localhost:3000/api/books/999
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"error":"Book not found"}
```

### 7. `409 Conflict` — Duplicate book (case-insensitive)
```http
$ curl --include -X POST http://localhost:3000/api/books -H "Content-Type: application/json" \
  -d '{"title":"dune","author":"FRANK HERBERT","year":1965,"genre":"fantasy","read":false,"rating":null}'
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":"A book with the same title and author already exists"}
```

### 8. `PUT` vs `PATCH` on the same book (`id = 4`)
```http
$ curl --include -X PUT http://localhost:3000/api/books/4 -H "Content-Type: application/json" \
  -d '{"title":"1984 (Revised)","author":"George Orwell","year":1949,"genre":"fiction","read":false,"rating":null}'
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"id":4,"title":"1984 (Revised)","author":"George Orwell","year":1949,"genre":"fiction","read":false,"rating":null}

$ curl --include -X PATCH http://localhost:3000/api/books/4 -H "Content-Type: application/json" \
  -d '{"read":true,"rating":5}'
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"id":4,"title":"1984 (Revised)","author":"George Orwell","year":1949,"genre":"fiction","read":true,"rating":5}
```

### 9. `204 No Content` Delete followed by `404 Not Found`
```http
$ curl --include -X DELETE http://localhost:3000/api/books/7
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:5173

$ curl --include -X DELETE http://localhost:3000/api/books/7
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"error":"Book not found"}
```

### 10. `GET /api/stats` before and after adding a book
```http
$ curl --include http://localhost:3000/api/stats
HTTP/1.1 200 OK
{"total":6,"read":5,"unread":1,"averageRating":4.6,"byGenre":{"fantasy":2,"history":1,"science":1,"fiction":1,"non-fiction":1}}

$ curl --include http://localhost:3000/api/stats
HTTP/1.1 200 OK
{"total":7,"read":5,"unread":2,"averageRating":4.6,"byGenre":{"fantasy":2,"history":1,"science":1,"fiction":1,"non-fiction":1,"other":1}}
```

### Browser Network Tab — CORS `OPTIONS` Preflight
When clicking **Mark Read** on the client (`http://localhost:5173`), Chrome DevTools **Network** tab records an `OPTIONS /api/books/4` preflight request before the `PATCH` request because `Content-Type: application/json` is sent. The server responds with `204 No Content` and headers `Access-Control-Allow-Origin: http://localhost:5173`, `Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE`, and `Access-Control-Allow-Headers: content-type`, allowing the follow-up `PATCH` request to succeed.

---

## Reasoning Questions

1. **Parameters:** `id` identifies a single unique resource in the URL path (`/api/books/:id`), while `genre` and `sort` filter or order a collection (`/api/books`). Putting `id` in the query string would point all requests to the collection route and break standard REST semantics for `PUT`, `PATCH`, and `DELETE`.
2. **Body parsing:** Moving `express.json()` below the routes left `req.body` as `undefined` inside `POST /api/books`, causing validation to fail with `400 Bad Request` (`"Request body must be a JSON object"`).
3. **One response:** Removing `return` before `res.status(404)` caused execution to continue to `res.status(200)`, throwing `ERR_HTTP_HEADERS_SENT` because Express cannot send two responses for one HTTP request.
4. **PUT and PATCH:** `PATCH` is better when toggling `read` or changing `rating` without resending unchanged fields, whereas `PUT` is better in the edit form where all fields are submitted to replace the whole book.
5. **CORS:** Setting `CLIENT_ORIGIN=http://localhost:9999` caused the browser console to block the response with a CORS origin mismatch error; the server still received the request because CORS is enforced by browsers, which is why `curl` still worked.
6. **Validation:** Client-side checks can be bypassed via `curl` or DevTools, so the server must independently validate all incoming data to enforce business rules and protect state integrity.
7. **State:** Restarting the server reset all changes back to the 6 seed books, proving that data lives in volatile RAM and requires a database or persistent storage to survive restarts.

---

## Self-Study Notes

- **`URLSearchParams`:** Used in `client/src/api/books.js` to safely encode and build query strings without manual string concatenation.
- **`localeCompare`:** Used in `server/server.js` (`{ sensitivity: "base" }`) for case-insensitive alphabetical sorting of titles and authors.
- **`import.meta.env`:** Used `import.meta.env.VITE_API_URL` in Vite; the `VITE_` prefix ensures only explicitly exposed variables are bundled into client code.
- **`204 No Content` in Express 5:** Used `res.status(204).send()` on `DELETE` to return an empty body, handled in the client before calling `response.json()`.
- **`AbortController`:** Used in `App.jsx` `useEffect` cleanups to cancel in-flight `fetch` requests and ignore `AbortError` so stale responses never overwrite newer ones.

---

## Challenges Faced

- Coordinating `read` and `rating` rules so unreading a book automatically resets `rating` to `null` across both `PUT` and `PATCH`.
- Preventing race conditions during rapid search typing by cancelling outdated requests with `AbortController`.