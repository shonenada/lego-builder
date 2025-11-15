# Overview

This is a 3D LEGO building game built with React, Three.js, and Express. Users can interactively place, stack, and arrange virtual LEGO bricks in a 3D environment. The application features a real-time 3D canvas with grid-snapping mechanics, multiple brick sizes and colors, and an intuitive UI overlay for brick selection and game controls.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is a **React-based single-page application** using React Three Fiber for 3D rendering:

- **React 18** with TypeScript for type safety
- **React Three Fiber** (@react-three/fiber) as the declarative Three.js wrapper
- **React Three Drei** (@react-three/drei) for ready-to-use 3D helpers (OrbitControls, Environment)
- **Vite** as the build tool and development server with HMR support
- **Tailwind CSS** with custom theme configuration for UI styling
- **shadcn/ui** component library built on Radix UI primitives for accessible UI components

The application uses a **component-based architecture**:
- `LegoScene.tsx` - Main 3D scene container with lighting, camera controls, and environment
- `BuildingArea.tsx` - Handles the building surface, raycasting for mouse interaction, and brick placement logic
- `LegoBrick.tsx` - Renders individual LEGO brick meshes with studs and proper geometry
- `LegoUI.tsx` - Overlay interface for brick selection, color picker, and game controls

## State Management

Uses **Zustand** with the subscribeWithSelector middleware for lightweight, React-hooks-based state management:

- `useLego.tsx` - Manages brick placement state (placed bricks, selected size/color, preview position, collision detection)
- `useGame.tsx` - Controls game phases (ready, playing, ended) and game flow
- `useAudio.tsx` - Handles audio state (background music, sound effects, mute toggle)

State is kept minimal and colocated with the features that use it, avoiding prop drilling.

## Backend Architecture

The backend follows a **minimal Express.js REST API pattern**:

- **Express** server with JSON body parsing and URL encoding
- **Route registration system** in `server/routes.ts` for API endpoints (prefix: `/api`)
- **Storage abstraction layer** with an `IStorage` interface allowing swappable implementations
- **In-memory storage** (`MemStorage`) as the default implementation for development
- **Vite integration** in development mode for seamless HMR and asset serving
- **Static file serving** in production from the built client bundle

The server uses middleware for request logging, error handling, and tracks response times for API endpoints.

## Database Design

The project is **configured for PostgreSQL** using:

- **Drizzle ORM** for type-safe database queries and schema management
- **Neon serverless** PostgreSQL driver (@neondatabase/serverless)
- **Schema definition** in `shared/schema.ts` using Drizzle's pg-core
- **Zod validation** schemas generated from Drizzle schemas for runtime type checking

Current schema includes a basic `users` table with id, username, and password fields. The storage interface is designed to be swappable between in-memory and database implementations.

**Note:** While configured for PostgreSQL, the application currently runs with in-memory storage by default.

## 3D Rendering Architecture

The 3D system uses **declarative Three.js rendering** through React Three Fiber:

- **Grid-based positioning** with 0.8 unit spacing (1 LEGO stud = 0.8 units)
- **Raycasting** for mouse interaction and brick preview placement
- **Shadow mapping** with directional light for realistic brick shadows
- **OrbitControls** for camera manipulation (pan, zoom, rotate with constraints)
- **Environment mapping** using Drei's Environment component for reflections
- **GLSL shader support** via vite-plugin-glsl for custom materials

Brick geometry is procedurally generated with cylindrical studs on top and box geometry for the base.

## Build System

Uses a **dual-mode build strategy**:

- **Development**: Vite dev server with React Fast Refresh and runtime error overlay
- **Production**: 
  - Frontend bundled via Vite to `dist/public`
  - Backend bundled via esbuild to `dist/index.js` with ESM output
  - Server serves static files from the client build

TypeScript is configured with strict mode, path aliases (`@/*` for client, `@shared/*` for shared), and ESNext module resolution.

## Design Patterns

- **Separation of concerns**: Client, server, and shared code in distinct directories
- **Storage abstraction**: Interface-based storage allowing multiple implementations
- **Component composition**: Small, focused React components with single responsibilities
- **Custom hooks**: Encapsulated state logic in Zustand stores
- **Type sharing**: Common types in `shared/` directory used by both client and server
- **Middleware pattern**: Express middleware for logging, error handling, and request processing

# External Dependencies

## Core Technologies

- **Node.js** runtime environment (ESM modules)
- **TypeScript** for static type checking across the entire codebase
- **Vite** for frontend tooling and development server
- **esbuild** for fast backend bundling

## Database & ORM

- **PostgreSQL** (via Neon serverless driver)
- **Drizzle ORM** for schema definition and type-safe queries
- **Drizzle Kit** for migrations and schema pushing

## Frontend Libraries

- **React 18** with React DOM
- **@react-three/fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for R3F
- **@react-three/postprocessing** - Post-processing effects
- **Three.js** (peer dependency of R3F)
- **Zustand** for state management
- **@tanstack/react-query** for server state management (configured but not actively used)

## UI Components

- **Radix UI** primitives (accordion, dialog, dropdown, popover, etc.)
- **Tailwind CSS** for utility-first styling
- **class-variance-authority** for component variant management
- **cmdk** for command palette functionality
- **Lucide React** for icons

## Backend Framework

- **Express.js** for HTTP server
- **connect-pg-simple** for PostgreSQL session storage (configured but not actively used)

## Validation & Utilities

- **Zod** for runtime schema validation
- **date-fns** for date manipulation
- **nanoid** for unique ID generation
- **clsx** and **tailwind-merge** for className utilities

## Development Tools

- **tsx** for running TypeScript files directly in development
- **@replit/vite-plugin-runtime-error-modal** for enhanced error display
- **vite-plugin-glsl** for GLSL shader imports
- **@jridgewell/trace-mapping** for source map support