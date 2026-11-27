# CIS 3339 Homework 1: Student Management System

A full-stack student, course, and enrollment manager.

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB Community Edition (local) through Mongoose

The Express server serves both the REST API (`/api/...`) and the built Vue app, so the whole application runs from a single `localhost` address.

---

## Required Software

| Software | Version |
| --- | --- |
| Node.js | 20.19 or newer (22 LTS recommended) |
| npm | Comes with Node.js |
| MongoDB Community Edition | 6.0 or newer, running locally on port 27017 |
| A modern browser | Chrome, Edge, Firefox, or Safari |

## Environment Variables

The real `.env` file is committed in the project root. It holds no passwords or secrets.

| Variable | Value | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cis3339_homework1` | Local MongoDB connection string |
| `PORT` | `3000` | Port for the Express server |

You do **not** need to create the `cis3339_homework1` database. MongoDB creates it, and the app creates all collections and indexes (including the unique indexes that prevent duplicates) automatically on startup.

---

## 1. Start MongoDB Community Edition

MongoDB must be running before you start the app.

**Windows** (installed as a service, the default):

```bash
net start MongoDB
```

Or open **Services**, find **MongoDB Server**, and click **Start**.

**macOS** (Homebrew):

```bash
brew services start mongodb-community
```

**Linux:**

```bash
sudo systemctl start mongod
```

To check it is running: `mongosh --eval "db.runCommand({ ping: 1 })"` should print `{ ok: 1 }`.

## 2. Install, Build, and Start

Run these from the project root (the folder that contains this README):

```bash
npm install
npm run build
npm start
```

| Command | What it does |
| --- | --- |
| `npm install` | Installs frontend and backend dependencies (one `package.json` for the whole project) |
| `npm run build` | Builds the Vue app for production into `dist/` |
| `npm start` | Starts Express, connects to MongoDB, and serves the API and the built app |

When the server is ready, the terminal shows:

```
Connected to MongoDB at 127.0.0.1:27017/cis3339_homework1
Server is running on http://localhost:3000
```

## 3. Open the Application

**http://localhost:3000**

Pages: `/students`, `/courses`, `/enrollments`. Refreshing any page works (the server sends unknown page routes to the Vue app instead of a 404).

### Optional: Development Mode

```bash
npm run dev
```

Runs Express (auto-restart on changes) and the Vite dev server with hot reload together. Open **http://localhost:5173**. Vite forwards `/api` calls to Express on port 3000.

---

## Features

**Students** (`/students`)
- Add a student (name, student ID, phone, ZIP) with field validation
- Duplicate student IDs are rejected
- Search by name (partial, case-insensitive) or exact student ID
- View all students, delete a student (also deletes that student's enrollments)

**Courses** (`/courses`)
- Add a course (course ID, course name). Course IDs are normalized, so `cis 3339` and `CIS 3339` count as the same course
- Duplicate course IDs are rejected
- List all courses, delete a course (also deletes that course's enrollments)

**Enrollments** (`/enrollments`)
- Student and course dropdowns are loaded from the database
- Enroll a student in a course; duplicate enrollments are rejected
- Select a course to list every enrolled student, and unenroll a student

**Interface**
- Loading, success, error, validation, and empty states on every page
- Responsive layout: tables turn into labeled cards on phones
- Labeled inputs, keyboard focus styles, skip link, and screen-reader announcements for messages

---

## REST API

All responses are JSON. Errors look like `{ "error": "message" }`.

| Method | Endpoint | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Server and database status | 200 | |
| GET | `/api/students?search=text` | All students, or matches by name/ID | 200 | |
| GET | `/api/students/:id` | One student | 200 | 400, 404 |
| POST | `/api/students` | Create `{ name, studentId, phone, zip }` | 201 | 400, 409 |
| DELETE | `/api/students/:id` | Delete student + their enrollments | 200 | 400, 404 |
| GET | `/api/courses` | All courses | 200 | |
| GET | `/api/courses/:id` | One course | 200 | 400, 404 |
| POST | `/api/courses` | Create `{ courseId, courseName }` | 201 | 400, 409 |
| DELETE | `/api/courses/:id` | Delete course + its enrollments | 200 | 400, 404 |
| GET | `/api/enrollments?course=:id` | Roster for one course | 200 | 400, 404 |
| POST | `/api/enrollments` | Enroll `{ student: id, course: id }` | 201 | 400, 404, 409 |
| DELETE | `/api/enrollments/:id` | Unenroll | 200 | 400, 404 |

`:id` is the MongoDB `_id`. If MongoDB stops while the server is running, API calls return **503** until it reconnects (automatic).

## Data Model

| Collection | Fields | Indexes |
| --- | --- | --- |
| `students` | `name`, `studentId`, `phone`, `zip`, timestamps | `studentId` unique, `name` |
| `courses` | `courseId`, `courseName`, timestamps | `courseId` unique |
| `enrollments` | `student` (ref Student), `course` (ref Course), timestamps | `{ student, course }` unique, `course` |

Data integrity:
- An enrollment is created only if both the student and the course exist.
- Deleting a student or course deletes its enrollments first.
- Duplicates are blocked by a friendly check in the route **and** by MongoDB unique indexes.

---

## Project Structure

```
.env                      Local MongoDB settings (committed on purpose)
package.json              Scripts and dependencies for the whole project
vite.config.js            Vue build config (frontend/ -> dist/, dev proxy)
backend/
  server.js               Express app: API routes, serves dist/, starts server
  config/db.js            MongoDB connection + automatic collection/index setup
  middleware/errors.js    Error handler, 503 when DB is down, id validation
  models/                 Mongoose schemas: Student, Course, Enrollment
  routes/                 REST routes: students, courses, enrollments
frontend/
  index.html              Vite entry page
  src/
    main.js               Creates the Vue app with Pinia and the router
    App.vue               Layout: header, page area, notifications
    router/index.js       Vue Router routes (history mode)
    api/client.js         fetch wrapper for the REST API
    stores/               Pinia stores: students, courses, enrollments, notifications
    views/                Pages: Students, Courses, Enrollments, Not Found
    components/           Reusable components (forms, tables, messages, ...)
    utils/validators.js   Client-side validation rules
    assets/main.css       Global styles
```

## Troubleshooting

- **`Could not connect to MongoDB` on start:** MongoDB is not running. Start it (step 1) and run `npm start` again.
- **Page says the frontend has not been built:** run `npm run build`, then `npm start`.
- **Port 3000 already in use:** stop the other program, or change `PORT` in `.env`.
- **Missing dependency:** run `npm install` in the project root.
