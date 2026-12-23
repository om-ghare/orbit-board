# Orbit. 🪐 — make room for your best work

Orbit is a focused project and task management workspace built with the MERN
stack. It provides a responsive Kanban-style board for organizing projects,
moving tasks through their lifecycle, and tracking progress at a glance.

## Features ✨

- Create, view, search, and delete projects
- Edit task details, set due dates, and add labels
- Move tasks between Todo, In Progress, and Done
- Drag tasks between board columns
- Sort and filter tasks, and save views in the current browser
- Review task activity history
- Add comments to tasks
- Search projects and tasks
- View project and task totals
- Responsive interface with frontend validation and error feedback
- REST API validation and centralized backend error handling

## Technologies 🛠️

- **Frontend:** React.js, Vite, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Development:** npm

## Application Architecture 🏗️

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

## Setup ⚙️

### Prerequisites

- Node.js
- npm
- A MongoDB Atlas cluster or local MongoDB instance

### 1. Configure the backend

```powershell
cd server
npm install
```

Create `server/.env` and set `MONGO_URI` and optionally `PORT`:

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

The frontend runs at `http://localhost:5173`. For local development, the API
defaults to `http://localhost:5000/api`. In production, set `VITE_API_URL` to
the backend API base URL.

### Deployment configuration 🚀

- Deploy the `server` directory to Render and configure its `MONGO_URI`
  environment variable.
- In Vercel, add `VITE_API_URL` for the frontend deployment. Set its value to
  your Render service URL followed by `/api`, for example
  `https://your-service.onrender.com/api`.
- Redeploy the Vercel project after adding or changing the variable. Vite
  embeds `VITE_` variables into the frontend at build time.

Do not use `localhost` for the deployed API URL. In a visitor's browser,
`localhost` refers to that visitor's own device, not the Render service.

## API Overview 📡

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create a project |
| DELETE | `/api/projects/:id` | Delete a project |
| GET | `/api/tasks/:projectId` | List tasks for a project |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update task fields |
| DELETE | `/api/tasks/:id` | Delete a task |
| POST | `/api/tasks/:id/comments` | Add a comment |

## Screenshots and Demo 📸

### Project overview

![Orbit project overview](client/src/assets/home-screen.png)

### Project board

![Orbit project board](client/src/assets/board-page.png)

### Task details

![Orbit task details](client/src/assets/task-box.png)

## AI Development Experience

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
- No pagination
- No real-time synchronization across browser tabs

## Contributing

Feel free to fork the repo, suggest improvements via issues, and open pull
requests!
