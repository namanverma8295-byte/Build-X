# Build X — X/Twitter Clone

A responsive social media application built for the Coding Club IIT Guwahati Build X task.

## Tech Stack

### Frontend
- React
- Vite
- CSS
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcryptjs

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
- `backend/seed/` — Demo seed data

## Setup Instructions

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd task-A
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Configure the frontend

Create a `.env.local` file in the project root:

```env
VITE_API_URL=http://localhost:5000
```

### 4. Install backend dependencies

```bash
cd backend
npm install
```

### 5. Configure the backend

Create a `.env` file inside `backend/`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```

Replace the placeholder with your own MongoDB Atlas connection string.

### 6. Start the backend

From the `backend/` directory:

```bash
npm start
```

### 7. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local URL displayed by Vite.

## Demo Data

The backend includes a seed script at `backend/seed/seedData.js`.

Run it only after configuring your MongoDB connection:

```bash
node seed/seedData.js
```

Demo account:

- Username: `naman`
- Password: `BuildXDemo123`

## Environment Variables

Never commit actual `.env` or `.env.local` files or database credentials.

Use `.env.example` as a configuration reference.