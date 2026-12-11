# SpendWise

SpendWise is a responsive personal finance app built with the MERN stack. It helps you keep track of income and expenses, see where money goes, and set monthly spending plans. The React app uses a real Express API and MongoDB; dashboard totals and charts are calculated from the signed-in user's records.

## Features

- Register and sign in with a hashed password and a seven-day JWT session.
- View a dashboard with balance, monthly income and expenses, savings, recent activity, and interactive charts.
- Create, edit, search, filter, sort, and delete income and expense transactions.
- Set a monthly spending target and optional per-category limits; review utilization and past plans.
- Update your profile name and change your password.
- Create, edit, track, contribute to, and delete user-scoped savings goals.
- Responsive landing, authentication, and private application pages.
- User-scoped database operations, request validation, protected APIs, and security headers.

## Stack

- **Client:** React 18, Vite, React Router, Axios, Recharts, Lucide React, CSS
- **Server:** Node.js, Express, Mongoose, bcryptjs, JSON Web Tokens
- **Database:** MongoDB (local or MongoDB Atlas)

## Project structure

```text
SpendWise/
├── client/
│   ├── src/
│   │   ├── components/     # Shared layout, form, and protected route
│   │   ├── context/        # Authentication and notifications
│   │   ├── pages/          # Landing, auth, dashboard, transactions, budgets, goals, profile
│   │   ├── services/       # Axios API client
│   │   └── utils/          # Currency, date, and category helpers
│   └── package.json
├── server/
│   ├── controllers/        # API business logic
│   ├── middleware/         # Authentication and error handling
│   ├── models/             # User, transaction, budget, and savings goal schemas
│   ├── routes/              # REST API routes
│   └── server.js
└── README.md
```

## Requirements

- Node.js 18 or newer and npm
- MongoDB running locally, or a MongoDB Atlas connection string

## Run locally

1. Install the root development dependency and each app's packages:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. Configure the server:

   ```bash
   cp server/.env.example server/.env
   ```

   On Windows PowerShell, use `Copy-Item server/.env.example server/.env`.
   Set `MONGO_URI` to your local MongoDB URL or Atlas connection string. Replace
   `JWT_SECRET` with a random secret of at least 32 characters. Keep `.env`
   private; it is excluded by `.gitignore`.

3. Optional: copy `client/.env.example` to `client/.env` and set `VITE_API_URL`
   if the API is not at `http://localhost:5000/api`.

4. Start both apps from the project root:

   ```bash
   npm run dev
   ```

   Or start them separately with `npm run dev --prefix server` and
   `npm run dev --prefix client`. Open [http://localhost:5173](http://localhost:5173).
   The API health check is at `http://localhost:5000/api/health`.

The backend will not start until MongoDB is reachable and the server environment
variables are configured. This project does not include database credentials or
seeded demo accounts.

## Environment variables

`server/.env`:

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | API port; defaults to `5000`. |
| `MONGO_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Random secret of at least 32 characters for signing tokens. |
| `CLIENT_URL` | No | Allowed frontend origin; defaults to `http://localhost:5173`. Multiple origins may be comma-separated. |
| `NODE_ENV` | No | Set to `production` when deployed. |

`client/.env`:

| Variable | Required | Description |
|---|---|---|
| `VITE_API_URL` | No | API base URL; defaults to `http://localhost:5000/api`. |

## API reference

All endpoints except registration, login, and the health check require
`Authorization: Bearer <token>`. JSON request bodies use `Content-Type:
application/json`. Errors return a JSON object with a `message`.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | API health check |
| `POST` | `/api/auth/register` | Create an account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Sign in (`email`, `password`) |
| `GET` | `/api/auth/me` | Get the current account |
| `GET` | `/api/transactions` | List; optional `search`, `type`, `category`, `startDate`, `endDate`, `sort` filters |
| `POST` | `/api/transactions` | Create a transaction |
| `PUT` | `/api/transactions/:id` | Update a transaction |
| `DELETE` | `/api/transactions/:id` | Delete a transaction |
| `GET` | `/api/dashboard/summary` | Balance, monthly totals, recent activity |
| `GET` | `/api/dashboard/monthly` | Six-month income and expense series |
| `GET` | `/api/dashboard/categories` | Current-month expense totals by category |
| `GET` | `/api/budgets` | List budgets with calculated spending |
| `POST` | `/api/budgets` | Create or save a monthly budget |
| `PUT` | `/api/budgets/:id` | Update a budget |
| `DELETE` | `/api/budgets/:id` | Delete a budget |
| `GET` | `/api/goals` | List the signed-in user's savings goals |
| `POST` | `/api/goals` | Create a savings goal |
| `GET` | `/api/goals/:id` | Read a goal and its contribution history |
| `PUT` | `/api/goals/:id` | Update goal details |
| `DELETE` | `/api/goals/:id` | Delete a goal and its contribution history |
| `POST` | `/api/goals/:id/contributions` | Add a contribution; requires a UUID `Idempotency-Key` header |
| `GET` | `/api/users/profile` | Read profile details |
| `PUT` | `/api/users/profile` | Update profile name |
| `PUT` | `/api/users/change-password` | Change password (`currentPassword`, `newPassword`) |

Transactions use `title`, positive `amount`, `type` (`income` or `expense`),
type-appropriate `category`, `date`, and optional `description` and
`paymentMethod`. A budget uses `month` (1–12), `year`, `totalBudget`, and an
optional `categoryBudgets` array of `{ "category": "Food", "limit": 400 }`.
Savings goals use `title`, positive `targetAmount`, date-only `targetDate`, and
an optional `description`. Contributions use `{ "amount": 500 }` and a unique
UUID in the `Idempotency-Key` header per goal. Reusing the same key and amount
is safe; reusing it with a different amount returns `409 Conflict`. Savings
goals and contributions do not create or alter transactions, balances, or budgets.

## Deployment

### Frontend on Vercel

Import the project and set the Vercel project root to `client`. Vercel detects
Vite; use `npm run build` and `dist` if prompted. Set `VITE_API_URL` to the
deployed API URL ending in `/api`. The included `client/vercel.json` sends
client-side routes back to the app.

### API on Render

Create a Web Service with `server` as its root directory, `npm install` as the
build command, and `npm start` as the start command. Configure `MONGO_URI`,
`JWT_SECRET`, `CLIENT_URL` (the deployed frontend origin), and optionally
`NODE_ENV=production` in the Render environment settings.

### MongoDB Atlas

Create a cluster and database user in Atlas, allow the API host to connect, and
copy the generated connection string into `MONGO_URI`. Do not put database
credentials in source control or the client.

## Screenshots

Screenshots can be added here after running the application.

## Checks

Run `npm run build --prefix client` to build the production frontend. A real
end-to-end check of authentication and persistence requires a reachable MongoDB
instance and configured server environment variables. Run
`npm test --prefix server` for the backend validation tests.
