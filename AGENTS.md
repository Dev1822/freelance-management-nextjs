# Developer & Agent Guide: Freelance Project & Client Management Platform

This document describes the project architecture, tech stack, data models, and conventions to assist developers and AI agents working on this codebase.

---

## 🏗️ Architecture Overview

The application is structured into two complementary layers:
1. **Frontend & Fullstack Next.js App (`src/`)**:
   - Built with Next.js 14 App Router, React 18, and Tailwind CSS.
   - Serverless Next.js API route handlers in `src/app/api/` for complete zero-configuration deployment to Vercel.
   - Dynamic client components with interactive modals, search filters, Recharts data visualization, and toast notifications.
2. **Dedicated Express.js Backend (`backend/`)**:
   - Classic Node.js + Express + Mongoose MVC architecture.
   - Controllers in `backend/controllers/`, routes in `backend/routes/`, models in `backend/models/`.
   - Used for independent backend testing, REST API validation, and classroom/portfolio review.

---

## 📁 Directory Structure

```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── clients/           # GET all, POST client
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE client
│   │   │   ├── projects/          # GET all, POST project
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE project
│   │   │   ├── tasks/             # GET all, POST task
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE task
│   │   │   ├── deliverables/      # GET all, POST deliverable
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE deliverable
│   │   │   ├── payments/          # GET all, POST payment
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE payment
│   │   │   ├── dashboard/         # Aggregated metrics & charts data
│   │   │   └── seed/              # Reset & seed mock demo data
│   │   ├── clients/               # Client listing, search, add/edit modal
│   │   │   └── [id]/              # Individual client details & associated projects
│   │   ├── projects/              # Projects card & table views, filters
│   │   │   └── [id]/              # Project detail view, financial cards, tasks & deliverables tabs
│   │   ├── tasks/                 # Task board with status updates & filters
│   │   ├── deliverables/          # Deliverable tracker with status badges & URLs
│   │   ├── payments/              # Financial ledger with budget breakdown
│   │   ├── layout.tsx             # Root layout with Sidebar and Navbar
│   │   ├── page.tsx               # Analytics dashboard with metric cards & Recharts
│   │   └── globals.css            # Tailwind directives and custom scrollbars
│   ├── components/
│   │   ├── Charts.tsx             # Recharts components (Status Bar & Earnings Area)
│   │   ├── Modal.tsx              # Accessible dialog modal
│   │   ├── Navbar.tsx             # Top bar with title and quick actions
│   │   ├── ProgressBar.tsx        # Dynamic color-coded progress indicator
│   │   ├── Sidebar.tsx            # Navigation sidebar with active state highlights
│   │   ├── StatCard.tsx           # Dashboard analytical summary card
│   │   ├── StatusBadge.tsx        # Color-coded badge for status and priority
│   │   └── Toast.tsx              # Notification toast component
│   ├── lib/
│   │   ├── db.ts                  # Database connection helper
│   │   ├── dbConnect.ts           # Cached Mongoose connection pool
│   │   └── projectHelper.ts       # Progress recalculation utility
│   ├── models/                    # Mongoose schemas (TypeScript)
│   │   ├── Client.ts
│   │   ├── Project.ts
│   │   ├── Task.ts
│   │   ├── Deliverable.ts
│   │   └── Payment.ts
│   └── types/
│       └── index.ts               # Core TypeScript interfaces (IClient, IProject, etc.)
│
├── backend/                       # Dedicated Express.js Server
│   ├── config/db.js               # MongoDB connection
│   ├── controllers/               # Business logic controllers
│   ├── models/                    # Mongoose models (CommonJS)
│   ├── routes/                    # Express REST routes
│   ├── app.js                     # Express app configuration
│   ├── server.js                  # Server entry point
│   ├── package.json
│   └── .env.example
│
├── .env.example                   # Next.js environment template
├── .env.local                     # Local environment variables (ignored by Git)
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

---

## 🧩 Data Models & Relationships

1. **Client**:
   - Fields: `name`, `email`, `phone`, `companyName`, `address`, `notes`, `createdAt`.
   - Relations: One-to-many with `Project`.
2. **Project**:
   - Fields: `title`, `description`, `clientId` (Ref: Client), `budget`, `startDate`, `deadline`, `status`, `priority`, `progress`.
   - Relations: Belongs to `Client`; has many `Task`, `Deliverable`, `Payment`.
3. **Task**:
   - Fields: `title`, `description`, `projectId` (Ref: Project), `deadline`, `priority`, `status`.
   - Automatic Progress: Updating or creating tasks triggers automatic project progress recalculation (`progress = (completedTasks / totalTasks) * 100`).
4. **Deliverable**:
   - Fields: `title`, `description`, `projectId` (Ref: Project), `submissionDate`, `fileUrl`, `status`.
5. **Payment**:
   - Fields: `projectId` (Ref: Project), `amount`, `paymentDate`, `paymentType` (Advance/Milestone/Final), `paymentMethod`, `notes`.
   - Financial Balance: `Outstanding Amount = Project Budget - Total Payments Received`.

---

## 🛠️ Conventions & Rules

- **Client vs Server Components**:
  - Interactive pages that manage state, open modals, or fetch live data use `'use client'`.
  - API route handlers run in the Node.js runtime and use `NextResponse.json()`.
- **Database Connection**:
  - Always call `await dbConnect()` or `await connectToDatabase()` at the top of every API route handler.
- **Error Handling**:
  - Wrap database operations in `try/catch` blocks.
  - Return HTTP 400 for validation errors, HTTP 404 for missing resources, and HTTP 500 for unhandled exceptions.
