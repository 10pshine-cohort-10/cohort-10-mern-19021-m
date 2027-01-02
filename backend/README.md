# Backend

The Notes App backend is built with Node.js, Express, and MongoDB. It provides REST API endpoints for user authentication and note management. The code is organized into routes, controllers, services, models, and middleware to keep responsibilities separate and make the application easier to maintain.

## Tech Stack

- **Node.js** – JavaScript runtime
- **Express 5** – REST API framework
- **MongoDB** – Database
- **Mongoose** – MongoDB object modeling
- **JWT** – User authentication
- **bcryptjs** – Password hashing
- **Zod** – Request validation
- **sanitize-html** – HTML sanitization for note content
- **Pino** – Application and HTTP logging
- **Helmet** – HTTP security headers
- **CORS** – Cross-origin request handling
- **express-rate-limit** – API rate limiting
- **Mocha, Chai, Sinon** – Backend testing
- **c8** – Code coverage

## Project Structure

```text
backend/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   └── noteController.js
├── middleware/
│   ├── auth.js
│   ├── errorHandler.js
│   ├── validate.js
│   └── validateId.js
├── models/
│   ├── Note.js
│   └── User.js
├── routes/
│   ├── authRoutes.js
│   └── noteRoutes.js
├── services/
│   ├── authService.js
│   └── noteService.js
├── utils/
│   ├── AppError.js
│   └── logger.js
├── validators/
│   ├── authValidator.js
│   └── noteValidator.js
├── test/                 
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── services/
│   ├── utils/
│   ├── validators/
│   └── setup.js
├── .env.example
├── .mocharc.json         
├── package.json
├── package-lock.json
└── server.js
```

## Requirements

Make sure the following are installed:

- Node.js: see the Requirements section in the root README.
- npm
- MongoDB running locally or a MongoDB connection URI.

## Getting Started

### 1. Install dependencies

Open a terminal in the backend directory and run:

```bash
cd backend
npm install
```

### 2. Configure environment variables

Create a `.env` file by copying `.env.example`.

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux:

```bash
cp .env.example .env
```

Open the `.env` file and update its values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/notesapp
JWT_SECRET=change_me
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | Port used by the Express server | `5000` |
| `MONGO_URI` | MongoDB connection string | Required |
| `JWT_SECRET` | Secret used to sign and verify JWTs | Required |
| `JWT_EXPIRES_IN` | JWT expiration duration | `1d` |
| `CLIENT_URL` | Frontend origin allowed by CORS | `http://localhost:5173` |

`MONGO_URI` and `JWT_SECRET` must be provided. If either variable is missing, the server logs an error and exits.

**Important:** Replace `JWT_SECRET=change_me` with a secure, private value before using the application outside local development. Do not commit your `.env` file.

### 3. Start the backend

Make sure MongoDB is running, then execute:

```bash
npm start
```

The server connects to MongoDB before listening for requests. By default, it runs at:

```text
http://localhost:5000
```

If the MongoDB connection fails, the server logs the error and exits.

### 4. Check the server

Open the following endpoint in a browser or API client:

```http
GET http://localhost:5000/health
```

Expected response:

```json
{
  "status": "ok"
}
```

## API Endpoints

Base URL:

```text
http://localhost:5000/api
```

### Authentication

