# Norbik HRMS frontend

Next.js 15. It uses only the HRMS backend and Billing, never the Asset backend.

| # | Step | Command |
|---|---|---|
| 1 | Install (Node.js 20 or later) | `npm ci` |
| 2 | Create the settings file, then check the addresses | `copy .env.example .env` |
| 3 | Start for development | `npm run dev` |

The app runs on `http://localhost:3006`. The HRMS backend must run on the address in `.env`.

| Purpose | Command |
|---|---|
| Build | `npm run build` |
| Start the build | `npm start` |
| Find variables that are used before they exist | `npm run tdz` |

The settings are built into the pages, so run the build again after a change in `.env`.
