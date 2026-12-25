# Odommo Server

REST API for **Odommo** ("unstoppable" in Bengali), a platform that connects blood donors with people in need across Bangladesh. It stores donation requests, donors, volunteers and funding, and enforces every permission rule.

- **Live API:** https://odommo-blood-server.vercel.app
- **Health check:** https://odommo-blood-server.vercel.app/api/health
- **Live site:** https://odommo-blood.vercel.app
- **Client repository:** https://github.com/kfreza/odommo

## Test accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@odommo.test` | `Admin@123` |
| Volunteer | `volunteer@odommo.test` | `Volunteer@123` |
| Donor | `donor@odommo.test` | `Donor@123` |

To try a payment, use Stripe's test card `4242 4242 4242 4242` with any future expiry date and any CVC.

The accounts are created by `npm run seed:users` in the client repository.

## Key features

- **JWT-protected API with three roles:** donor, volunteer and admin. The role and status are read from the database on every request, so a role change or a block works at once.
- **Donation requests:** create, edit, delete, filter by status, and page through results. The status goes from `pending` to `inprogress` to `done` or `canceled`, and only one person can become the donor, even if two confirm at the same moment.
- **Urgency levels:** critical and urgent requests come first in the public list.
- **Donor search** by blood group, district and upazila. Emails are only sent to logged-in users.
- **Donor eligibility:** a finished donation saves the donor's last donation date, and search can show only people who can donate again (120 days later).
- **Volunteer applications:** users apply, and admins approve or reject.
- **Funding with Stripe Checkout:** the amount and payment status are read from Stripe, never from the browser.
- **Dashboard statistics:** totals, requests by status, and requests per day, week and month (Bangladesh time).
- **AI assistant** for blood donation questions, using Google Gemini, with a backup model and a limit of 15 questions per 5 minutes for each visitor.
- **Validation and one response format** for every route, with clear error messages.

## Tech stack

Node.js, Express 5, TypeScript, MongoDB Atlas (native driver), hosted on Vercel.

| Package | Used for |
|---|---|
| `express` | HTTP server and routing |
| `mongodb` | Database driver |
| `jsonwebtoken` | Verifying the API token |
| `zod` | Validating request bodies, queries and ids |
| `cors` | Allowing only the client's address |
| `stripe` | Payments |
| `@google/genai` | AI assistant |
| `express-rate-limit` | Limiting chat questions |
| `dotenv` | Reading `.env` locally |

Development: `typescript`, `tsx` and type packages.

## API

All paths start with `/api`. **Login** means a valid token is needed, in the header `Authorization: Bearer <token>`. The client creates the token after login; it is signed with the shared `JWT_SECRET`.

### General

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Server and database status |
| GET | `/search` | Public | Find donors: `bloodGroup`, `district`, `upazila`, `eligible=true` |
| POST | `/chat` | Public | Ask the AI assistant |
| GET | `/stats` | Admin, volunteer | Dashboard numbers |

### Users

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/users/me` | Login | Own profile |
| PATCH | `/users/me` | Login | Update own profile (not the email, role or status) |
| GET | `/users` | Admin | All users, filter by `status` |
| PATCH | `/users/:id/status` | Admin | Block or unblock |
| PATCH | `/users/:id/role` | Admin | Make donor, volunteer or admin |

Admins cannot change their own role or status, so the site never loses its last admin by accident.

### Donation requests

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/donation-requests/pending` | Public | Open requests, most urgent first, without contact details |
| POST | `/donation-requests` | Login, not blocked | Create a request |
| GET | `/donation-requests/my` | Login | Own requests, filter by `status` |
| GET | `/donation-requests/my-donations` | Login | Requests the user offered to donate to, filter by `status` |
| GET | `/donation-requests` | Admin, volunteer | All requests, filter by `status` |
| GET | `/donation-requests/:id` | Login | Full details |
| PATCH | `/donation-requests/:id` | Owner, admin | Edit, until it is done or canceled |
| DELETE | `/donation-requests/:id` | Owner, admin | Delete |
| PATCH | `/donation-requests/:id/donate` | Login, not the owner | Become the donor |
| PATCH | `/donation-requests/:id/status` | Owner, admin, volunteer | Mark as `done` or `canceled` |

### Volunteer applications

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/volunteer-requests` | Login, not blocked | Apply (one waiting application at a time) |
| GET | `/volunteer-requests/my` | Login | Own latest application |
| GET | `/volunteer-requests` | Admin | All applications, filter by `status` |
| PATCH | `/volunteer-requests/:id` | Admin | Approve or reject |

### Funding

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/fundings` | Login | All funds, without emails |
| POST | `/fundings/checkout` | Login | Start a Stripe payment, ৳100 to ৳5,00,000 |
| POST | `/fundings/confirm` | Login | Save the payment after Stripe confirms it |

### Responses

Lists accept `?page=1&limit=10` (at most 50 per page) and return `meta`:

```json
{
  "success": true,
  "message": "Pending donation requests loaded",
  "data": [],
  "meta": { "page": 1, "limit": 10, "total": 0, "totalPages": 0 }
}
```

Errors use the matching status code (400, 401, 403, 404, 409, 429 or 5xx). `errors` is only there for invalid input:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{ "field": "bloodGroup", "message": "Please choose a blood group" }]
}
```

## Run locally

You need Node.js 22 or newer, a MongoDB Atlas database and a Stripe sandbox key.

```bash
git clone https://github.com/kfreza/odommo-server.git
cd odommo-server
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

The API runs at http://localhost:5050. Check http://localhost:5050/api/health.

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | Yes | Atlas connection string, same database as the client |
| `JWT_SECRET` | Yes | Must be the same as in the client |
| `STRIPE_SECRET_KEY` | Yes | Sandbox key (`sk_test_...`) |
| `DB_NAME` | No | Database name, default `odommo` |
| `CLIENT_URL` | No | Allowed site addresses, comma separated, default `http://localhost:3000` |
| `AI_API_KEY` | No | Google Gemini key; without it only the assistant is off |
| `AI_MODEL` | No | Gemini model, default `gemini-3.5-flash-lite` |
| `PORT` | No | Local port, default `5050` |

| Script | What it does |
|---|---|
| `npm run dev` | Start and restart on changes |
| `npm run build` | Compile to `dist` |
| `npm start` | Run the compiled server |
| `npm run typecheck` | Check types only |

## Project structure

```text
src/
├── app.ts         Express app (Vercel starts here)
├── index.ts       Local start: connect the database, then listen
├── routes.ts      Mounts every module under /api
├── config/        Environment, database, CORS, Stripe, Gemini
├── middlewares/   Login and roles, validation, rate limit, errors
├── modules/       One folder per feature: routes, controller, service, validation
├── constants/     Blood groups, statuses, roles
├── types/         Shared types
└── utils/         Small helpers
```

## Deployment

Hosted on Vercel; `vercel.json` sets the Express preset and the Mumbai region, close to the database. Set the variables above in the project settings (except `PORT`), and set `CLIENT_URL` to the live site's address.
