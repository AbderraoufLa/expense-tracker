# The Serene Ledger — Implementation Plan

This document outlines the plan to build "The Serene Ledger", a full-stack personal finance web application, based on the provided wireframes and markdown specifications (`expense-tracker-project.md`, `expense-tracker-workflow.md`, `expense-tracker-design.md`). 

## Goal Description

The goal is to create a full-stack React application with a Node.js/Express backend that allows users to manage expenses, set budgets, and view emotional-design-driven dashboard analytics. The UI must exactly match the "calm confidence" design language shown in the provided images (e.g., using soft off-whites, teal/blue accents, desaturated reds/greens). 

We will adhere strictly to the 8-phase plan outlined in your `expense-tracker-workflow.md`.

> [!NOTE]
> Since this is a large application, this plan covers the high-level architecture and the immediate next steps (Phases 1 & 2). We will tackle subsequent phases iteratively.

## User Review Required

> [!IMPORTANT]
> Because the application contains both a React frontend and an Node.js backend, I propose creating two separate folders in the root directory: `client` and `server`. 
> 
> Also, to keep the development fast and focused on the UI you shared, we can optionally build the **Frontend UI first** with mock data to perfectly match the screenshots, and then connect the backend. Let me know if you prefer to build the UI first or stick strictly to the Full-Stack Phase-by-Phase approach (Backend + Frontend simultaneously).

## Proposed Architecture

We will set up the project with the following stack:
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Recharts, Zustand, React Hook Form
- **Backend**: Node.js, Express.js, MongoDB + Mongoose, JWT

### Directory Structure

#### [NEW] `server/`
We will initialize a new Node project here for the backend API.
- `/server/models/` (User, Expense, Category, Budget)
- `/server/routes/` (auth, expenses, categories, budget, export)
- `/server/controllers/`
- `/server/server.js`

#### [NEW] `client/`
We will initialize a Vite React TS project here for the frontend UI.
- `/client/src/components/` (UI pieces like the Sidebar, TopNav, Expense Modal, Metric Cards)
- `/client/src/pages/` (Dashboard, Transactions, Budget, Settings)
- `/client/src/store/` (Zustand state management)
- `/client/src/index.css` (Tailwind styles, custom color variables matching the screenshots)

## Open Questions

> [!WARNING]  
> 1. **Database:** Do you already have a MongoDB URI ready to use, or should I simply set the backend to expect `MONGO_URI` in an `.env` file for you to configure later?
> 2. **Execution Order:** Shall we start by executing **Phase 1 (Project setup)** to initialize both the `client` and `server` folders and install all the dependencies?

## Immediate Next Steps (Phase 1 Execution)
Once approved, I will:
1. Run `npx create-vite@latest client --template react-ts` to set up the frontend.
2. Initialize Tailwind CSS and the required UI dependencies.
3. Run `npm init -y` inside a `server` folder, installing `express`, `mongoose`, `dotenv`, etc.
4. Set up the basic file structure for both apps.
