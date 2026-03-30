# Expense Tracker — Build Workflow Plan

## How to read this plan

Each phase is a self-contained chunk you can complete in focused sessions. Do not skip phases or work out of order — each one builds the foundation the next one depends on. Estimated times assume ~2 focused hours per session, working part-time alongside university.

---

## Phase 1 — Project setup (1–2 sessions)

**Goal:** Get a working skeleton running locally before writing any real features.

### Backend
- [ ] Init Node.js project: `npm init -y`
- [ ] Install core deps: `express`, `mongoose`, `dotenv`, `cors`, `morgan`
- [ ] Create folder structure:
  ```
  /server
    /config        → db.js, cloudinary.js
    /controllers   → auth, expenses, categories, budget, export
    /middleware    → auth.js, errorHandler.js
    /models        → User, Expense, Category, Budget
    /routes        → auth, expenses, categories, budget, export
    /utils         → generateToken.js, sendEmail.js
    server.js
  ```
- [ ] Connect to MongoDB Atlas (create free cluster, get URI)
- [ ] `server.js` running on port 5000, responds to `GET /` with `{ status: 'ok' }`
- [ ] Add `.env`: `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_URL`, `PORT`

### Frontend
- [ ] `npm create vite@latest client -- --template react-ts`
- [ ] Install: `tailwindcss`, `axios`, `react-router-dom`, `recharts`, `react-hook-form`, `zustand`
- [ ] Set up Tailwind config
- [ ] Create folder structure:
  ```
  /src
    /api           → axiosInstance.js, auth.api.ts, expenses.api.ts
    /components    → shared UI pieces
    /pages         → Dashboard, Expenses, Login, Register, Settings
    /store         → authStore.ts, expenseStore.ts
    /hooks         → useAuth.ts, useExpenses.ts
    /types         → expense.ts, user.ts
    App.tsx
  ```
- [ ] React Router set up with placeholder pages for each route
- [ ] Axios instance with base URL pointing to backend

**Checkpoint:** Frontend loads in browser, backend responds to requests, DB connection logs "MongoDB connected" on startup.

---

## Phase 2 — Authentication (2–3 sessions)

**Goal:** Full auth flow working end to end.

### Backend
- [ ] `User` model: `name`, `email`, `password` (bcrypt hashed), `createdAt`
- [ ] `POST /api/auth/register` — validate input, hash password, save user, return JWT
- [ ] `POST /api/auth/login` — find user, compare password, return JWT
- [ ] `POST /api/auth/logout` — clear token (if using httpOnly cookie)
- [ ] `auth.js` middleware — verify JWT, attach `req.user` to request
- [ ] Error handler middleware — consistent error shape: `{ success: false, message: '...' }`

### Frontend
- [ ] Register page — form with name, email, password
- [ ] Login page — form with email, password
- [ ] `authStore` (Zustand) — stores `user`, `token`, `isAuthenticated`
- [ ] Axios interceptor — attaches `Authorization: Bearer <token>` to every request
- [ ] Protected route wrapper — redirects to `/login` if not authenticated
- [ ] Persist auth state to localStorage on login, clear on logout

**Checkpoint:** Register a user, log in, see dashboard (even if empty), log out and get redirected to login.

---

## Phase 3 — Expense CRUD (3–4 sessions)

**Goal:** Core data layer complete — users can add, view, edit, delete expenses.

### Backend
- [ ] `Expense` model: `userId`, `title`, `amount`, `category`, `date`, `note`, `receiptUrl`, `isRecurring`
- [ ] `GET /api/expenses` — return all expenses for `req.user.id`, support query params: `?month=`, `?category=`, `?search=`
- [ ] `POST /api/expenses` — validate, save, return new expense
- [ ] `PUT /api/expenses/:id` — update, verify ownership
- [ ] `DELETE /api/expenses/:id` — delete, verify ownership
- [ ] All routes protected by `auth` middleware

### Frontend
- [ ] `expenses.api.ts` — `getExpenses()`, `createExpense()`, `updateExpense()`, `deleteExpense()`
- [ ] `expenseStore` — state for expense list, loading, error
- [ ] Expenses page — table/list view with all transactions
- [ ] Add expense modal — form: title, amount, category (select), date, note (optional)
- [ ] Edit expense modal — pre-filled form
- [ ] Delete confirmation — row slides out after confirm, 4s undo snackbar
- [ ] Optimistic UI — new expense appears instantly before API resolves

**Checkpoint:** Add 5 expenses, see them listed, edit one, delete one. All persists on page refresh.

---

## Phase 4 — Categories and budget (1–2 sessions)

**Goal:** Users can organize expenses and set a monthly spending target.

### Backend
- [ ] `Category` model: `userId`, `name`, `color`, `isDefault`
- [ ] Seed default categories on new user creation: Food, Housing, Transport, Health, Subscriptions, Entertainment, Utilities, Other
- [ ] CRUD endpoints for `/api/categories`
- [ ] `Budget` model: `userId`, `month`, `year`, `limit`
- [ ] `GET /api/budget/:year/:month` and `POST /api/budget`

