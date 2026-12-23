# Orbit

Orbit is a focused project and task management workspace built with the MERN
stack. It provides a responsive Kanban-style board for organizing projects,
moving tasks through their lifecycle, and tracking progress at a glance.

## Features

- Create, view, search, and delete projects
- Add tasks with titles, descriptions, priority, and assignee
- Move tasks between Todo, In Progress, and Done
- Add comments to tasks
- Search projects and tasks
- View project and task totals
- Responsive interface with frontend validation and error feedback
- REST API validation and centralized backend error handling

## Technologies

- **Frontend:** React.js, Vite, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Development:** npm

## Application Architecture

```text
task-tracker/
├── client/   React frontend served by Vite
└── server/   Express REST API and Mongoose models
```

The React client communicates with the Express API under `/api`. Projects and
tasks are stored in separate MongoDB collections and linked by `projectId`.

```text
React client -> Axios -> Express routes -> Mongoose -> MongoDB
```

## Setup

### Prerequisites

- Node.js
- npm
- A MongoDB Atlas cluster or local MongoDB instance

### 1. Configure the backend

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Set `MONGO_URI` and optionally `PORT` in `server/.env`:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

Start the API:

```powershell
npm run dev
```

The backend runs at `http://localhost:5000`.

### 2. Configure the frontend

Open a second terminal:

```powershell
cd client
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create a project |
| DELETE | `/api/projects/:id` | Delete a project |
| GET | `/api/tasks/:projectId` | List tasks for a project |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update task data or status |
| DELETE | `/api/tasks/:id` | Delete a task |
| POST | `/api/tasks/:id/comments` | Add a comment |

## Screenshots and Demo

Screenshots and a short demonstration will be added later.

## AI Development Experience

Code0 was used for focused technical implementation and review work:

1. **Mongoose relationship design:** Asked Code0 to explain how `Project.js`
   and `Task.js` should be linked, then verified the `projectId` reference
   and route behavior against the models.
2. **MongoDB-backed API flows:** Used Code0 to structure Express routes for
   project and task CRUD operations and MongoDB persistence.
3. **Task status and comment handling:** Asked for implementation guidance
   around task updates and comment subroutes, then tested the relevant API
   paths and request bodies.
4. **Backend error handling:** Used Code0 to centralize Express/Mongoose
   failures into consistent API responses and prevent validation errors from
   reaching the client as generic failures.
5. **Frontend-to-backend integration:** Used Code0 to review the React API
   layer and Axios calls, then checked that project and task actions matched
   the backend routes.
6. **Repository workflow:** Used Code0 to separate frontend, backend/database,
   and setup documentation into focused Git commits and preserve one
   commit per implementation area.

## Known Limitations

- No user authentication or authorization
- Tasks do not support drag-and-drop; status is changed through the task UI
- No pagination
- No real-time synchronization across browser tabs
