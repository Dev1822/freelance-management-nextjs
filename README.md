# Freelance Project & Client Management Platform 💼🚀

> **A modern, full-stack web application for freelancers to manage clients, track project lifecycles, assign tasks, deliver work, and track payments from a centralized dashboard.**

Developed as a showcase portfolio project built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and **MongoDB Atlas** with Mongoose ODM.

---

## 📌 Problem Statement

Freelancers and independent consultants juggle multiple clients, overlapping deadlines, shifting milestone tasks, external client deliverables, and invoices across fragmented spreadsheets and chat threads. Without a unified system, freelancers frequently experience:

- Disorganized client contact history and missing company details.
- Missed deadlines and lack of visibility into active project progress.
- Unclear deliverable status and fragmented file links.
- Payment discrepancies, untracked advances, and unpaid outstanding balances.

**Freelance Project & Client Management Platform** provides an intuitive, all-in-one workspace that brings CRM, project tracking, task milestones, deliverables, and financial ledger calculations together under a sleek SaaS dashboard inspired by Linear and Notion.

---

## 🚀 Live Demo & Links

- **Deployment Platform:** Vercel (Serverless Next.js App Router)
- **Database:** MongoDB Atlas (Cloud Cluster)
- **Local Dev Server:** `http://localhost:3000`
- **Backend API Port:** `5000` (Optional standalone Express server)

---

## ✨ Core Features

### 1. 📊 Executive Dashboard & Analytics
- **Live MongoDB KPI Cards:** Displays *Total Clients*, *Total Projects*, *Active Projects*, *Completed Projects*, *Total Earnings*, and *Outstanding Payments* calculated directly from actual database records.
- **Visual Analytics with Recharts:**
  - **Project Distribution by Status:** Interactive Bar chart illustrating counts across *Planning*, *In Progress*, *On Hold*, *Completed*, and *Cancelled*.
  - **Monthly Earnings Overview:** Smooth gradient Area chart calculating monthly freelance revenue.
- **Upcoming Deadlines Panel:** Displays urgent project and task deadlines within the next 30 days with dynamic countdown and status badges.

### 2. 👥 Client Relationship Management (CRM)
- **Full CRUD Capabilities:** Create, view, update, and delete client profiles.
- **Detailed Client Information:** Stores client name, email, phone number, company name, physical address, and custom client notes.
- **Instant Search:** Filter clients in real-time by name, email, or company.
- **Client Detail Profile (`/clients/[id]`):** Dedicated drill-down view showing client contact card and all associated projects with status badges and budgets.

### 3. 🚀 Project Management & Lifecycle
- **Project Tracking:** Create and manage projects with title, description, client reference, budget, start date, deadline, status, and priority.
- **Statuses & Priorities:**
  - **Statuses:** *Planning*, *In Progress*, *On Hold*, *Completed*, *Cancelled*.
  - **Priorities:** *Low*, *Medium*, *High*.
- **Card & Table Views:** Switch between visual grid cards with progress bars and dense tabular views.
- **Project Detail Workspace (`/projects/[id]`):**
  - Project summary and quick progress update modal.
  - Three financial cards: *Total Budget*, *Amount Received*, and *Outstanding Balance*.
  - Tabbed sections for managing **Tasks**, **Deliverables**, and **Payment History** for that specific project.

### 4. ✅ Task & Milestone Management
- **Milestone Tracking:** Assign tasks to projects with deadline, priority, and progress status (*To Do*, *In Progress*, *Completed*).
- **Automated Project Progress Calculation:** When tasks are marked *Completed* or deleted, project progress percentage automatically recalculates (`(completedTasks / totalTasks) * 100`).
- **Upcoming & Overdue Indicators:** Visual cues distinguishing completed work, in-flight tasks, and upcoming due dates.

### 5. 📦 Deliverable Management & Proof of Work
- **Deliverable Records:** Track deliverables with title, description, project association, submission date, external link, and status.
- **Review Lifecycle:** Categorized as *Pending*, *Submitted*, *Approved*, or *Revision Required*.
- **External Asset Links:** Directly open Figma prototypes, GitHub pull requests, Google Drive folders, or staging deployments in a new tab.

### 6. 💰 Payment Tracking & Balance Ledger
- **Financial Recording:** Log client payments with amount, payment date, payment type (*Advance*, *Milestone*, *Final*), and payment method (*Bank Transfer*, *PayPal*, *Stripe*, *Credit Card*, *Cash*).
- **Automatic Financial Formula:**
  $$\text{Outstanding Amount} = \text{Project Budget} - \text{Total Payments Received}$$
- **Project Financial Ledger:** Full audit log of all payments received per project with timestamps and payment methods.

### 7. ⚡ One-Click Demo Data Seeder
- Built-in **"Seed Sample Data"** action in the top navigation bar and `/api/seed` endpoint that populates real-world enterprise SaaS and e-commerce projects, tasks, deliverables, and payment records for instant review.

---

## 🛠️ Technology Stack

| Layer | Technology | Description |
|---|---|---|
| **Frontend Framework** | Next.js 14 (App Router) | React Server & Client Components, Route Handlers |
| **Language** | TypeScript (`.ts`, `.tsx`) | Fully typed interfaces for robust data safety |
| **Styling** | Tailwind CSS | Modern, responsive SaaS design system |
| **Icons** | Lucide React | Clean, minimal icon set |
| **Charts** | Recharts | Composable SVG data visualizations |
| **Database** | MongoDB Atlas | Cloud NoSQL database cluster |
| **ODM** | Mongoose 8 | Structured schemas, relationships, and validation |
| **Backend API** | Next.js API Routes (`src/app/api`) & Express.js (`backend/`) | Dual architecture: Serverless on Next.js + Dedicated Express MVC |
| **Deployment** | Vercel | Production-ready zero-configuration serverless hosting |

