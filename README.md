# cohort-10-mern-19021-m
Cohort 10 — MERN (NodeJS+ReactJS) assignment for M Abdul Maalik

## About

Notes App is a full-stack application that allows users to securely manage their personal notes. Users can create, view, update, delete, and search notes through a rich text editor.

The project uses a React frontend and a Node.js/Express backend with MongoDB for data storage.

### Features

- User signup and login using JWT authentication.
- Create, read, update, and delete notes.
- Rich text editing using Tiptap.
- Search notes with pagination.
- Pino logging for application events.
- Global error handling.
- Request validation using Zod.
- HTML sanitization to help prevent unsafe content.
- Rate limiting for API protection.
- Backend and frontend unit tests.
- SonarQube code quality analysis.

## Tech Stack

### Backend

- Node.js
- Express 5
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Zod
- Pino

### Frontend

- React 19
- Vite
- React Router
- Axios
- Tiptap
- DOMPurify

### Testing

- **Backend:** Mocha, Chai, Sinon, c8
- **Frontend:** Jest, React Testing Library

### Code Quality

- SonarQube Community Build

## Project Structure

The following are the main files and directories in the project root:

```text
cohort-10-mern-19021-m/
│
├── backend/
├── frontend/
├── .coderabbit.yaml
├── sonar-project.properties
├── .gitignore
└── README.md
```

## Requirements

Make sure the following tools are installed before running the project:

- Node.js 22.13+ (22.x) or 24+. Node.js 20, 21 and 23 are not supported.
- npm
- MongoDB

**Note:** Node.js 22.18+ or 24.11+ is required to run the frontend tests.

## Getting Started

Follow the steps below to run the application locally.

### 1. Start the Backend

Make sure MongoDB is running before starting the backend.

Open a terminal in the project root and navigate to the backend directory:

```powershell
cd backend
```

Install dependencies:

```powershell
npm install
```

Follow the environment variable and MongoDB configuration instructions in the [Backend README](backend/README.md).

Start the backend:

```powershell
npm start
```

### 2. Start the Frontend

After the backend is running, open a **second terminal** in the project root:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Follow any additional setup instructions in the [Frontend README](frontend/README.md).

Start the frontend development server:

```powershell
npm run dev
```

### 3. Open the Application

Once both servers are running, open the following URL in your browser:

```text
http://localhost:5173
```

**Important:** Start MongoDB first, then the backend, and finally the frontend.

## Running Tests

Run backend and frontend tests separately from their respective directories.

**Note:** Backend testing and coverage require the changes from PR #9. Frontend testing and coverage require the changes from PR #10. These prerequisites must be merged or otherwise available in the respective branch before running the commands below.

### Backend Tests

```powershell
cd backend
npm test
```

**Verified test results (PR #9 branch):** 119 tests.

For more backend setup and testing details, see the [Backend README](backend/README.md).

### Frontend Tests

```powershell
cd frontend
npm test
```

**Verified test results (PR #10 branch):** 90 tests across 13 test suites.

For more frontend setup and testing details, see the [Frontend README](frontend/README.md).

## SonarQube Code Analysis

This project uses **SonarQube Community Build** to analyze code quality, identify potential issues, and review test coverage.

SonarQube runs locally or on a separately configured server. Project analysis settings are maintained in the root `sonar-project.properties` file.

### 1. SonarQube Configuration

The project is configured to analyze the following source directories:

```properties
sonar.sources=backend,frontend/src
```

Generated files and unnecessary directories are excluded from analysis, including:

- `.env`
- `node_modules`
- `coverage`
- `dist`

The configured LCOV coverage report paths are:

```properties
sonar.javascript.lcov.reportPaths=frontend/coverage/lcov.info,backend/coverage/lcov.info
```

### 2. Requirements

Before running the analysis, make sure you have:

- A running SonarQube Community Build server.
- JDK 21 or JDK 25.
- At least 4 GB of RAM available for the SonarQube server.
- SonarScanner CLI installed and available in your system PATH.
- A SonarQube project created with the project key `notes-app`.
- A valid SonarQube analysis token.

### 3. Configure Environment Variables

Set the SonarQube server URL and analysis token in your PowerShell session.

**For a local SonarQube server:**

```powershell
$env:SONAR_HOST_URL = "http://localhost:9000"
```

**For a remote SonarQube server:**

```powershell
$env:SONAR_HOST_URL = "https://<sonarqube-server>"
```

Set your analysis token:

```powershell
$env:SONAR_TOKEN = "<your-token>"
```

Replace the placeholders with your own SonarQube server URL and token.

**Security note:** Never commit your SonarQube token, passwords, or other secrets to the repository. Keep tokens in environment variables and never put actual credentials in this README or `sonar-project.properties`.

**Transport security note:** The HTTP URL is intended only for a local SonarQube server or a trusted local network. For remote SonarQube servers, use a verified HTTPS endpoint because the SonarQube token is transmitted with the request.

### 4. Generate Frontend Coverage

**Prerequisite:** Requires the Jest test setup from PR #10.

Open PowerShell in the project root and navigate to the frontend:

```powershell
cd frontend
npm run test:coverage
```

This generates the frontend LCOV report:

```text
frontend/coverage/lcov.info
```

Return to the project root:

```powershell
cd ..
```

### 5. Generate Backend Coverage

**Prerequisite:** Requires the Mocha/Chai test setup from PR #9.

Navigate to the backend directory:

```powershell
cd backend
```

Generate the backend LCOV report:

```powershell
npx c8 --reporter=lcov --reporter=text mocha
```

This generates:

```text
backend/coverage/lcov.info
```

Return to the project root:

```powershell
cd ..
```

### 6. Fix Backend LCOV Paths

The backend LCOV report contains source file paths relative to the backend directory. Since SonarScanner runs from the repository root, the backend source paths must be prefixed with `backend/`.

Run this command from the **repository root** in PowerShell:

```powershell
(Get-Content backend\coverage\lcov.info) | ForEach-Object { if ($_ -like 'SF:*') { 'SF:backend/' + $_.Substring(3).Replace('\','/') } else { $_ } } | Set-Content backend\coverage\lcov.info -Encoding ascii
```

**Important:** Run this command only once after generating a new backend LCOV report. Do not run it repeatedly on the same report because it can add the `backend/` prefix more than once.

### 7. Run SonarQube Analysis

Make sure:

- The SonarQube server is running.
- `SONAR_HOST_URL` and `SONAR_TOKEN` are set in the current PowerShell session.
- Both frontend and backend coverage reports have been generated.
- The backend LCOV paths have been corrected.

Run the following command from the **repository root**:

```powershell
sonar-scanner
```

On Windows, if your machine has limited available memory, you can use:

```powershell
sonar-scanner.bat "-Dsonar.nodejs.executable=C:\Program Files\nodejs\node.exe" "-Dsonar.javascript.node.maxspace=512"
```

If Node.js is installed in a different location, replace the executable path with the actual path to your `node.exe`.

The scanner creates its working output in the `.scannerwork/` directory. This is a generated directory and should not be committed to the repository.

### 8. View Analysis Results

After the scanner finishes successfully, open your SonarQube server in a browser and select the `notes-app` project.

The project dashboard displays the analysis results, including:

- Bugs and reliability issues.
- Vulnerabilities and security-related findings.
- Code smells and maintainability issues.
- Code duplication.
- Test coverage, when valid coverage reports are available.

Analysis results and coverage values may change as the project develops and new reports are generated.