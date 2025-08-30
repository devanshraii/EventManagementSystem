# Event Management System

Simple event management system with Node/Express backend and React + Vite frontend.

## Tech
- Backend: Node.js, Express, better-sqlite3
- Frontend: React (Vite), Tailwind CSS
- Auth: JWT (simple email/password flow)

## Requirements
- Node.js 18+ (recommended)
- npm

## Setup Backend
1. cd backend
2. npm install
3. create .env (see .env)

4. npm run migrate (optional — DB auto-inits on first run)
5. npm start

By default server runs at http://localhost:4000

## Setup Frontend
1. cd frontend
2. npm install
3. create file `frontend/.env` if you want to set API base:
   VITE_API_BASE=http://localhost:4000/api
4. npm run dev

Visit http://localhost:5173 (Vite default) to use the app.

## API Endpoints (brief)
- POST /api/auth/register — register user {email,name,password}
- POST /api/auth/login — login {email,password} returns token
- POST /api/events — create event (auth)
- GET /api/events — list upcoming events
- GET /api/events/:id — event details
- PUT /api/events/:id — update (creator only)
- DELETE /api/events/:id — delete (creator only)
- POST /api/events/:id/register — register (auth)
- DELETE /api/events/:id/register — cancel (auth)
- GET /api/users/:id/registrations — get user's registrations

## Notes
- DB is stored at backend/data/events.db
- Only creators may edit/delete their events.
- Capacity checks are enforced server-side.

<img width="1920" height="910" alt="Screenshot (422)" src="https://github.com/user-attachments/assets/5d3ff7a8-f3dc-4e8c-a39a-6aee3fc59a60" />
