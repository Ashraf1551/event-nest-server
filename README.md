# Event Nest Server

A REST API for discovering events and booking tickets, built with **Express 5**, **TypeScript**, **PostgreSQL**, and **JWT** authentication.

Users register as either an `attendee` or an `organizer`. Organizers create and manage events; attendees browse events and book tickets. The database schema is created automatically on startup.

## Live Deployment

**https://event-nest-server.onrender.com** — base URL `https://event-nest-server.onrender.com/api/v1`

## Interview Video

**Interview video:** https://drive.google.com/drive/folders/1B7y4A89fHOdGP4M7FGrOG-kT2cGybRJ6?usp=sharing

## Tech Stack

- **Runtime:** Node.js + TypeScript (run directly with `tsx`)
- **Framework:** Express 5
- **Database:** PostgreSQL (via `pg` connection pool)
- **Auth:** JWT (`jsonwebtoken`) with `bcrypt` password hashing

## Project Structure

```
src/
├── app.ts                  # Express app, route mounting, error handlers
├── server.ts               # Entry point: init DB then start server
├── config/
│   ├── db.ts               # PG pool + schema initialization
│   └── env.ts              # Loads .env into a typed config object
├── middlewares/
│   ├── AppError.ts         # Typed HTTP error
│   ├── auth.middleware.ts  # verifyToken + authorizedRoles
│   └── error.middleware.ts # notFound + global error handler
├── modules/
│   ├── auth/               # signup / login
│   ├── event/              # event CRUD
│   └── booking/            # book / list / cancel bookings
├── types/                  # shared types (Role, USER_ROLE)
└── utils/                  # jwt, password, response helpers
```

## Setup

1. **Clone and install dependencies**

   ```bash
   git clone <repo-url>
   cd event-nest-server
   npm install
   ```

2. **Create the environment file**

   ```bash
   cp .env.example .env
   ```

   Fill in your values (see [Environment Variables](#environment-variables)).

3. **Run the dev server**

   ```bash
   npm run dev
   ```

   The server starts on `http://localhost:5000` by default. On startup it creates the `users`, `events`, and `bookings` tables if they do not exist.

## Environment Variables

| Variable         | Required | Description                         | Example                               |
| ---------------- | :------: | ----------------------------------- | ------------------------------------- |
| `PORT`           |    No    | Port the HTTP server listens on     | `5000`                                |
| `DATABASE_URL`   |   Yes    | PostgreSQL connection string        | `postgresql://user:pass@host:5432/db` |
| `JWT_SECRET`     |   Yes    | Secret used to sign and verify JWTs | `a-long-random-string`                |
| `JWT_EXPIRES_IN` |    No    | Token lifetime (defaults to `7d`)   | `7d`                                  |

See [`.env.example`](./.env.example) for a template.

## Authentication

Protected routes require a bearer token:

```
Authorization: Bearer <token>
```

Obtain a token from `POST /api/v1/auth/login`. The token payload contains `{ id, role }`.

- `attendee` — can book tickets and manage their own bookings.
- `organizer` — can create/update/delete events (only their own) and also book tickets.

## Response Format

Successful responses:

```json
{
  "success": true,
  "message": "Human-readable message",
  "data": {}
}
```

Error responses:

```json
{
  "success": false,
  "message": "Human-readable error",
  "errors": [{ "field": "", "message": "Human-readable error" }]
}
```

## API Endpoints

All routes below are relative to the base path `/api/v1`, except the health check, which is mounted at the server root.

### Health

| Method | Path | Auth | Description             |
| ------ | ---- | :--: | ----------------------- |
| `GET`  | `/`  |  No  | Service identifier ping |

Live: `GET https://event-nest-server.onrender.com/`

**Response `200`**

```json
{ "success": true, "message": "Event Nest Server", "author": "Ashraf" }
```

### Auth

#### `POST /auth/signup`

Register a new user.

**Body**

| Field      | Type   | Required | Notes                               |
| ---------- | ------ | :------: | ----------------------------------- |
| `name`     | string |   Yes    |                                     |
| `email`    | string |   Yes    | Must be unique                      |
| `password` | string |   Yes    | Hashed with bcrypt before storage   |
| `role`     | string |    No    | `attendee` (default) or `organizer` |

```json
{
  "name": "Ashraf",
  "email": "ashraf@example.com",
  "password": "secret123",
  "role": "organizer"
}
```

**Response `201`** — the created user (password omitted).

**Errors:** `400` missing fields / invalid role · `409` email already registered

#### `POST /auth/login`

Authenticate and receive a JWT.

**Body**

| Field      | Type   | Required |
| ---------- | ------ | :------: |
| `email`    | string |   Yes    |
| `password` | string |   Yes    |

**Response `200`**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<jwt>",
    "user": {
      "id": 1,
      "name": "Ashraf",
      "email": "ashraf@example.com",
      "role": "organizer"
    }
  }
}
```

**Errors:** `400` missing fields · `401` invalid email or password

### Events

#### `GET /events`

List all events (public).

**Query**

| Param    | Type   | Required | Description                                 |
| -------- | ------ | :------: | ------------------------------------------- |
| `search` | string |    No    | Case-insensitive match on title/description |

**Response `200`** — array of events ordered by newest first.

#### `GET /events/:id`

Fetch a single event, including its organizer.

**Response `200`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "Tech Meetup",
    "description": "A meetup for developers",
    "category": "technology",
    "date": "2026-12-15T18:00:00.000Z",
    "location": "Dhaka",
    "total_seats": 100,
    "available_seats": 80,
    "price": "25.00",
    "organizer_id": 2,
    "organizer": { "id": 2, "name": "Ashraf", "email": "ashraf@example.com" }
  }
}
```

