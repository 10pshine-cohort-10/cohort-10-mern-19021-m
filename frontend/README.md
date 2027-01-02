# Notes App: Frontend

This is the React frontend for the Notes App. It connects with the backend API to handle user authentication, notes management and application requests.

## Tech Stack

- React (Vite)
- JavaScript
- React Router DOM
- Axios
- Tiptap (Rich Text Editor)
- DOMPurify (HTML sanitization)
- React Testing Library
- Jest
- CSS
- ESLint

## Features

- User signup
- User login
- User logout
- Authentication state management using React Context
- Public and protected routes
- JWT token handling through localStorage
- Axios client for API requests with automatic Bearer token handling through an interceptor
- Dashboard for displaying user notes
- Notes listing with pagination
- Debounced search by note title and content
- Sort notes by newest, oldest or title
- Filter notes by last updated date (past 7 or 30 days) with a "Clear filters" option
- Create new notes
- Edit existing notes
- Delete notes with confirmation
- Rich text editing using Tiptap
- Text formatting with Bold, Italic, Headings and Bullet Lists
- HTML content sanitization using DOMPurify
- Plain text previews for rich text notes
- Unsaved changes confirmation when cancelling note editing
- User profile page to view account details, update name and change password
- Loading and error states for API requests
- Responsive application layout

## Routes

| Route | Access | Description |
|---|---|---|
| `/login` | Public | User login |
| `/signup` | Public | User registration |
| `/` | Protected | Dashboard and notes list |
| `/notes/new` | Protected | Create a new note |
| `/notes/:id` | Protected | Edit an existing note |
| `/profile` | Protected | User profile: view account details, update name, change password, log out |

All other routes redirect to `/`.

## Requirements

- Node.js 20.19+ (20.x), 22.13+ (22.x), or 24+. Node.js 21 and 23 are not supported.
- npm
- Backend server running at `http://localhost:5000`

**Note:** Node.js 22.18+ or 24.11+ is required to run the frontend tests.

For backend setup instructions, see [`backend/README.md`](../backend/README.md).

## Setup

1. Open a terminal in the project directory:

   ```bash
   cd frontend
   ```

2. Install the required packages:

   ```bash
   npm install
   ```

3. Create a `.env` file in the frontend directory by copying `.env.example`.

   Add the backend API URL:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:5173` in your browser.

Make sure the backend server is running before using the application.

## Scripts

- `npm run dev` - Starts the development server.
- `npm run build` - Creates the production build.
- `npm run lint` - Runs ESLint to check the code.
- `npm run preview` - Runs the production build locally.
- `npm run test` - Runs the frontend test suite.
- `npm run test:coverage` - Runs tests and generates a coverage report.

## Folder Structure

```text
src/
├── api/             # Axios client and authentication and notes API requests
├── assets/          # Static assets
├── components/      # Reusable components
│   ├── Navbar.jsx
│   ├── NoteCard.jsx
│   ├── ProtectedRoute.jsx
│   └── RichTextEditor.jsx
├── context/         # Authentication context and provider
├── hooks/           # Custom React hooks
├── pages/           # Login, signup, dashboard, profile and note editor pages
│   └── Profile.jsx
├── utils/           # Utility functions
│   └── htmlToText.js
├── __tests__/       # Frontend tests: api, components, context, pages, utils
├── App.jsx          # Application routes
├── index.css        # Global styles (imported in main.jsx)
└── main.jsx         # Application entry point
```

## Testing

The frontend uses Jest and React Testing Library to test the API layer, components, authentication context, pages and utility functions.

The test suite includes:

- API tests: `authApi`, `client` and `notesApi`
- Component tests: `Navbar`, `NoteCard`, `ProtectedRoute` and `RichTextEditor`
- Context tests: `AuthProvider`
- Page tests: `Dashboard`, `Login`, `NoteEditor`, `Profile` and `Signup`
- Utility tests: `htmlToText`

To run the tests:

- Run `npm run test` to execute the frontend test suite.
- Run `npm run test:coverage` to execute tests and generate a coverage report.

The API requests are mocked in the tests, so a running backend server is not required to execute the frontend test suite.

**Verified test results:**

- 14 test suites
- 120 tests passed

Coverage reports are generated in the `frontend/coverage/` directory.

## Notes

- The backend API URL can be changed in the `.env` file.
- The `.env` file should not be committed to Git.
- The `.env.example` file is provided as a reference for environment configuration.
- Authentication tokens are stored in localStorage and attached to API requests through the Axios client.
- Notes are created and managed through the backend API.
- Note content is stored and handled as HTML.
- DOMPurify is used to sanitize HTML content before rendering and saving notes.
- Tiptap provides rich text editing functionality.
- Note previews are converted from HTML to plain text before being displayed on the dashboard.
- After saving a note or cancelling an edit, the user is redirected to the dashboard.