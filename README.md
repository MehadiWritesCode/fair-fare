<div align="center">

# ভাড়া কত? (Fair Fare)

**Check whether a CNG or bus driver is overcharging you, using official government fare rates.**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPLv3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0)

Copyright © 2026 **Md. Mehadi Hasan**.

CGCP is licensed under the [GNU Affero General Public License v3.0](./LICENSE) (AGPL-3.0-only), with additional attribution and naming terms under Section 7 of the AGPL-3.0. See the [NOTICE.md](./NOTICE.md) file for details.

Created by **Md. Mehadi Hasan**.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%26%20Auth-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

![Fair Fare](app/opengraph-image.png)

**Live demo:** https://rickshaw-bhara.vercel.app

</div>

---

## About

In Dhaka, CNG auto-rickshaws and buses have government-set fares, but most passengers have no quick way to check what a trip should cost. Rickshaws and vans have no official fare at all.

**Fair Fare** lets you pick a start and a destination on a map, shows the fare the government rate allows, and compares it with what the driver asked for. The interface is in Bangla and built mobile-first.

The project also collects real trip reports from users. This data is meant to support a fare estimate for rickshaws and vans, where no official rate exists.

## Features

- **Fare calculator** for CNG, bus and minibus, based on official rates stored in the database with effective dates and source links
- **Place search and map**: type a place name (Photon geocoder) or tap the map; the real road route is drawn using OSRM
- **Driver comparison**: enter what the driver asked and get a clear verdict (fair, slightly high, overcharged) with a visual comparison
- **Google sign-in** through Supabase Auth
- **Report form**: signed-in users submit the fare they actually paid; location is rounded to about 110 m for privacy
- **Admin dashboard**: overview and progress toward a training-data target, moderation of reports (exclude suspicious entries), CSV export, and a form to add new fare rates without touching code
- **Bangla UI** with Bangla numerals, and input that accepts both Bangla and English digits
- **Accessible and responsive**: keyboard-navigable search combobox, visible focus states, reduced-motion support, bottom sheet on mobile and sidebar on desktop

## Tech stack

| Area              | Tools                                                     |
| ----------------- | --------------------------------------------------------- |
| Framework         | Next.js (App Router, Cache Components), React, TypeScript |
| Styling           | Tailwind CSS, custom CSS design tokens                    |
| Database and auth | Supabase (Postgres, Row Level Security, Google OAuth)     |
| Maps              | Leaflet, react-leaflet, OpenStreetMap tiles               |
| Geo services      | Photon (search and reverse geocoding), OSRM (routing)     |
| Testing           | Vitest                                                    |
| Hosting           | Vercel                                                    |

## How it works

```
Browser
  |  pick places (Photon) -> route and distance (OSRM)
  v
Next.js server components ---- fare_rules (Supabase) ----> calculateFare()
  |                                                             |
  |  reports (RLS: users see only their own)                    v
  v                                                    fair fare + verdict
Admin area (is_admin() checks in the database and in every server action)
```

- Fare rules are rows, not code. A new gazette rate is a new row with an `effective_from` date; the app always uses the latest rule already in effect.
- `calculateFare` is a pure function with unit tests covering base distance, minimum fare, waiting charge and invalid input.
- Security lives in the database: Row Level Security on every table, an `is_admin()` function, and admin server actions that re-check the role instead of trusting the UI.

## Getting started

### Prerequisites

- Node.js 20 or newer
- A free [Supabase](https://supabase.com) project
- A Google Cloud OAuth client (for sign-in)

### 1. Install

```bash
git clone https://github.com/MehadiWritesCode/fair-fare.git
cd fair-fare
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in your values.

| Variable                               | Required | Description                                            |
| -------------------------------------- | -------- | ------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`             | yes      | Project URL from Supabase, Project Settings, API       |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes      | Publishable (or legacy anon) key                       |
| `NEXT_PUBLIC_SITE_URL`                 | no       | Public site URL; defaults to the Vercel production URL |
| `NEXT_PUBLIC_REPO_URL`                 | no       | Repository link shown in the footer                    |

Never put a `service_role` or secret key in a `NEXT_PUBLIC_` variable.

### 3. Database

Run these files in the Supabase SQL Editor, in order:

1. `supabase/migrations/001_init.sql` creates tables, policies and seed rates
2. `supabase/migrations/002_admin.sql` adds the admin role and moderation column

The seed fare rates come from news reports. **Verify them against the official gazette before relying on them**, then update them from `/admin/fares`.

Generate TypeScript types after any schema change (set your project ref in the script first):

```bash
npm run gen:types
```

### 4. Google sign-in

1. In Google Cloud Console, create an OAuth client (Web application) and add `https://<project-ref>.supabase.co/auth/v1/callback` as a redirect URI.
2. In Supabase, Authentication, Providers, enable Google and paste the client ID and secret.
3. In Supabase, Authentication, URL Configuration, set the Site URL and add `http://localhost:3000/**` plus your production URL to Redirect URLs.

### 5. Make yourself an admin

Sign in once through the app, then run in the SQL Editor:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com';
```

### 6. Run

```bash
npm run dev
```

Open <http://localhost:3000>.

## Scripts

| Command             | Description                          |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the development server         |
| `npm run build`     | Production build                     |
| `npm test`          | Run unit tests                       |
| `npm run gen:types` | Regenerate Supabase TypeScript types |

## Project structure

```
app/
  admin/            Admin overview, reports, fare rates, CSV export
  auth/             OAuth callback and sign-out
  calculator/       Fare calculator page
  login/            Sign-in page
  report/           Trip report form and history
components/         Map, search combobox, calculator, forms, footer
lib/
  fare/             calculateFare, pickRule (with tests)
  geo/              Distance, routing and geocoding helpers
  supabase/         Browser, server and proxy clients
supabase/migrations SQL schema and policies
types/              Generated and app types
```

## Roadmap

- [ ] Installable PWA with offline fare calculation and queued report sync
- [ ] Fare estimate for rickshaws and vans, trained on community reports (needs roughly 100 real reports to start)
- [ ] Rate limiting on report submission
- [ ] Support for more cities and fare areas

## Data sources and credits

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL)
- Place search by [Photon](https://photon.komoot.io), routing by [OSRM](https://project-osrm.org). Both are free public services with fair-use limits, so a self-hosted setup is advisable for heavy traffic.

## Disclaimer

This is an independent project and is not affiliated with any government body. Fares shown depend on the rates stored in the database and on the estimated route distance. Always verify rates against official notices.

## License

Released under the [MIT License](LICENSE).

## Author

**Md. Mehadi Hasan**

- GitHub: [@MehadiWritesCode](https://github.com/MehadiWritesCode)
- Email: you@example.com
