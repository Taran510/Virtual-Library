# Virtual Library Management System

Virtual Library is a state-of-the-art, production-ready Virtual Library Management System designed with clean architectural boundaries, robust security logs, dynamic holds queueing, and local asset storage mechanisms.

---

## Technical Stack

* **Backend Engine**: Spring Boot 3.x (Java 17), Spring Security with stateless JWT filters, Spring Data MongoDB, MongoDB.
* **Frontend Web Client**: React (v18), TypeScript, Vite, Tailwind CSS, Material UI (MUI), Framer Motion, TanStack Query (React Query), Axios, Recharts.

---

## System Architecture & Data Schema

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : has
    USERS ||--o{ BORROW_RECORDS : borrows
    USERS ||--o{ RESERVATIONS : reserves
    USERS ||--o{ BOOK_REVIEWS : reviews
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ ACTIVITY_LOGS : performs
    CATEGORIES ||--o{ BOOKS : categorizes
    PUBLISHERS ||--o{ BOOKS : publishes
    BOOKS ||--o{ BOOK_AUTHORS : written_by
    AUTHORS ||--o{ BOOK_AUTHORS : writes
    BOOKS ||--o{ BORROW_RECORDS : borrowed
    BOOKS ||--o{ RESERVATIONS : reserved
    BOOKS ||--o{ BOOK_REVIEWS : reviewed
    BORROW_RECORDS ||--o| FINE_RECORDS : incurs
```

---

## API Mappings Cheat Sheet

### Authentication (`/api/auth`)
* `POST /api/auth/register` : User signup (emails token verification).
* `POST /api/auth/login` : Generates JWT credentials on successful sign-in.
* `GET /api/auth/verify?token=...` : Activates and verifies accounts.
* `POST /api/auth/forgot-password?email=...` : Emails reset links.
* `POST /api/auth/reset-password` : Resets credentials using recovery tokens.

### Catalog Inventory (`/api/books`)
* `GET /api/books` : Dynamic paginated, sortable, keyword search.
* `POST /api/books` : Adds a book to the collection *(Librarian/Admin)*.
* `PUT /api/books/{id}` : Adjusts book metadata *(Librarian/Admin)*.
* `DELETE /api/books/{id}` : Deletes a book *(Librarian/Admin)*.
* `POST /api/books/upload` : Handles media attachments for covers and PDF files.
* `POST /api/books/{id}/reviews` : Records book rating (1-5) and feedback.

### Leases & Circulation Desk (`/api/borrow`)
* `POST /api/borrow/checkout` : Issues a book to a user *(Librarian/Admin)*.
* `POST /api/borrow/return/{id}` : Completes a checkout lease, calculates overdue fines, and resolves reservation queues *(Librarian/Admin)*.
* `GET /api/borrow/user/{userId}` : Lists borrow history for a specific reader.
* `GET /api/borrow/active` : Lists active leases across the system.
* `GET /api/borrow/overdue` : Filters for items currently past their due dates.
* `GET /api/borrow/fines` : Lists all outstanding user fines.
* `POST /api/borrow/fines/{id}/pay` : Collects and settles penalty amounts.

---

## Quickstart Guide

### 1. Run the Backend
Make sure a MongoDB instance is running locally on port `27017`.

#### Local MongoDB Mode
1. Ensure MongoDB is running locally.
2. Optionally create the database in MongoDB shell:
   ```js
   use virtual_library
   ```
3. Start the backend from the `backend` folder:
   ```bash
   cd backend
   mvn spring-boot:run
   ```

The application will connect to `mongodb://localhost:27017/virtual_library` by default and seed initial roles/accounts automatically on startup.

### 2. Run the Frontend
Run the React Vite dev server:
```bash
cd frontend
npm install
npm run dev
```

### 3. Open Portal
Open browser contexts:
* **User Portal**: `http://localhost:5173`
* **API Documentation (Swagger UI)**: `http://localhost:8080/swagger-ui/index.html`

### 4. Seed User Accounts
Log in using one of the pre-seeded accounts:
* **Super Admin**: username: `admin` | password: `password123`
* **Librarian**: username: `librarian` | password: `password123`
* **Student/Reader**: username: `student` | password: `password123`
