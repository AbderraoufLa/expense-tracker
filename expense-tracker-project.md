# Expense Tracker — Project Description

## What is it?

A full-stack personal finance web application that lets users log, categorize, and analyze their daily expenses. The goal is simple: give users a clear, honest picture of where their money goes every month — without the bloat of banking apps or the friction of spreadsheets.

Users create an account, log expenses with a category and date, set a monthly budget, and instantly see visual breakdowns of their spending. They can filter by date range, export their data as CSV or PDF, and upload receipt images per transaction. The app is designed to feel fast, personal, and frictionless.

---

## Core functionality

**Authentication**
- Register and login with email and password
- JWT-based auth with protected routes
- Persistent sessions via refresh tokens
- Password reset flow via email

**Expense management**
- Add, edit, and delete expenses
- Each expense has: amount, category, date, title, optional note, optional receipt image
- Recurring expense flag (e.g. monthly subscriptions auto-populate)
- Bulk delete and bulk category reassignment

**Categories**
- Default categories: Food, Housing, Transport, Health, Subscriptions, Entertainment, Utilities, Other
- User can create, rename, and color-code custom categories

**Dashboard**
- Monthly summary: total spent, budget remaining, transaction count, biggest expense
- Spending by category — horizontal bar chart
- Spending over time — line chart (daily or weekly view)
- Recent transactions list with category pills
- Budget progress bar with percentage used

**Filtering and search**
- Filter by date range, category, amount range
- Search by transaction title
- Sort by date, amount, or category

**Export**
- CSV export of filtered transactions
- PDF monthly report with charts and summary

**Receipt uploads**
- Upload image per transaction (JPEG/PNG, max 5MB)
- Stored via Cloudinary, URL saved in DB
- Viewable in transaction detail modal

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| File uploads | Multer + Cloudinary |
| Email | Nodemailer |
| Deployment | Vercel (frontend), Railway (backend), MongoDB Atlas (DB) |

---

## Data models

**User**
```
id, email, password (hashed), name, createdAt
```

**Expense**
```
id, userId, title, amount, category, date, note, receiptUrl, isRecurring, createdAt
```

**Budget**
```
id, userId, month, year, limit
```

**Category**
```
id, userId, name, color, isDefault
```

---

## Pages / routes

| Route | Page |
|---|---|
| `/` | Landing page |
| `/register` | Sign up |
| `/login` | Sign in |
| `/dashboard` | Main dashboard |
| `/expenses` | Full transaction list with filters |
| `/expenses/:id` | Single transaction detail |
| `/settings` | Profile, budget, categories |

---

## API endpoints

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh

GET    /api/expenses
POST   /api/expenses
GET    /api/expenses/:id
PUT    /api/expenses/:id
DELETE /api/expenses/:id

GET    /api/categories
POST   /api/categories
PUT    /api/categories/:id
DELETE /api/categories/:id

GET    /api/budget/:month/:year
POST   /api/budget
PUT    /api/budget/:id

GET    /api/export/csv
GET    /api/export/pdf
```

---

## Deployment

- Frontend: Vercel (free tier, auto-deploys from GitHub)
- Backend: Railway (free tier, persistent Node server)
- Database: MongoDB Atlas (free 512MB cluster)
- Media: Cloudinary (free 25GB)
- Domain: custom `.me` or `.dev` domain (~$10/year) — optional but strongly recommended for portfolio

Total cost to run: **$0/month** on free tiers.

---

## Portfolio value

This project demonstrates: full authentication flow, REST API design, protected routes, database schema design, data visualization, file uploads, CSV/PDF generation, and live deployment. It covers every skill a Fiverr or Upwork client screens for in a mid-level full-stack developer.
