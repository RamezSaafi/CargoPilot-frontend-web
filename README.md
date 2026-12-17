# CargoPilot: admin website

Website of CargoPilot, a transport management platform. It has a public landing page and a private admin area. This was my internship project.

The API is in [CargoPilot-backend](https://github.com/RamezSaafi/CargoPilot-backend).

## What it does

- **Dashboard** with charts of the activity
- **Management pages** for drivers, clients, cards and users, with tables and forms
- **Messages** sent through the contact form of the landing page
- **Login** with Supabase, and protected admin pages

## Built with

Next.js 15 · React 19 · TypeScript · Tailwind CSS · Radix UI · TanStack Query and Table · Recharts · Supabase

## Run it

Start the API first, then create a `.env.local` file:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

```
npm install
npm run dev
```

The website runs on http://localhost:3001.
