# HR Admin Portal — Maker-Checker Workflow

A responsive Human Resource Master Data Management portal built with **React 18, TypeScript, Vite, Tailwind CSS, Redux Toolkit, Formik, Yup, and Axios**, implementing a complete **Maker-Checker approval workflow**, **3-tier Role-Based Access Control (RBAC)**, and **Audit Trail logging**.

## Key Features

- **3-Role Access Control (`MAKER`, `CHECKER`, `VIEWER`):**
  - **Maker (`maker1`):** Views Dashboard & Master Data modules, and submits `CREATE`, `UPDATE`, and `DELETE` change requests into the approval queue.
  - **Checker (`checker1`):** Reviews pending requests in an old-vs-new diff modal, approves or rejects changes (with mandatory remarks on rejection), and commits approved changes to live master tables.
  - **Viewer (`viewer1`):** Read-only access across Dashboard, all 5 Master Modules, and Audit History.
- **5 HR Master Modules:** Employees (`/employees`), Employee Types (`/employee-types`), Departments (`/departments`), Designations (`/designations`), and Attendance (`/attendance`).
- **Maker-Checker Queue (`/maker-checker`):** Filterable by status (`PENDING`, `APPROVED`, `REJECTED`, `ALL`) and searchable by Request ID, Module, or Maker name.
- **Audit History (`/audit`):** Immutable log of every Checker decision with timestamps, remarks, Maker/Checker attribution, and action status.
- **Hybrid Mock API & Local Persistence:** Integrates with Mockoon REST endpoints (`http://localhost:3001`) alongside `localStorage` state synchronization.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **State Management:** Redux Toolkit (`authSlice`, `hrSlice`)
- **Forms & Validation:** Formik + Yup
- **Styling & Icons:** Tailwind CSS, Lucide React
- **HTTP Client & Notifications:** Axios, React Toastify
- **Mock Backend:** Mockoon (`http://localhost:3001`)

## Demo Login Credentials

| Role | Username | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Maker** | `maker1` | `maker@123` | Submit Create / Update / Delete requests, track My Requests |
| **Checker** | `checker1` | `checker@123` | Approve / Reject pending requests, view Audit History |
| **Viewer** | `viewer1` | `viewer@123` | Read-only access to Dashboard, Master Data & Audit History |

## Local Setup & Run Instructions

1. Clone the repository: `git clone https://github.com/SomDutt2707/hr-admin-portal.git && cd hr-admin-portal`
2. Install dependencies: `npm install`
3. Configure `.env`: `VITE_API_BASE_URL=http://localhost:3001`
4. Start Mockoon on port `3001` (`http://localhost:3001`)
5. Start the dev server: `npm run dev` (opens at `http://localhost:5173`)

## How to Start Mockoon & Set Its Port

1. Open **Mockoon** desktop app.
2. Set the environment port to **3001** (`http://localhost:3001`).
3. Click **Start Server (Play)**.

## Known Issues & Limitations

- Restarting Mockoon resets in-memory routes; `localStorage` sync preserves state across refreshes.
- Authentication uses mock token validation via Mockoon (`/auth/login`).