Sign up and log in do not require a token. The profile endpoints (`/auth/me` and `/auth/me/password`) require authentication.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/signup` | Register a new user |
| `POST` | `/auth/login` | Log in an existing user |
| `GET` | `/auth/me` | Get the authenticated user's profile |
| `PATCH` | `/auth/me` | Update the authenticated user's name |
| `PATCH` | `/auth/me/password` | Change the authenticated user's password |

#### Sign up

```http
POST /api/auth/signup
Content-Type: application/json
```

Request body:

```json
{
  "name": "Abdul Maalik",
  "email": "user@example.com",
  "password": "password123"
}
```

Validation rules:

- Name must contain between 2 and 50 characters.
- Email must be valid.
- Password must contain at least 8 characters and must not exceed 72 UTF-8 bytes.

Successful response (`201 Created`):

```json
{
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "name": "Abdul Maalik",
    "email": "user@example.com"
  }
}
```

If the email is already registered, the API returns `409 Conflict`.

#### Log in

```http
POST /api/auth/login
Content-Type: application/json
```

Request body:

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

Successful response:

```json
{
  "token": "jwt_token",
  "user": {
    "id": "user_id",
    "name": "Abdul Maalik",
    "email": "user@example.com"
  }
}
```

Invalid login credentials return `401 Unauthorized`.

#### Get profile

This endpoint requires authentication.

```http
GET /api/auth/me
Authorization: Bearer <token>
```

No request body is required.

Successful response:

```json
{
  "user": {
    "id": "user_id",
    "name": "Abdul Maalik",
    "email": "user@example.com"
  },
  "notesCount": 3
}
```

Errors: `401 Unauthorized` (missing or invalid token), `404 Not Found` (user not found).

#### Update profile

This endpoint requires authentication.

```http
PATCH /api/auth/me
Authorization: Bearer <token>
Content-Type: application/json
```

Request body:

```json
{
  "name": "New Name"
}
```

The name is trimmed and must contain between 2 and 50 characters after trimming.

Successful response:

```json
{
  "user": {
    "id": "user_id",
    "name": "New Name",
    "email": "user@example.com"
  }
}
```

Errors: `400 Bad Request` (name validation failed), `401 Unauthorized` (missing or invalid token), `404 Not Found` (user not found).

#### Change password

This endpoint requires authentication.

```http
PATCH /api/auth/me/password
Authorization: Bearer <token>
Content-Type: application/json
```

Request body:

```json
{
  "currentPassword": "oldPassword123",
  "newPassword": "newPassword456"
}
```

Validation rules:

- The current password must be correct.
- The new password must be different from the current password.
- The new password must contain between 8 and 72 characters and must not exceed 72 UTF-8 bytes.

Successful response:

```json
{
  "message": "Password changed successfully"
}
```

Errors: `400 Bad Request` (incorrect current password, new password is the same as the current password, or validation failed), `401 Unauthorized` (missing or invalid token), `404 Not Found` (user not found), `409 Conflict` (the password was changed by another request during the update; retry the request).

### Notes

All note endpoints require authentication.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/notes` | Get the authenticated user's notes |
| `POST` | `/notes` | Create a note |
| `GET` | `/notes/:id` | Get a note by ID |
| `PATCH` | `/notes/:id` | Update a note |
| `DELETE` | `/notes/:id` | Delete a note |

#### Authentication header

Include the JWT received during signup or login in every note request:

```http
Authorization: Bearer <token>
```

Requests with a missing or invalid token return `401 Unauthorized`.

#### Create a note

```http
POST /api/notes
Authorization: Bearer <token>
Content-Type: application/json
```

Request body:

```json
{
  "title": "My first note",
  "content": "<p>This is my note content.</p>"
}
```

Validation rules:

- Title is required and must contain between 1 and 100 characters after trimming.
- Content is optional and defaults to an empty string.
- Content must not exceed 100,000 characters.

The complete JSON request body is limited to 102,400 bytes. Requests exceeding the body-size limit receive a `413` response before validation.

The backend sanitizes note HTML before saving it.

#### Get notes

```http
GET /api/notes
Authorization: Bearer <token>
```

The notes endpoint supports pagination, searching, sorting and date filtering.

| Query parameter | Description | Default | Limit |
| --- | --- | --- | --- |
| `search` | Searches note titles and content | Not set | 100 characters |
| `page` | Page number | `1` | Minimum `1` |
| `limit` | Number of notes per page | `20` | Maximum `50` |
| `sort` | Sort order: `newest` or `oldest` (by `updatedAt`), or `title` (A–Z, case-insensitive) | `newest` | One of the listed values |
| `period` | Only notes updated within the period: `week` (last 7 days) or `month` (last 30 days). `all` applies no date filter | `all` | One of the listed values |

Invalid query parameter values, such as an unsupported `sort` or `period`, return `400 Bad Request`.

Example:

```http
GET /api/notes?search=project&page=1&limit=20
```

```http
GET /api/notes?search=project&sort=title&period=week&page=1&limit=20
```

Search is case-insensitive and checks both the title and content. By default (`newest`), results are ordered by `updatedAt`, with the most recently updated notes first. The `oldest` option orders notes by `updatedAt`, with the oldest updated notes first, while `title` sorts notes alphabetically from A to Z. The `search` and `period` parameters can be used together.

Response format:

