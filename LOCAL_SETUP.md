# SmartPark CRPMS - Local Setup Guide

## Prerequisites
- **Node.js** and npm installed
- **MongoDB** running locally on `mongodb://localhost:27017`

## Setup Instructions

### 1. Database Setup
Make sure MongoDB is running locally. You can start it with:
```bash
mongod
```

### 2. Install Dependencies
From the root directory:
```bash
npm install
```

### 3. Environment Configuration
A `.env` file has been created with the following settings:
- **MONGODB_URI**: `mongodb://localhost:27017/crpms`
- **PORT**: 3000 (Backend server)
- **VITE_PORT**: 5173 (Frontend development server)

## Running the Application

### Option 1: Run Backend and Frontend in Separate Terminals

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
The backend will run on `http://localhost:3000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
The frontend will run on `http://localhost:5173`

### Option 2: Run Both from Root Directory
```bash
npm run dev:server  # Terminal 1 - Backend
npm run dev:client  # Terminal 2 - Frontend
```

## API Configuration
- Frontend is configured to proxy API requests to `http://localhost:3000/api`
- All backend routes are available at `http://localhost:3000/api/*`

## Database
- MongoDB connection: `mongodb://localhost:27017/crpms`
- The server will start automatically once MongoDB is connected
- If needed, seed the database with: `npm run seed`

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB service is running
- Check that `mongodb://localhost:27017/crpms` is accessible

### Port Already in Use
- Backend: Change `PORT` in `.env` file
- Frontend: Set `VITE_PORT` in `.env` file

### API Not Connecting
- Verify the proxy configuration in `frontend/vite.config.js` points to `http://localhost:3000`

## Important Files
- `.env` - Environment variables (database connection, ports, secrets)
- `backend/server.js` - Main server file
- `frontend/vite.config.js` - Frontend build configuration with API proxy