**Errors:** `400` invalid id · `404` event not found

#### `POST /events`

Create an event. **Role:** `organizer`.

**Body**

| Field         | Type   | Required | Notes          |
| ------------- | ------ | :------: | -------------- |
| `title`       | string |   Yes    |                |
| `description` | string |   Yes    |                |
| `category`    | string |   Yes    |                |
| `date`        | string |   Yes    | ISO timestamp  |
| `location`    | string |   Yes    |                |
| `total_seats` | number |   Yes    | Must be `> 0`  |
| `price`       | number |   Yes    | Must be `>= 0` |

`available_seats` is initialized to `total_seats`.

**Response `201`** — created event.

**Errors:** `400` missing/invalid fields · `401` missing token · `403` not an organizer

#### `PATCH /events/:id`

Update an event. **Role:** `organizer`, and must be the event owner.

Send any subset of the create fields. When `total_seats` changes, `available_seats` is recalculated from confirmed bookings and cannot drop below tickets already sold.

**Response `200`** — updated event.

**Errors:** `400` invalid id / no fields / invalid values · `403` not the owner · `404` event not found

#### `DELETE /events/:id`

Delete an event. **Role:** `organizer`, and must be the event owner. Blocked if the event has confirmed bookings.

**Response `200`**

```json
{ "success": true, "message": "Event deleted successfully", "data": null }
```

**Errors:** `400` has confirmed bookings · `403` not the owner · `404` event not found

### Bookings

All booking routes require authentication.

#### `POST /bookings`

Book tickets for an event.

**Body**

| Field            | Type   | Required | Notes          |
| ---------------- | ------ | :------: | -------------- |
| `event_id`       | number |   Yes    |                |
| `tickets_booked` | number |   Yes    | Integer `>= 1` |

`total_price` is computed as `event.price × tickets_booked`. Seats are decremented atomically; the request fails if not enough seats remain.

**Response `201`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 10,
    "event_id": 1,
    "attendee_id": 3,
    "tickets_booked": 2,
    "total_price": "50.00",
    "status": "confirmed"
  }
}
```

**Errors:** `400` invalid input / event already passed / insufficient seats · `403` organizer booking own event · `404` event not found

#### `GET /bookings`

List the current user's bookings, newest first. Each item embeds a summary of its event (`id`, `title`, `date`, `location`).

**Response `200`** — array of bookings.

#### `PATCH /bookings/:id/cancel`

Cancel one of the current user's bookings. Seats are restored to the event.

**Response `200`** — the cancelled booking (`status: "cancelled"`).

**Errors:** `400` invalid id / event already started · `403` not the booking owner · `404` booking not found · `409` already cancelled

## Database Schema

| Table      | Key columns                                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `users`    | `id`, `name`, `email` (unique), `password`, `role` (`attendee`/`organizer`), timestamps                                                          |
| `events`   | `id`, `title`, `description`, `category`, `date`, `location`, `total_seats`, `available_seats`, `price`, `organizer_id` → `users.id`, timestamps |
| `bookings` | `id`, `event_id` → `events.id`, `attendee_id` → `users.id`, `tickets_booked`, `total_price`, `status` (`confirmed`/`cancelled`), timestamps      |

Foreign keys cascade on delete. Seats are constrained so `0 <= available_seats <= total_seats`.

## Scripts

| Command       | Description                                  |
| ------------- | -------------------------------------------- |
| `npm run dev` | Start the dev server with watch mode (`tsx`) |
| `npm test`    | Placeholder — no test suite configured yet   |
