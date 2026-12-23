# Orbit — Focused Project & Task Management

A calm, responsive workspace for organizing projects and moving tasks through a
Kanban-style board. Built with the MERN stack.

## Features

- Create and view projects
- Search projects and tasks
- Add tasks to a project with title, description, priority and assignee
- Move tasks between Todo / In Progress / Done
- Comment on tasks
- Delete tasks and projects
- See task totals and progress at a glance
- Responsive animated dashboard and project boards
- Basic validation and error handling on both frontend and backend

## Tech Stack

- MongoDB + Mongoose
- Express.js
- React (Vite)
- Node.js
- Axios for API calls

## Architecture

```
task-tracker/
  server/        Express API + MongoDB models
  client/        React frontend (Vite)
```

The frontend talks to the backend only through REST endpoints under `/api`.
Project and Task are two separate Mongoose collections, linked by `projectId`.

## Setup & Installation

### 1. Backend

```
cd server
npm install
```

Create a `.env` file in `server/` (copy `.env.example`) and set your MongoDB URI:

```
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Run the server:

```
npm run dev
```

Server runs on `http://localhost:5000`

### 2. Frontend

```
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

## API Endpoints

| Method | Route                          | Description            |
|--------|---------------------------------|-------------------------|
| GET    | /api/projects                  | List all projects       |
| POST   | /api/projects                  | Create a project        |
| DELETE | /api/projects/:id              | Delete a project         |
| GET    | /api/tasks/:projectId          | Get tasks for a project |
| POST   | /api/tasks                     | Create a task            |
| PUT    | /api/tasks/:id                 | Update a task            |
| DELETE | /api/tasks/:id                 | Delete a task            |
| POST   | /api/tasks/:id/comments        | Add a comment to a task |

## Screenshots / Demo

_Add screenshots or a screen recording link here before submitting._

## AI Development Experience — Code0

_This section explains how Code0 (VS Code extension) was used during development._

Example format to fill in for each entry:

1. **Task:** Understanding the project structure before adding the comments feature
   **How Code0 helped:** Asked it to explain how `Task.js` model relates to `routes/tasks.js`
   **What I verified:** Opened both files and traced the import manually to confirm the explanation matched the real code
   **Outcome:** Implemented the comments sub-route correctly on first try

2. **Task:** Debugging a 400 error on task creation
   **How Code0 helped:** Asked it why the POST request was failing
   **What I verified:** Checked the validation middleware myself, found a missing required field in the request body
   **Outcome:** Fixed the frontend form to send all required fields

3. **Task:** Refactoring the error handling middleware
   **How Code0 helped:** Asked for suggestions on centralizing error responses
   **What I verified:** Tested each route manually with Postman to confirm errors returned consistent JSON
   **Outcome:** Cleaner, reusable error handler across all routes

_(Replace with your own real examples — keep them honest and specific.)_

## Known Limitations

- No user authentication — single shared workspace
- No drag-and-drop (status changed via dropdown)
- No pagination on task lists
- No real-time updates between multiple browser tabs