```json
{
  "items": [],
  "page": 1,
  "limit": 20,
  "total": 0,
  "totalPages": 0
}
```

#### Get a single note

```http
GET /api/notes/:id
Authorization: Bearer <token>
```

Returns the requested note if it belongs to the authenticated user. If the note does not exist or does not belong to that user, the API returns `404 Not Found`.

#### Update a note

```http
PATCH /api/notes/:id
Authorization: Bearer <token>
Content-Type: application/json
```

Send the field or fields that need to be updated:

```json
{
  "title": "Updated note title",
  "content": "<p>Updated content.</p>"
}
```

At least one field must be provided. The same title and content validation rules apply as when creating a note.

#### Delete a note

```http
DELETE /api/notes/:id
Authorization: Bearer <token>
```

A successful deletion returns:

```http
204 No Content
```

## Error Responses

API errors generally use a consistent JSON response format:

```json
{
  "message": "Error description"
}
```

The rate-limit response is an exception. It uses the default `express-rate-limit` response because no custom `message` response has been configured for the rate limiter.

Common HTTP status codes:

| Status | Meaning |
| --- | --- |
| `400` | Invalid request data, malformed JSON, or invalid note ID |
| `401` | Missing or invalid authentication token, or invalid login credentials |
| `404` | Requested user or note was not found |
| `409` | Email is already registered, or a concurrent password update prevented the change |
| `413` | Request body is too large (JSON body exceeds 102,400 bytes) |
| `429` | Too many requests; the rate limit has been exceeded |
| `500` | Internal server error |

For unexpected server errors, the API returns a generic response:

```json
{
  "message": "Internal server error"
}
```

## Security

The backend includes the following security measures:

- **Helmet:** Sets HTTP security headers.
- **CORS:** Restricts cross-origin requests to the configured `CLIENT_URL`.
- **JWT authentication:** Protects note and profile routes and identifies the authenticated user.
- **Password hashing:** Passwords are hashed using bcryptjs before being stored.
- **Zod validation:** Validates authentication and note request data.
- **HTML sanitization:** Uses `sanitize-html` to clean note content before it is stored.
- **Rate limiting:** Limits repeated requests to authentication and note endpoints.
- **User-specific note access:** Notes are queried and modified using both the note ID and authenticated user ID.
- **Password change:** Verifies the current password, requires the new password to be different from the current password, and updates the password only if it has not changed since verification. A concurrent password change returns `409 Conflict`.
- **Token validity:** Existing JWTs remain valid until they expire after a password change. The default expiration is one day and can be changed using `JWT_EXPIRES_IN`.

### Rate Limits

| Route group | Limit | Time window |
| --- | --- | --- |
| `/api/auth` | 100 requests | 15 minutes |
| `/api/notes` | 300 requests | 15 minutes |

The profile endpoints under `/api/auth/me` use the `/api/auth` limit.

## Logging

The backend uses Pino for structured application logging and `pino-http` for HTTP request logging.

Logs are written as structured JSON to stdout. Application events, including database connections, authentication activity, note operations, profile updates, and password changes, are logged.

The following profile and password events are logged:

- `Profile updated` (info)
- `Password changed` (info)
- `Failed password change attempt` (warn)

The `authorization` and `cookie` headers are redacted to prevent sensitive information from appearing in logs.

## Testing

The backend uses **Mocha**, **Chai**, and **Sinon** for automated testing, with **c8** for code coverage.

Test files are organized into subfolders matching the source folders and use the `*.test.js` naming convention. For example, `test/services/noteService.test.js`.

The `.mocharc.json` configuration runs files matching `test/**/*.test.js` and loads `test/setup.js` before the tests execute.

The tests do not require a running MongoDB instance or a `.env` file. The `test/setup.js` file sets `NODE_ENV` and a test `JWT_SECRET` before the tests run.

Run the backend tests:

```bash
npm test
```

Run tests with code coverage:

```bash
npm run test:coverage
```

**Verified test results:** 163 tests. The coverage command displays a text summary in the terminal.

To generate an LCOV coverage report for SonarQube, run:

```bash
npx c8 --reporter=lcov --reporter=text mocha
```

The LCOV coverage report is generated at `coverage/lcov.info`.

When running SonarQube analysis from the project root, backend file paths must include the `backend/` prefix. See the root README's SonarQube section for details.