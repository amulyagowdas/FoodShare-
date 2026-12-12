# FoodShare – Food Donation Management System

A MERN-stack project with four roles:
- Donor: creates food listings and approves/rejects requests.
- NGO: browses available food and requests donations.
- Volunteer: browses approved/assigned pickup opportunities and marks collection/delivery.
- Admin: manages users and monitors listings and requests.

## Requirements
- Node.js 18+
- MongoDB local or MongoDB Atlas
- VS Code

## 1. Configure the backend
Open a terminal in `FoodShare/backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and update `MONGO_URI` and `JWT_SECRET`.

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

## 2. Create the first admin
In another terminal in `FoodShare/backend`:

```bash
npm run create-admin
```

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env` before running it.
The public registration page intentionally does not allow users to register as admin.

## 3. Start the frontend
Open another terminal in `FoodShare/frontend`:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## 4. Suggested demo
1. Register a Donor account and add a food listing.
2. Register an NGO account in another browser/incognito window and request the listing.
3. Sign in as the Donor and approve the request.
4. Register/sign in as a Volunteer and view approved pickups, then mark the pickup as collected and delivered.
5. Sign in as Admin to view platform users, food listings and requests.

## Workflow and safeguards
- Public roles: `donor`, `ngo`, `volunteer`.
- Admin is created only by the backend seed script.
- NGO requests start as `pending`; the donor must approve them.
- A volunteer can claim an approved request. Only that volunteer can update collection/delivery progress.
- Food listing status: `available`, `requested`, `collected`, `delivered`.
- This is an academic starter project. Before real-world deployment, add email verification, password reset, rate limiting, audit logs, image scanning, stronger validation, privacy review and food-safety procedures. The app does not certify food safety.

## Project structure

```text
FoodShare/
├── backend/
│   ├── config/db.js
│   ├── middleware/auth.js
│   ├── models/
│   ├── routes/
│   ├── scripts/createAdmin.js
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   ├── api.js
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```
