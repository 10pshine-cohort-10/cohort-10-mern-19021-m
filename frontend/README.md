# Notes App: Frontend

This is the React frontend for the Notes App. It connects with the backend API to handle user authentication and application requests.

## Tech Stack

- React (Vite)
- JavaScript
- React Router DOM
- Axios
- CSS
- ESLint

## Features

- User signup
- User login
- User logout
- Authentication state management using React Context
- Protected routes for authenticated users
- JWT token handling through localStorage
- Axios client for API requests

## Requirements

- Node.js `^20.19.0 || ^22.13.0 || >=24`
- npm
- Backend server running at `http://localhost:5000`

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

## Folder Structure

```text
src/
├── api/          # Axios client and API requests
├── assets/       # Static assets
├── components/   # Reusable components and protected routes
├── context/      # Authentication context
├── hooks/        # Custom React hooks
├── pages/        # Login, signup and dashboard pages
├── App.jsx       # Application routes
├── index.css     # Global styles (imported in main.jsx)
└── main.jsx      # Application entry point
```

## Notes

- The backend API URL can be changed in the `.env` file.
- The `.env` file should not be committed to Git.
- The `.env.example` file is provided as a reference for environment configuration.
- The notes list and editor will be added in upcoming updates.