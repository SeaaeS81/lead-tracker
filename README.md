# Lead Tracker – Mini CRM

A lightweight CRM for managing leads with comments, search, filtering, and pagination.

## Run with Docker (recommended)

```bash
docker compose up --build
After startup:

Frontend: http://localhost:3000

Backend API: http://localhost:3001/api

Swagger docs: http://localhost:3001/api/docs

Local setup (without Docker)
Backend (NestJS)
bash
cd backend
cp .env.example .env
npm install
npm run start:dev
Frontend (Next.js)
bash
cd frontend
cp .env.example .env
npm install
npm run dev
Environment variables
Backend (.env)
text
MONGODB_URI=mongodb://localhost:27017/lead_tracker
PORT=3001
Frontend (.env)
text
NEXT_PUBLIC_API_URL=http://localhost:3001/api
API endpoints
Method	Endpoint	Description
GET	/api/leads?page=&limit=&status=&q=&sort=&order=	List leads (paginated, filter, search)
POST	/api/leads	Create a lead
GET	/api/leads/:id	Get lead details
PATCH	/api/leads/:id	Update a lead
DELETE	/api/leads/:id	Delete a lead
GET	/api/leads/:id/comments	Get comments for a lead
POST	/api/leads/:id/comments	Add a comment
Tech stack
Backend: NestJS, MongoDB, Mongoose, Swagger

Frontend: Next.js 14 (App Router), TailwindCSS, TypeScript

DevOps: Docker, docker-compose

What's missing / improvements
All requirements completed. Potential improvements:

Add unit/e2e tests

User authentication (not required)

Real-time updates with WebSockets