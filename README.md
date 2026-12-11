# Inventory Management System - Frontend

A responsive inventory management application built with React, TypeScript and Vite. The frontend connects to an ASP.NET Core Web API hosted on Microsoft Azure.

The application provides an interface for managing products, categories, suppliers, stock activity, reports and user accounts.

## Live Application

- **Live Application:** https://purple-hill-086292810.6.azurestaticapps.net
- **Backend API:** https://vutomi-inventory-api-2026-a0fpd7gkdqgnbcfw.southafricanorth-01.azurewebsites.net
- **Backend Repository:** https://github.com/Vutomimk/inventory-management-api

## Features

- Secure user login and authentication.
- Role-based access and permissions.
- Dashboard with inventory statistics and analytics.
- Product management.
- Category management.
- Supplier management.
- Stock activity and movement tracking.
- Inventory reports.
- Excel bulk import.
- User account management.
- Responsive desktop and mobile navigation.
- API integration with the ASP.NET Core backend.

## Application Screenshots

### Dashboard
![Inventory dashboard](screenshots/dashboard.png)

### Products and Inventory
![Products and inventory overview](screenshots/products.png)

### Categories
![Category management](screenshots/categories.png)

### Suppliers
![Supplier management](screenshots/suppliers.png)

### Stock Activity
![Stock activity](screenshots/stock-activity.png)

### Reports
![Inventory reports](screenshots/reports.png)

### Excel Bulk Import
![Excel bulk import](screenshots/bulk-import.png)

### User Management
![User management](screenshots/user-management.png)

## Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | User interface development |
| TypeScript | Type-safe application development |
| Vite | Development server and build tooling |
| Tailwind CSS 4 | Styling and responsive layouts |
| Axios | Backend API communication |
| React Router | Application navigation |
| Recharts | Dashboard charts and data visualisation |
| Lucide React | Interface icons |
| SheetJS (xlsx) | Excel file processing |
| Azure Static Web Apps | Production hosting |

## Project Structure

```text
inventory-management-frontend/
|-- public/
|-- src/
|   |-- assets/
|   |-- components/
|   |-- hooks/
|   |-- pages/
|   |-- services/
|   |-- types/
|   |-- utils/
|-- package.json
|-- package-lock.json
|-- tsconfig.json
|-- vite.config.ts
```

## Getting Started

### Prerequisites

- Node.js (a version compatible with Vite 8).
- npm.
- Git.
- A running instance of the backend API.

### 1. Clone the repository

```bash
git clone https://github.com/Vutomimk/inventory-management-frontend.git
cd inventory-management-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the backend API URL

Create a `.env.local` file in the project root.

For local backend development, add:

```env
VITE_API_BASE_URL=http://localhost:5259
```

To connect to the deployed production API instead, use:

```env
VITE_API_BASE_URL=https://vutomi-inventory-api-2026-a0fpd7gkdqgnbcfw.southafricanorth-01.azurewebsites.net
```

Use the appropriate API URL for your environment.

### 4. Start the development server

```bash
npm run dev
```

Vite will display the local development URL in the terminal. Open that address in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Runs TypeScript checks and creates a production build |
| `npm run lint` | Checks code quality using ESLint |
| `npm run preview` | Previews the production build locally |

Before deploying changes, run:

```bash
npm run lint
npm run build
```

## Authentication and API Communication

The frontend communicates with the ASP.NET Core backend through Axios.

The API service:

- Reads the backend URL from `VITE_API_BASE_URL`.
- Retrieves the active authentication session from browser session storage.
- Attaches the JWT bearer token to authenticated API requests.
- Communicates with the backend REST endpoints.

Authentication and access permissions are enforced through the application's role-based access system and backend API.

## Deployment

The frontend is deployed through Microsoft Azure Static Web Apps.

The production build uses the configured `VITE_API_BASE_URL` to communicate with the backend hosted on Azure App Service.

The frontend and backend are maintained in separate GitHub repositories.

## Related Repository

**Backend API:** https://github.com/Vutomimk/inventory-management-api

## Project Purpose

This project demonstrates practical frontend and full-stack development skills, including:

- Component-based React development.
- TypeScript application development.
- Responsive user interface design.
- REST API integration.
- Authentication and role-based interfaces.
- Data visualisation.
- Excel import functionality.
- Application build and deployment workflows.
- Git and GitHub version control.
- Integration with a cloud-hosted backend.

---

Developed as a full-stack inventory management portfolio project.
