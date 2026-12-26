# WheelShift UI - Enterprise Next.js Application

A production-ready, feature-complete Next.js application with authentication, theming, RBAC, and a scalable feature-based architecture.

## Overview

This is a modern web application built with Next.js 16, React 19, and TypeScript. It includes a complete authentication system, role-based access control, light/dark theme support, and multiple feature modules following a scalable architecture pattern.

## Key Features

**Authentication & Authorization**

- Complete login/logout flow with JWT token management
- Protected routes with automatic redirection
- Role-based access control (RBAC)
- Session management and token refresh

**Theme System**

- Light/Dark mode toggle with system preference detection
- Comprehensive color palette
- LocalStorage persistence
- Consistent styling across all components

**User Interface**

- Collapsible sidebar navigation with dropdown support
- Professional header with user menu
- 20+ shadcn/ui components
- Fully responsive design
- Loading states and skeleton components

**Feature Modules**

- **Administration** - Employees and their access, sharing of records, audit log, notification templates
- **Authentication** - Login system with form validation and session management
- **Dashboard** - Overview page with stats and widgets
- **Tasks** - Board and list, with live notifications for whoever is assigned
- **Calendar** - Test drives, viewings, deliveries and other appointments
- **Notifications** - Bell, inbox, live messages and settings

## Documentation

**Feature Documentation**

- [Administration](./docs/features/access-control/README.md) - Employees, access, audit log and templates
- [Authentication Guide](./docs/features/auth/README.md) - Authentication system documentation
- [Dashboard Guide](./docs/features/dashboard/README.md) - Dashboard feature documentation
- [Tasks Guide](./docs/features/tasks/README.md) - The board, the list and who may move what
- [Calendar](./docs/features/calendar/README.md) - Appointments by month, week and day
- [Notifications](./docs/features/notifications/README.md) - Live messages and their settings
- [Permissions](./docs/features/permissions/README.md) - What each user sees and may do
- [Inventory](./docs/features/vehicles/README.md) - Vehicles, locations, models and field lists
- [Inspections](./docs/features/inspections/README.md) - Queue, history and the inspection forms
- [Clients and leads](./docs/features/clients-leads/README.md) - Clients, their inquiries and the answers
- [Reservations and sales](./docs/features/reservations-sales/README.md) - From lead to deposit to sale
- [Transactions](./docs/features/transactions/README.md) - The ledger, its totals and receipts

**General Documentation**

- [File Structure](./docs/FILE_STRUCTURE.md) - Project organization and file locations
- [End-to-end tests](./docs/E2E_TESTS.md) - The journey of each role, in a real browser
- [Features Overview](./docs/features/README.md) - Overview of all feature modules
- [Error Handling](./docs/error/README.md) - Error handling patterns and components

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Visit http://localhost:3000 to see the application.

## Tech Stack

**Core Framework**

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4

**UI Components**

- shadcn/ui (Radix UI primitives)
- Lucide React (icons)
- Framer Motion (animations)

**State Management**

- Redux Toolkit (global state)
- TanStack Query (server state & caching)
- React Hook Form (form management)

**Data & Validation**

- Axios (HTTP client with interceptors)
- Zod (schema validation)

**Development Tools**

- ESLint (linting)
- Prettier (code formatting)
- Jest & React Testing Library (testing)
- Husky (git hooks)

## Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Create production build
npm run start        # Start production server

# Code Quality
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm run format:check # Check formatting

# Testing
npm run test         # Run tests
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report
```

## Feature-Based Architecture

The application follows a feature-based architecture where each feature is self-contained with its own components, hooks, API services, and types:

```
features/[feature-name]/
  ├── components/    # UI components
  ├── hooks/         # Custom hooks
  ├── api/           # API services
  ├── types/         # TypeScript types
  └── index.ts       # Public exports
```

This structure promotes:

- Code organization and maintainability
- Feature isolation and reusability
- Clear separation of concerns
- Easy testing and debugging

## Authentication

The authentication system uses JWT tokens with automatic refresh:

```tsx
import { useAuth } from "@/features/auth";

function MyComponent() {
  const { user, login, logout } = useAuth();

  if (!user) {
    return <LoginForm onSubmit={login} />;
  }

  return <div>Welcome, {user.name}</div>;
}
```

## Permissions

Menus, pages and buttons follow the `permissions` the API returns for the user, not role names:

```tsx
import { Can } from "@/lib/rbac";

<Can permission="employees:write">
  <AddEmployeeButton />
</Can>;
```

In code, use `const can = useCan()` and `can("employees:write")`. See [Permissions](./docs/features/permissions/README.md).

## API Types

`types/generated/api.d.ts` is generated from the API. Do not edit it. With the backend running on port 8080:

```bash
npm run generate:types
```

Use the types through `Dto<"CarResponse">` from `@/types`.

## Theme System

Toggle between light and dark modes:

```tsx
import { useTheme } from "@/lib/theme";

function ThemeToggle() {
  const { mode, toggleTheme } = useTheme();

  return <button onClick={toggleTheme}>Current: {mode}</button>;
}
```

Classes automatically adapt to the theme:

```tsx
<div className="bg-card text-foreground">Content adapts to theme</div>
```

Colours, text sizes and page building blocks are described in
[docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).

## Environment Configuration

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_GA_ID=your-google-analytics-id
```

## Deployment

**Vercel (Recommended)**

```bash
npm i -g vercel
vercel
```

**Other Platforms**

Build and deploy the `.next` folder:

```bash
npm run build
npm run start
```

## Code Quality

Pre-commit hooks automatically run:

- ESLint checks on staged files
- Prettier formatting on staged files

This ensures consistent code quality across the project.

## Performance Monitoring

Web Vitals (CLS, FID, FCP, LCP, TTFB, INP) are automatically tracked and can be sent to your analytics endpoint. Configure in:

- `lib/monitoring/web-vitals.ts`
- `app/api/analytics/route.ts`

## Testing

Write tests using Jest and React Testing Library:

```tsx
import { render, screen } from "@testing-library/react";
import MyComponent from "./MyComponent";

describe("MyComponent", () => {
  it("renders correctly", () => {
    render(<MyComponent />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });
});
```

Run tests:

```bash
npm run test
```
