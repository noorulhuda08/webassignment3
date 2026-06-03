# AI-Genius JWT Authentication Assignment

This is a basic Node.js and Express project for JWT authentication and role-based access control.

## Features

* User login
* Password hashing with bcrypt
* Access token using JWT
* Refresh token using cookie
* Protected routes
* Role-Based Access Control

## Technologies Used

* Node.js
* Express.js
* JWT
* bcryptjs
* dotenv
* cookie-parser
* Postman

## Test Users

### Admin

Email: [noor@webassig.com]
Password: noor123
Role: Admin

### Premium User

Email: [ayza@webassig.com]
Password: ayza123
Role: Premium_User

### Free User

Email: [irha@webassig.com]
Password: irha123
Role: Free_User

## How to Run

Install dependencies:

```bash
npm install
```

Run server:

```bash
npm run dev
```

Server runs on:

```txt
http://localhost:5000
```

## API Routes

### Login

```txt
POST /api/auth/login
```

### Refresh Token

```txt
POST /api/auth/refresh
```

### Free Model

```txt
GET /api/ai/free-model
```

Allowed for all logged-in users.

### Premium Model

```txt
POST /api/ai/premium-model
```

Allowed for Admin and Premium_User.

### Admin Purge Cache

```txt
DELETE /api/ai/purge-cache
```

Allowed for Admin only.

## Authorization Format

Use this format in headers:

```txt
Authorization: Bearer your_access_token_here
```

## Postman Collection

The project includes:

```txt
AI-Genius.postman_collection.json
```

Import this file in Postman and test the workflow.

## Environment Variables

Create a `.env` file using `.env.example`.

Example:

```env
PORT=5000
JWT_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
ACCESS_TOKEN_TIME=15m
REFRESH_TOKEN_TIME=7d
```