### Frontend
- [ ] Settings page — manage categories (add, rename, delete)
- [ ] Budget setter — input for monthly limit, saves to DB
- [ ] Category selector in expense form pulls from user's category list
- [ ] Category color dot renders next to each category name

**Checkpoint:** Set a $1,500 budget, add expenses across categories, verify they appear with correct category colors.

---

## Phase 5 — Dashboard and charts (2–3 sessions)

**Goal:** The money shot — the main dashboard with all visual analytics.

### Backend
- [ ] `GET /api/dashboard/summary?month=&year=` — aggregate endpoint returning:
  - Total spent this month
  - Budget limit and remaining
  - Transaction count
  - Biggest single expense
  - Spending by category (array of `{ category, total }`)

### Frontend
- [ ] 4 metric cards: total spent, budget remaining, transaction count, biggest expense
- [ ] Budget progress bar — color transitions with smooth animation
- [ ] Spending by category — horizontal bar chart (Recharts `BarChart`)
- [ ] Spending over time — line chart (Recharts `LineChart`, daily/weekly toggle)
- [ ] Number count-up animation on dashboard load (use a small custom hook)
- [ ] Recent transactions list — last 5, with category pills

**Checkpoint:** Dashboard shows real data, charts update when you add a new expense, budget bar animates.

---

## Phase 6 — Filtering, search, export (2 sessions)

**Goal:** Users can slice their data and take it with them.

### Frontend (filtering)
- [ ] Filter bar on Expenses page: date range picker, category multi-select, amount range
- [ ] Search input — filters transaction list live as user types
- [ ] Sort by: date (default), amount, category
- [ ] Pagination — 10 per page

### Backend (export)
- [ ] `GET /api/export/csv` — generate CSV string from filtered expenses, return as download
- [ ] `GET /api/export/pdf` — use `pdfkit` to generate a PDF report with summary and transaction table

### Frontend (export)
- [ ] CSV button — triggers download with loading spinner → "Downloaded" state
- [ ] PDF button — same pattern

**Checkpoint:** Filter to one category, export CSV, open in Excel — all correct. Export PDF, see formatted report.

---

## Phase 7 — Receipt uploads (1–2 sessions)

**Goal:** Attach a photo to any expense.

### Backend
- [ ] Install `multer`, set up Cloudinary config
- [ ] `POST /api/upload` — accept image, upload to Cloudinary, return URL
- [ ] Store `receiptUrl` on Expense model when provided

### Frontend
- [ ] File input in add/edit expense modal (hidden, triggered by a button)
- [ ] Preview thumbnail after selecting file
- [ ] Receipt image viewable in expense detail modal

**Checkpoint:** Add expense with a photo, see thumbnail in the list, open detail and see full image.

---

## Phase 8 — Polish and deployment (2–3 sessions)

**Goal:** Live, shareable, portfolio-ready.

### Polish
- [ ] Loading skeletons on dashboard and expense list (not spinners — skeletons look professional)
- [ ] Empty states for all pages
- [ ] Toast notifications (success, error, undo) — use `react-hot-toast`
- [ ] Responsive layout — test at 390px, 768px, 1280px
- [ ] Form validation errors — inline, on submit
- [ ] 404 page

### Deployment
- [ ] Push to GitHub (public repo, clean README with live link + tech stack)
- [ ] Deploy frontend to Vercel — connect GitHub repo, set env vars
- [ ] Deploy backend to Railway — connect GitHub repo, set env vars
- [ ] MongoDB Atlas — whitelist all IPs (0.0.0.0/0) for Railway
- [ ] Cloudinary — confirm free tier active
- [ ] Seed the live DB with realistic sample data (5 months of expenses)
- [ ] Test all flows on deployed URL

### README content
- [ ] Project description (2 sentences)
- [ ] Live demo link (prominent, top of README)
- [ ] Tech stack badges
- [ ] Screenshot of dashboard
- [ ] Local setup instructions

**Checkpoint:** Send the live URL to someone, they register, add expenses, see the dashboard working. Done.

---

## Total timeline estimate

| Phase | Sessions | Cumulative |
|---|---|---|
| 1. Setup | 2 | Week 1 |
| 2. Auth | 3 | Week 2 |
| 3. Expense CRUD | 4 | Week 3–4 |
| 4. Categories & budget | 2 | Week 4 |
| 5. Dashboard & charts | 3 | Week 5–6 |
| 6. Filtering & export | 2 | Week 6 |
| 7. Receipt uploads | 2 | Week 7 |
| 8. Polish & deployment | 3 | Week 8 |

**~8 weeks part-time.** Aggressive but realistic given your current JS and React knowledge. Skip Phase 7 (receipts) if you need to ship faster — it's the only optional feature.

---

## Rules for building this

1. **Never move to the next phase until the checkpoint passes.** A shaky foundation compounds.
2. **Commit to GitHub after every working checkpoint** — not just at the end of phases.
3. **Build backend route + frontend call together** — don't build the full backend then the full frontend. Do one feature end to end at a time.
4. **Use Postman or Thunder Client** to test every backend route before building the frontend for it.
5. **Seed realistic data early** — don't stare at empty states. Real-looking data reveals real UX problems.
