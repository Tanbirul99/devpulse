# DevPulse — Issue & Feature Tracker

A collaborative platform for software teams to report bugs and suggest features.

## Live URL

`https://devpulse-e6s7.onrender.com/`

## Features

- User registration and login with JWT authentication
- Role-based access control (contributor / maintainer)
- Create, view, update, and delete issues
- Filter issues by type and status
- Sort issues by newest or oldest

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js (LTS) |
| Language | TypeScript |
| Framework | Express.js |
| Database | PostgreSQL (NeonDB) |
| Auth | bcrypt + jsonwebtoken |
| Driver | native pg (raw SQL) |

## Local Setup

```bash
git clone https://github.com/Tanbirul99/devpulse.git
cd devpulse
npm install
cp .env.example .env   # fill in your values
npm run dev
```

## Environment Variables

```
DATABASE_URL=postgresql://neondb_owner:npg_wosf6m5FqHud@ep-curly-hall-aoim38ux-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
JWT_SECRET=a6ae76631a6540c086f8ae5f2ba3eb5adfc0f04d3d066d8bb9ad4b53014d26cd48d16b58aa1f7415933f5a81a4d7a97a
PORT=3000
NODE_ENV=development
```

## API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/signup | Public |
| POST | /api/auth/login | Public |
| POST | /api/issues | Authenticated |
| GET | /api/issues | Public |
| GET | /api/issues/:id | Public |
| PATCH | /api/issues/:id | Authenticated |
| DELETE | /api/issues/:id | Maintainer only |

### Authentication

Pass the JWT token directly in the Authorization header:

```
Authorization: <token>
```

### Query Parameters — GET /api/issues

| Param | Values | Default |
|-------|--------|---------|
| sort | newest, oldest | newest |
| type | bug, feature_request | — |
| status | open, in_progress, resolved | — |

## Database Schema

### users
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | Auto-increment |
| name | VARCHAR(150) | Required |
| email | VARCHAR(150) | Unique, required |
| password | VARCHAR(255) | Hashed, never returned |
| role | VARCHAR(20) | contributor \| maintainer |
| created_at | TIMESTAMPTZ | Auto |
| updated_at | TIMESTAMPTZ | Auto |

### issues
| Column | Type | Notes |
|--------|------|-------|
| id | SERIAL PK | Auto-increment |
| title | VARCHAR(150) | Required, max 150 chars |
| description | TEXT | Required, min 20 chars |
| type | VARCHAR(20) | bug \| feature_request |
| status | VARCHAR(20) | open \| in_progress \| resolved |
| reporter_id | INTEGER | References users.id |
| created_at | TIMESTAMPTZ | Auto |
| updated_at | TIMESTAMPTZ | Auto |
