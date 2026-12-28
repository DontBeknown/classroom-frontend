# Frontend technology stack

| Tool | What it does in Classroom |
| --- | --- |
| ![React](https://img.shields.io/badge/React-263238?logo=react&logoColor=61DAFB) | Renders the app and manages component state. |
| ![TypeScript](https://img.shields.io/badge/TypeScript-2563a0?logo=typescript&logoColor=white) | Types component props, records, and API responses. |
| ![Vite](https://img.shields.io/badge/Vite-4f46a5?logo=vite&logoColor=white) | Starts the development server and bundles the site for production. |
| [Refine](https://refine.dev/) | Connects auth, API data, routing, and notifications. Its CLI runs the dev and build scripts, and the command menu and devtools add navigation and debugging features. |
| ![React Router](https://img.shields.io/badge/React_Router-8e2539?logo=reactrouter&logoColor=white) | Handles client-side routes, deep links, and URL search parameters. |
| ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-126579?logo=tailwindcss&logoColor=white) | Builds utility styles and maps shared theme tokens to CSS utilities. |
| ![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-333333?logo=shadcnui&logoColor=white) | Supplies reusable components in the repository, with Radix primitives for controls such as dialogs, menus, and selects. |
| [TanStack Table](https://tanstack.com/table) | Works with Refine's table hooks for filtering, sorting, and paginating server-backed lists. |
| [React Hook Form](https://react-hook-form.com/) and [Zod](https://zod.dev/) | Manage form state and schema validation, including class creation. |
| [Recharts](https://recharts.org/) | Draws enrollment, capacity, department, and user-role charts. |
| [Lucide](https://lucide.dev/) and [Sonner](https://sonner.emilkowal.ski/) | Provide icons and toast notifications. |
| React DayPicker, Embla Carousel, cmdk, input-otp, React Resizable Panels, and Vaul | Back the shared calendar, carousel, command menu, code input, resizable panels, and drawer components. |
| clsx, tailwind-merge, and class-variance-authority | Compose utility classes and component variants. |
| PostCSS and tw-animate-css | Support CSS tooling and utility-driven animations. |
| [Cloudinary](https://cloudinary.com/) | Hosts class banner images uploaded through the optional upload widget. |
| ![ESLint](https://img.shields.io/badge/ESLint-4b32a1?logo=eslint&logoColor=white) | Provides source linting rules. |
| ![npm](https://img.shields.io/badge/npm-a72c2c?logo=npm&logoColor=white) | Installs dependencies from the lockfile and runs project scripts. |
| ![Vercel](https://img.shields.io/badge/Vercel-333333?logo=vercel&logoColor=white) | Builds and serves the frontend and proxies API requests to Railway. |
| [Site24x7](https://www.site24x7.com/) | Monitors public endpoint uptime and can alert when an endpoint becomes unavailable. |

See the [package manifest](../package.json) for the complete dependency list.

## Shared hooks

| Hook | What it does |
| --- | --- |
| [`useRemote`](../src/lib/api.ts) | Loads API data such as the session and dashboard, exposes loading and error states, and supports retry or refresh. It cancels obsolete requests when the path changes or the component unmounts. |
| [`useIdentity`](../src/lib/identity.ts) | Reads the signed-in user's role and identity so views can show the appropriate controls. The API enforces permissions. |
| [`useIsMobile`](../src/hooks/use-mobile.ts) | Tracks viewport widths below 768 px for responsive components such as the sidebar. |
| [`useTheme`](../src/components/refine-ui/theme/theme-provider.tsx) | Reads and changes the light, dark, or system theme. The provider stores the choice locally. |

Logo badges use [Shields.io](https://shields.io/badges/static-badge) and [Simple Icons](https://simpleicons.org/).
