# Client Management System — ClientFlow

A responsive full-stack CRM-style Client Management System built with **HTML, CSS, JavaScript, Node.js, Express.js and MongoDB**.

## Features

- User registration and login with hashed passwords and JWT authentication
- Personal client directory (each account sees only its own records)
- Create, view, update, search, filter and delete clients
- Client status tracking: Lead, Active and Inactive
- Client category, company, email, phone and notes
- Task and follow-up management linked to clients
- Task due dates and status tracking
- Dashboard with client and task statistics
- Responsive desktop and mobile layout
- REST API with protected routes

## Tech stack

- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Authentication: JSON Web Token, bcryptjs

## Project structure

```text
client-management-system/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── src/
│   ├── middleware/auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Client.js
│   │   └── Task.js
│   └── routes/
│       ├── authRoutes.js
│       ├── clientRoutes.js
│       └── taskRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

## Requirements

- Node.js 18+
- MongoDB Community Server or a MongoDB Atlas database
- npm

## Run locally

1. Extract or clone this repository.
2. Open the project folder in VS Code.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the project root using `.env.example` as a guide:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/client_management
   JWT_SECRET=replace_with_a_long_random_secret
   ```

   For MongoDB Atlas, use your own connection string as `MONGODB_URI`.

5. Start the server:

   ```bash
   npm run dev
   ```

   Or use `npm start`.

6. Open **http://localhost:5000** in your browser and create an account.

## API endpoints

All client and task endpoints require this request header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Login and receive a token |

### Clients

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/clients` | List your clients |
| POST | `/api/clients` | Create a client |
| GET | `/api/clients/:id` | Get one client |
| PUT | `/api/clients/:id` | Update a client |
| DELETE | `/api/clients/:id` | Delete a client |

Optional query parameters for `GET /api/clients`: `search` and `status`.

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List your tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## GitHub setup

Create a new GitHub repository, then run these commands from the project folder:

```bash
git init
git add .
git commit -m "Initial Client Management System"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your own repository URL.

## Important security notes

This is an educational starter project. Before using it with real customer data, add production-grade validation, rate limiting, secure deployment settings, password reset, audit logging, backups, and HTTPS. Never commit `.env` or expose your JWT secret.
