# TicketDesk — Support Ticket Management System

A full-stack support ticket management platform built with **React.js, Node.js, Express.js, and MongoDB**. It provides a centralized workspace where users can raise support requests, track their progress, and communicate with administrators.

Administrators can manage tickets, control priorities, update statuses, and monitor activity across the workspace.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Authentication and Authorization](#authentication-and-authorization)
- [Database Design](#database-design)
- [API Documentation](#api-documentation)
- [Event-Driven Activity Logging](#event-driven-activity-logging)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Testing](#testing)
- [Future Improvements](#future-improvements)

---

## Overview

TicketDesk was developed to simplify support request management through a role-based ticketing system.

The application provides two primary roles:

- **User:** Can create support tickets, track their status, edit eligible tickets, and communicate through comments.
- **Admin:** Can access tickets across the workspace, manage ticket statuses and priorities, respond to users, and monitor ticket activity.

The application follows a REST API architecture, with a React frontend communicating with an Express backend and MongoDB database.

## Features

### 1. Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only cookies for session handling.
- Role-based access control.
- Protected routes and API endpoints.

### 2. Ticket Management
- Create and manage support tickets.
- View ticket details and descriptions.
- Track ticket status:
  - Open
  - In Progress
  - Resolved
  - Closed
- Assign ticket priorities:
  - Low
  - Medium
  - High
- Users can edit or delete their own open tickets.
- Administrators can manage tickets across the workspace.

### 3. Comments and Conversations
- Users can add comments to their tickets.
- Administrators can respond to any ticket.
- Comments are associated with their respective ticket and user.
- Conversation history is displayed on the ticket details page.

### 4. Admin Dashboard
- View all support tickets.
- Monitor total, open, in-progress, and resolved tickets.
- Search tickets by title and category.
- Filter tickets by status and priority.
- Access requester information.
- Manage ticket details and status.

### 5. Event-Driven Activity Logging
- Uses Node.js EventEmitter to handle ticket events.
- Records important actions in MongoDB.
- Displays an activity timeline for individual tickets.

Supported events include:
- Ticket Created
- Ticket Updated
- Status Changed
- Comment Added
- Ticket Resolved

### 6. User Interface
- Public landing page.
- Login and registration pages.
- Responsive dashboard.
- Ticket creation form.
- Detailed ticket view.
- Comments and activity timeline.
- Password visibility toggle.

---

## Screenshots

Add screenshots of the actual application here.

| Landing Page | Login Page |
|---|---|
| `![Landing Page](screenshots/home.png)` | `![Login Page](screenshots/login.png)` |

| Dashboard | Ticket Details |
|---|---|
| `![Dashboard](screenshots/dashboard.png)` | `![Ticket Details](screenshots/ticket-details.png)` |

Create a `screenshots` folder in the repository and add the corresponding images before publishing these previews.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Node.js |
| Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Hashing | bcryptjs |
| API Communication | Axios |
| Routing | React Router |
| Event Handling | Node.js EventEmitter |
| Icons | Lucide React |
| Version Control | Git and GitHub |

---

## System Architecture

TicketDesk follows a client-server architecture.

```mermaid
flowchart TD
    A[React Frontend] --> B[Axios API Requests]
    B --> C[Express REST API]
    C --> D[Authentication Middleware]
    D --> E[Route Controllers]
    E --> F[(MongoDB Database)]
    E --> G[Node.js EventEmitter]
    G --> H[Event Listeners]
    H --> I[(Activity Logs)]
```

### Request Flow

1. A user interacts with the React frontend.
2. Axios sends an HTTP request to the Express backend.
3. Authentication middleware verifies the user's session.
4. Route controllers process the request and enforce permissions.
5. Mongoose interacts with MongoDB.
6. Relevant ticket events are emitted.
7. Event listeners create activity log records.

---

## Project Structure

```text
TicketDesk/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── activityController.js
│   │   ├── authController.js
│   │   ├── commentController.js
│   │   └── ticketController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── ActivityLog.js
│   │   ├── Comment.js
│   │   ├── Ticket.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── activityRoutes.js
│   │   ├── authRoutes.js
│   │   ├── commentRoutes.js
│   │   └── ticketRoutes.js
│   │
│   ├── utils/
│   │   ├── activityLogger.js
│   │   ├── eventEmitter.js
│   │   └── eventListeners.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── CreateTicket.jsx
│   │   │   └── TicketDetails.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Authentication and Authorization

### Authentication Flow

TicketDesk uses JWT-based authentication with HTTP-only cookies.

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend
    participant B as Express Backend
    participant DB as MongoDB

    U->>F: Submit login credentials
    F->>B: POST /api/auth/login
    B->>DB: Find user by email
    DB-->>B: User information
    B->>B: Compare password using bcrypt
    B->>B: Generate JWT
    B-->>F: Set HTTP-only authentication cookie
    F-->>U: Redirect to dashboard
```

### Authorization Rules

| Action | User | Admin |
|---|---|---|
| Create ticket | Yes | Not restricted by admin role |
| View own tickets | Yes | Yes |
| View all tickets | No | Yes |
| Edit own open tickets | Yes | Yes |
| Change ticket status | No | Yes |
| Change ticket priority | No | Yes |
| Delete own open tickets | Yes | Yes |
| Comment on own tickets | Yes | Yes |
| Comment on any ticket | No | Yes |

Authorization is enforced on the backend rather than relying only on frontend visibility.

---

## Database Design

MongoDB is used as the primary database, with Mongoose providing schema definitions and database interaction.

### Main Collections

| Collection | Purpose |
|---|---|
| Users | Stores user accounts, credentials, and roles |
| Tickets | Stores support requests and their current status |
| Comments | Stores ticket conversations |
| ActivityLogs | Stores ticket activity history |

### Relationships

```mermaid
erDiagram
    USER ||--o{ TICKET : creates
    USER ||--o{ COMMENT : writes
    TICKET ||--o{ COMMENT : contains
    TICKET ||--o{ ACTIVITY_LOG : records
    USER ||--o{ ACTIVITY_LOG : performs
```

- A user can create multiple tickets.
- Each ticket references its creator.
- A ticket can contain multiple comments.
- Each comment references its author and ticket.
- A ticket can have multiple activity log entries.

---

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| POST | `/auth/logout` | Log out the current user |
| GET | `/auth/me` | Retrieve current user information |

### Ticket APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tickets` | Create a ticket |
| GET | `/tickets` | Retrieve accessible tickets |
| GET | `/tickets/:id` | Retrieve ticket details |
| PUT | `/tickets/:id` | Update a ticket |
| DELETE | `/tickets/:id` | Delete a ticket |

### Comment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/comments/:ticketId` | Add a comment |
| GET | `/comments/:ticketId` | Retrieve ticket comments |

### Activity APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/activity/:ticketId` | Retrieve ticket activity history |

**Authentication:** Protected endpoints require a valid authentication session. Access permissions are determined by user role and ticket ownership.

---

## Event-Driven Activity Logging

TicketDesk uses Node.js EventEmitter to separate event generation from activity logging.

When a ticket-related action occurs, the backend emits an event. Registered listeners process the event and create activity records in MongoDB.

### Event Flow

```mermaid
flowchart TD
    A[Ticket Controller] --> B[Emit Event]
    B --> C[EventEmitter]
    C --> D[Registered Event Listener]
    D --> E[Activity Logger]
    E --> F[(ActivityLog Collection)]
```

This approach helps keep activity tracking separate from the main business logic and makes event handling easier to maintain.

---

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB local installation or MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Dnamanish/TicketDesk.git

cd TicketDesk
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory.

Configure the environment variables according to your backend configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite normally starts the frontend at:

```text
http://localhost:5173
```

Ensure the Axios configuration in `frontend/src/services/api.js` points to the correct backend URL.

---

## Environment Variables

Example configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Use the exact variable names expected by the backend code.

**Security:** Never commit `.env` files, database credentials, or JWT secrets to GitHub. Configure production environment variables through the hosting provider.

---

## Testing

The application has been manually tested using PowerShell HTTP requests.

Verified scenarios include:

- Successful and unsuccessful login.
- Duplicate user registration prevention.
- Unauthorized access to protected routes.
- Preventing users from accessing another user's tickets.
- Preventing unauthorized ticket updates and deletions.
- Preventing normal users from changing ticket status and priority.
- Allowing administrators to manage tickets across the workspace.
- Ticket creation and dashboard visibility.

Automated test coverage has not yet been documented.

---

## Future Improvements

- Automated backend and frontend testing.
- Email notifications for ticket updates.
- Pagination and sorting for larger ticket collections.
- Advanced dashboard analytics.
- Enhanced search capabilities.
- Production deployment and monitoring.

---

## Author

**D. Namanish**

GitHub: [@Dnamanish](https://github.com/Dnamanish)

Project Repository: [TicketDesk](https://github.com/Dnamanish/TicketDesk)

---

*TicketDesk — Support requests, organized.*
