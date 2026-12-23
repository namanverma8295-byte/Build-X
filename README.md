# Build X — X/Twitter Clone

A responsive social media application built for the Coding Club IIT Guwahati Build X task.

## Tech Stack

**Frontend**
- React
- Vite
- CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcryptjs
- JSON Web Tokens

## Features

- User registration and login
- User onboarding
- Create and delete posts
- Reply to posts
- Like and repost
- Bookmark posts
- User profiles
- Follow and unfollow users
- Explore and search
- Trending hashtags
- Notifications
- Responsive mobile layout

## Project Structure

- `src/` — React frontend
- `backend/` — Express backend
- `backend/models/` — Mongoose models
- `backend/controllers/` — Backend controllers
- `backend/routes/` — API routes
- `backend/seed/` — Database seed script

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/namanverma8295-byte/Build-X.git
cd Build-X
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure frontend environment

Create `.env.local` in the project root:

```env
VITE_API_URL=http://localhost:5000
```

### 4. Install backend dependencies

```bash
cd backend
npm install
```

### 5. Configure backend environment

Create `.env` inside `backend/`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Replace the placeholder with your own MongoDB Atlas connection string.

### 6. Seed the database

From the `backend/` directory:

```bash
npm run seed
```

This populates the database with demo users and posts. Running it again resets the seeded collections.

### 7. Start the backend

```bash
npm start
```

For development with automatic restarts:

```bash
npm run dev
```

### 8. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local URL displayed by Vite.

## Demo Account

- Username: `naman`
- Password: `BuildXDemo123`

## Environment Variables

Never commit actual `.env` or `.env.local` files or database credentials.

Use `backend/.env.example` as a configuration reference.