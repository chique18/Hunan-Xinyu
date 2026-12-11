# Mine Human Resources Management System

## Overview

Mine HRMS is a full-stack Node.js/Express and MongoDB application with a responsive vanilla HTML, CSS and JavaScript frontend. It includes authentication, RBAC, departments, sites, shifts, employees, monthly rosters, attendance, leave, dashboard metrics and reports.

## Prerequisites

- Node.js 18 or newer
- MongoDB 6 or newer

## Setup

1. Install backend dependencies:

   ```bash
   cd mine-hrms/backend
   npm install
   ```

2. Copy `.env.example` to `.env` and configure:

   ```dotenv
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/mine_hrms
   JWT_SECRET=use-a-long-random-production-secret
   JWT_EXPIRES_IN=8h
   CORS_ORIGIN=http://localhost:5000
   ADMIN_EMAIL=admin@mine.local
   ADMIN_PASSWORD=ChangeMeNow!123
   ```

3. Start MongoDB, then seed configuration and the initial administrator:

   ```bash
   npm run seed
   npm start
   ```

4. Open `http://localhost:5000/login.html`.

The seed creates the six specified departments and the initial D/N/O/L/S/A/T/H roster codes.

For a new administrator account, change `ADMIN_EMAIL` and `ADMIN_PASSWORD` before running the seed. Rotate the initial password after first login. Do not commit `.env` or real credentials.

## API

The frontend uses `/api` REST endpoints. Main route groups:

- `/api/auth`
- `/api/users`
- `/api/departments`
- `/api/sites`
- `/api/shifts`
- `/api/employees`
- `/api/rosters`
- `/api/attendance`
- `/api/leave`
- `/api/dashboard`
- `/api/reports`

## Testing

```bash
cd backend
npm test
```
