# HR Admin Portal (Maker–Checker)

A responsive HR Admin Portal frontend implementing a **Maker–Checker approval workflow** using **React, TypeScript, Vite, Tailwind CSS, Redux Toolkit, Axios, Formik, and Yup**, integrated with a live **Quarkus GraphQL + MongoDB** backend.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS
- **State & Forms:** Redux Toolkit, Formik, Yup
- **API Integration:** Quarkus GraphQL (`http://localhost:8080/graphql`)
- **Backend Repo:** [hr-admin-backend](https://github.com/SomDutt2707/hr-admin-backend)

## Local Setup

1. Start MongoDB & Quarkus Backend:
   - Run: `podman start hr-mongodb`
   - Run: `cd ~/hr-admin-backend && ./mvnw quarkus:dev`

2. Start Frontend:
   - Run: `cd ~/hr-admin-portal && npm install && npm run dev`
   - Open: `http://localhost:5173`

## Key Features
- Role-based **Maker–Checker** workflow (`CREATE`, `UPDATE`, `DELETE` requests with `APPROVED` / `REJECTED` decisions)
- Real-time Formik + Yup validation with RFC-aligned email format checks
- Employee directory search, status filtering, and pagination
- End-to-end persistence in MongoDB (`hr_admin_portal_db`)
