# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Zombie Laboratory (zombie-lab)
- **Type**: react-vite web app
- **Preview path**: `/`
- **Description**: 3D first-person zombie shooter game set in an abandoned laboratory
- **Tech**: Three.js for 3D rendering, React for UI
- **Features**:
  - 8 levels of increasing difficulty (Lab Entrance → Rescue Honza)
  - First-person perspective with WASD movement + mouse look
  - Shoot zombies with gun (left click)
  - Collect glowing antidotes to restore health
  - Radioactive toxic spills to avoid/jump over
  - 3D lab environment with tables, barrels, dynamic lighting
  - Health bar, ammo counter, score tracking
  - Death screen, level complete screen, victory screen

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
