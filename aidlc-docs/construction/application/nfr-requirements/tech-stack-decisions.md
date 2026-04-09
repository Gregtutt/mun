# Tech Stack Decisions — Unit 2: Application

## Frontend Framework

| Option | Decision | Rationale |
|---|---|---|
| React 18 + TypeScript | **Selected** | User preference, large ecosystem, hooks + context sufficient for this scale |
| Next.js | Rejected | SSR not needed for SPA, adds complexity |
| Vue/Svelte | Rejected | User specified React |

## Frontend UI Library

| Option | Decision | Rationale |
|---|---|---|
| MUI 5 (Material UI) | **Selected** | User preference, comprehensive component library, theming engine, accessibility built-in |
| Tailwind + shadcn/ui | Rejected | Mockup uses shadcn but requirements specify MUI 5 |
| Chakra UI | Rejected | Less comprehensive than MUI for complex dashboards |

## State Management

| Option | Decision | Rationale |
|---|---|---|
| React Context + useReducer | **Selected** | No extra dependencies, sufficient for per-committee state scope, simpler than Redux |
| Redux Toolkit | Rejected | Overkill for this scale, adds boilerplate |
| Zustand | Rejected | Unnecessary when Context + useReducer suffices |

## Debate State Machine

| Option | Decision | Rationale |
|---|---|---|
| XState v5 | **Selected** | Formal state machine with guards/actions, visualizable, perfect fit for parliamentary procedure |
| Custom state machine | Rejected | XState provides visualization, testing tools, and formal guarantees |

## Backend Runtime

| Option | Decision | Rationale |
|---|---|---|
| Node.js 20.x (Lambda) | **Selected** | Fastest cold start for JS, shared language with frontend, TypeScript support |
| Python | Rejected | Different language from frontend, no type sharing |
| Go | Rejected | Different language, no type sharing benefit |

## Backend Architecture

| Option | Decision | Rationale |
|---|---|---|
| Direct Lambda handlers (per-route) | **Selected** | Cheapest, no framework overhead, each route scales independently |
| Express/Fastify in Lambda | Rejected | Adds cold start weight, unnecessary abstraction for API Gateway integration |
| Lambda + Middy middleware | **Selected (complement)** | Lightweight middleware for auth validation, error handling, input parsing |

## Build Tool (Frontend)

| Option | Decision | Rationale |
|---|---|---|
| Vite | **Selected** | Fast dev server, optimized builds, native ESM, excellent React support |
| Webpack | Rejected | Slower, more configuration needed |
| Turbopack | Rejected | Still maturing, less ecosystem support |

## Build Tool (Backend)

| Option | Decision | Rationale |
|---|---|---|
| esbuild (via CDK NodejsFunction) | **Selected** | Fastest bundler, tree-shaking, CDK native integration for Lambda bundling |
| Webpack | Rejected | Slower than esbuild |
| tsc only | Rejected | No tree-shaking, larger bundles |

## Testing Framework

| Option | Decision | Rationale |
|---|---|---|
| Vitest (frontend) | **Selected** | Fast, Vite-native, Jest-compatible API |
| Jest (backend) | **Selected** | Standard for Node.js, CDK assertion tests already use Jest |
| React Testing Library | **Selected (complement)** | Component testing standard, accessibility-focused |

## PDF Generation

| Option | Decision | Rationale |
|---|---|---|
| @react-pdf/renderer | **Selected** | User preference (Q11:C), React components to PDF, consistent with frontend tech stack |
| Puppeteer | Rejected | Heavy Lambda layer (~50MB), slow cold start |
| PDFKit | Rejected | More manual layout work |

## Charting Library

| Option | Decision | Rationale |
|---|---|---|
| Recharts | **Selected** | React-native, declarative, good for pie/bar/stacked charts needed for analytics |
| Chart.js | Rejected | Canvas-based, less React-native |
| D3 | Rejected | Too low-level for standard charts |

## i18n Framework

| Option | Decision | Rationale |
|---|---|---|
| react-i18next | **Selected** | Most popular React i18n, namespace support, lazy loading, interpolation |
| FormatJS | Rejected | More complex setup |

## Real-Time Communication

| Option | Decision | Rationale |
|---|---|---|
| API Gateway WebSocket (primary) | **Selected** | AWS-native, managed, scales automatically |
| SSE (first fallback) | **Selected** | Simpler than WebSocket, works through proxies |
| Polling (second fallback) | **Selected** | Universal compatibility, last resort |

## Monorepo Structure

| Option | Decision | Rationale |
|---|---|---|
| npm workspaces | **Selected** | Built-in, no extra tooling, sufficient for 3 packages (frontend, backend, shared) |
| Turborepo | Rejected | Overkill for 3 packages |
| Nx | Rejected | Too heavy for this project size |

## Lambda Middleware

| Option | Decision | Rationale |
|---|---|---|
| Middy | **Selected** | Lightweight, composable middleware for Lambda (auth, validation, error handling, CORS) |
| Custom middleware | Rejected | Middy is well-tested and maintained |

## QR Code Generation

| Option | Decision | Rationale |
|---|---|---|
| qrcode (npm) | **Selected** | Lightweight, generates QR code as data URL, works in Lambda |

## Confetti Effect

| Option | Decision | Rationale |
|---|---|---|
| canvas-confetti | **Selected** | Lightweight, no dependencies, simple API for celebration effect on resolution passage |
