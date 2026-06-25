# Task Manager — Full Stack Application

A full-stack **Task Manager** built with **Django REST Framework** (backend) and **React + Vite** (frontend).

---

## Project Structure

```
PROJECT MAIN/
├── backend/              # Django REST API
│   ├── task_manager/     # Django project settings, urls, wsgi
│   ├── tasks/            # Tasks app: models, views, serializers, urls
│   │   └── management/
│   │       └── commands/
│   │           └── seed_tasks.py   # Management command to seed sample data
│   ├── requirements.txt
│   └── manage.py
└── frontend/             # React + Vite app
    ├── src/
    │   ├── App.jsx       # Main application component
    │   ├── App.css       # Component styling
    │   └── index.css     # Global CSS variables and reset
    ├── index.html
    └── vite.config.js
```

---

## Prerequisites

- **Python 3.10+** installed and on your PATH
- **Node.js 18+** and **npm** installed

---

## Backend Setup (Django)

### 1. Navigate to the backend folder
```bash
cd backend
```

### 2. Create and activate a virtual environment
```bash
# Windows (PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Python dependencies
```bash
pip install -r requirements.txt
```

### 4. Run database migrations
```bash
python manage.py migrate
```

### 5. Seed the database with sample tasks
```bash
python manage.py seed_tasks
```
This will populate the database with **5 sample tasks** across all three statuses (pending, in_progress, done).

### 6. Start the Django development server
```bash
python manage.py runserver 8000
```

The backend API will be available at **http://localhost:8000**

---

## Frontend Setup (React)

### 1. Navigate to the frontend folder
```bash
cd frontend
```

### 2. Install Node dependencies
```bash
npm install
```

### 3. Start the React development server
```bash
npm run dev
```

The frontend app will be available at **http://localhost:3000**

> **Important:** Make sure the Django backend is running at `http://localhost:8000` **before** opening the React app, so the API calls resolve correctly.

---

## API Reference

| Method | Endpoint              | Description                                   |
|--------|-----------------------|-----------------------------------------------|
| GET    | `/api/tasks/`         | List all tasks (optionally filter by status)  |
| GET    | `/api/tasks/?status=pending` | Filter tasks by status                 |
| POST   | `/api/tasks/`         | Create a new task                             |
| PATCH  | `/api/tasks/<id>/`    | Update a task (e.g., change status)           |

### Status Filter Query Parameter

Valid values for `?status=`:
- `pending`
- `in_progress`
- `done`

Passing an invalid value (e.g., `?status=invalid`) returns **HTTP 400** with a descriptive error message.

---

## Assumptions & Design Decisions

1. **No Authentication**: User login / auth is explicitly out of scope. The API is open and public.
2. **SQLite Database**: Using Django's default SQLite backend (`db.sqlite3`). No external database configuration needed.
3. **CORS**: Configured via `django-cors-headers` to allow requests from `http://localhost:3000` only.
4. **Status choices (backend)**: The model uses lowercase values (`pending`, `in_progress`, `done`). The serializer normalizes any valid casing (e.g., `Pending`, `In_progress`) into lowercase before saving.
5. **Status filter validation**: The `GET /api/tasks/?status=` query parameter is strictly validated against the three valid lowercase choices. Any invalid value returns HTTP 400 with a clear error message.
6. **Vite port locked to 3000**: `vite.config.js` is configured with `server: { port: 3000 }` to match the Django CORS allowlist.
7. **Seed command clears existing data**: Running `python manage.py seed_tasks` will delete all existing tasks and insert fresh sample data. This is intentional for demo purposes.
8. **Task Form UX**: The frontend shows inline error messages for both client-side validation (empty title) and server-side 400 errors. It also shows a brief success message after task creation.
9. **Immediate PATCH on status change**: Changing a task's status dropdown fires a `PATCH` request instantly without needing a separate submit button, providing a seamless UX.
10. **Live statistics dashboard**: The 4-card stats bar on the frontend always shows aggregate totals across all tasks (not just the currently filtered view), giving an accurate global snapshot.

---

## Out of Scope

The following were explicitly excluded as per the project spec:
- User authentication / login
- Any database other than SQLite
- Deployment or hosting
- Paid CSS frameworks

---

## Tech Stack

| Layer    | Technology                            |
|----------|---------------------------------------|
| Backend  | Python 3.13, Django 6, DRF 3.17       |
| Frontend | React 18, Vite 8, Vanilla CSS         |
| Database | SQLite (built-in)                     |
| CORS     | django-cors-headers 4.9               |
