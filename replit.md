# Replit.md

## Overview

This is an API documentation and playground application for a YouTube downloader service. The project provides interactive API documentation with a developer-focused dark UI, allowing users to test YouTube video/audio download endpoints directly from the browser. It also includes a DramaBox content management system with PostgreSQL storage for dramas and episodes.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with CSS variables for theming
- **UI Components**: Shadcn/ui component library (New York style)
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Typography**: Inter for UI, JetBrains Mono for code blocks

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ESM modules
- **Build Tool**: tsx for development, esbuild for production bundling
- **API Design**: RESTful endpoints defined in shared routes file with Zod validation

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: `shared/schema.ts` defines tables for public messages, dramas, and episodes
- **Migrations**: Drizzle Kit with `drizzle-kit push` command

### Project Structure
```
client/           # React frontend (Vite)
  src/
    components/   # UI components including Shadcn/ui
    pages/        # Route pages (Docs, NotFound)
    hooks/        # React hooks
    lib/          # Utilities and query client
server/           # Express backend
  index.ts        # Server entry point
  routes.ts       # API route handlers
  storage.ts      # Database operations
  db.ts           # Database connection
shared/           # Shared between client and server
  schema.ts       # Drizzle schema definitions
  routes.ts       # API route definitions with Zod schemas
```

### Build System
- **Development**: Vite dev server with HMR, proxying API calls to Express
- **Production**: Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- **Path Aliases**: `@/` maps to client/src, `@shared/` maps to shared/

## External Dependencies

### Database
- PostgreSQL via `DATABASE_URL` environment variable
- Connection pooling with `pg` package
- Session storage with `connect-pg-simple`

### Third-Party Libraries
- **play-dl**: YouTube video/audio information extraction
- **fluent-ffmpeg**: Media processing for downloads
- **Zod**: Runtime type validation for API inputs/outputs

### Frontend Libraries
- Full Radix UI primitive components for accessibility
- TanStack React Query for data fetching
- Various utility libraries (clsx, tailwind-merge, date-fns)

### Development Tools
- Replit-specific Vite plugins for development experience
- TypeScript with strict mode enabled