---

## 📂 Project Architecture

```
freelance-management-platform/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── clients/           # GET all, POST new client
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE client
│   │   │   ├── projects/          # GET all, POST new project
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE project
│   │   │   ├── tasks/             # GET all, POST new task
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE task
│   │   │   ├── deliverables/      # GET all, POST new deliverable
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE deliverable
│   │   │   ├── payments/          # GET all, POST new payment
│   │   │   │   └── [id]/          # GET single, PUT update, DELETE payment
│   │   │   ├── dashboard/         # Aggregated KPI stats & charts data
│   │   │   └── seed/              # Reset & populate demo data
│   │   ├── clients/
│   │   │   ├── page.tsx           # Clients CRM listing & modal
│   │   │   └── [id]/page.tsx      # Client profile & associated projects
│   │   ├── projects/
│   │   │   ├── page.tsx           # Projects card & table views + filters
│   │   │   └── [id]/page.tsx      # Project detail, financials & tabs
│   │   ├── tasks/
│   │   │   └── page.tsx           # Global task management board
│   │   ├── deliverables/
│   │   │   └── page.tsx           # Deliverables tracker & asset links
│   │   ├── payments/
│   │   │   └── page.tsx           # Payments ledger & financial summaries
│   │   ├── layout.tsx             # Root layout with Sidebar and Navbar
│   │   ├── page.tsx               # Analytics dashboard home
│   │   └── globals.css            # Tailwind CSS directives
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
│       └── index.ts               # Core TypeScript interfaces
│
├── backend/                       # Dedicated Express.js Backend
│   ├── config/db.js               # MongoDB connection
│   ├── controllers/               # Business logic controllers
│   ├── models/                    # Mongoose schemas (CommonJS)
│   ├── routes/                    # Express REST endpoints
│   ├── app.js                     # Express middleware setup
│   ├── server.js                  # Express server entry point
│   ├── package.json
│   └── .env.example
│
├── .env.example                   # Environment variable template
├── .env.local                     # Local database credentials
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

---

## ⚙️ Getting Started Locally

### 1. Prerequisites
- **Node.js** (v18.x or v20.x recommended)
- **npm** or **yarn**
- **MongoDB** (Free MongoDB Atlas cloud cluster or local MongoDB instance)

### 2. Clone the Repository
```bash
git clone https://github.com/your-username/freelance-management-platform.git
cd freelance-management-platform
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Configure Environment Variables
Create a `.env.local` file in the root directory:
```env
MONGODB_URI=your_mongodb_atlas_connection_string
```
*(You can use `mongodb://127.0.0.1:27017/freelance_platform` for local MongoDB or your MongoDB Atlas URI).*

### 5. Run the Application
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Click **"Seed Sample Data"** in the top navigation bar to populate realistic sample clients, projects, tasks, deliverables, and payments.

### 6. (Optional) Run Dedicated Express Backend
To run the standalone Express backend server:
```bash
cd backend
npm install
npm run dev
```
The Express server will start on [http://localhost:5000](http://localhost:5000).

---

## 📡 REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard` | Fetch aggregated KPI cards, upcoming deadlines, and Recharts graph data |
| `GET` | `/api/clients` | Fetch all clients with optional `?search=` filter |
| `POST` | `/api/clients` | Create a new client record |
| `GET` | `/api/clients/:id` | Fetch client details and associated projects |
| `PUT` | `/api/clients/:id` | Update client details |
| `DELETE` | `/api/clients/:id` | Remove a client |
| `GET` | `/api/projects` | Fetch projects with `?search=`, `?status=`, `?priority=`, `?clientId=` |
| `POST` | `/api/projects` | Create a new project with client association |
| `GET` | `/api/projects/:id` | Fetch project details, tasks, deliverables, payments, and financials |
| `PUT` | `/api/projects/:id` | Update project status, priority, budget, or progress |
| `DELETE` | `/api/projects/:id` | Cascade delete project and its tasks, deliverables, and payments |
| `GET` | `/api/tasks` | Fetch tasks with optional `?projectId=`, `?status=`, `?priority=` |
| `POST` | `/api/tasks` | Create task and automatically recalculate project progress |
| `PUT` | `/api/tasks/:id` | Update task status and recalculate project progress |
| `DELETE` | `/api/tasks/:id` | Delete task and recalculate project progress |
| `GET` | `/api/deliverables` | Fetch deliverables with optional `?projectId=`, `?status=` |
| `POST` | `/api/deliverables` | Create a new project deliverable with external asset URL |
| `PUT` | `/api/deliverables/:id` | Update deliverable review status |
| `DELETE` | `/api/deliverables/:id` | Remove a deliverable |
| `GET` | `/api/payments` | Fetch all payment records and total collected amount |
| `POST` | `/api/payments` | Record a payment (*Advance*, *Milestone*, *Final*) |
| `PUT` | `/api/payments/:id` | Update payment details |
| `DELETE` | `/api/payments/:id` | Delete payment record |
| `POST` | `/api/seed` | Reset database and populate sample clients, projects, tasks, deliverables, and payments |

---

## 🔒 Security & Best Practices

- **Zero Secrets in Source Control:** Private database connection strings are kept in `.env.local` and ignored via `.gitignore`.
- **Validation at Schema Level:** Mongoose models enforce non-negative budgets, valid email formats, enum constraints, and required fields.
- **Cascade Deletion:** Deleting a project safely purges orphan tasks, deliverables, and payments to maintain database integrity.
- **Vercel Serverless Ready:** Uses global Mongoose connection pooling with cached promises to prevent connection exhaustion in serverless environments.

---

## 📄 License
This project is open-source and created for academic submission and educational portfolio showcase.
