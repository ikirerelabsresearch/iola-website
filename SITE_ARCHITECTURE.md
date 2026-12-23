# The Ikirere website

React 19 and Tailwind 4 on Vite, written out as static HTML at build time and hosted on Vercel. One function, `api/pilot.ts`, sends requests from the contact page by email.

```
pnpm dev      work on the site
pnpm test     the sandbox's physics, the evidence register and the pilot function
pnpm build    check types, build, and write every page as HTML into dist/
```

## Pages

| Address | What it is for | Source |
|---|---|---|
| `/` | Fly a mission in the browser, see who it is for, the four steps of the product, then what it found in one mission | `src/pages/Home.tsx`, `src/sandbox/`, `src/home/` |
| `/systems` | IkirereSim in detail | `src/pages/Systems.tsx` |
| `/evidence` | Every model in the product and how it was checked | `src/pages/Evidence.tsx`, `src/data/models.ts` |
| `/research`, `/about`, `/careers`, `/updates` | The company | `src/pages/` |
| `/contact` | Ask for a demo, an evaluation, a licence or a partnership. `?for=demo`, `evaluation`, `licensing` or `partnership` chooses one | `src/pages/Contact.tsx`, `api/pilot.ts` |
| `/hardware` | Archived: the Horizon-1 concept in 3D. Not linked, and not in the site map | `src/pages/Hardware.tsx` |

An address that does not exist gets `404.html` with status 404.

## Where to change things

- **Titles, descriptions and share pictures:** `src/site.ts`. The page heads, the site map and `llms.txt` are written from it when the site is built.
- **A new page:** add it to `src/routes.tsx` and `src/site.ts`. The build stops if either is missing.
- **News:** `src/data/updates.ts`, newest first.
- **Who it is for:** `src/home/Who.tsx`, and the same in plain text in `src/documents.ts`. **How an evaluation works:** `src/data/pilot.ts`, for the home page and `/contact`. **People:** `src/data/team.ts`, for `/about`.
- **A new IkirereSim release:** `src/data/models.ts` for the evidence register (then the lists in `tests/models.test.ts`), what was tested on the whole application in `src/pages/Evidence.tsx`, the version in `src/head.ts` and `src/documents.ts`, and the screens in `public/sim`, listed in `src/components/Screen.tsx`.
- **Share pictures:** `node scripts/share-images.mjs` draws `public/og` again after a headline changes.
- **Colours and type:** the top of `src/index.css`. There are two surfaces, `.night` and `.bench`; a component reads its colours from the one it stands on. The bar at the top takes on the one passing behind it, so every section of a page needs one of the two.

## The sandbox

`src/sandbox` computes a mission in the visitor's browser: two-body motion with the Earth's flattening (J2), a cylindrical shadow, a spherical ground, the camera's reach and one battery. It leaves out drag, attitude, temperature, the link budget and picture formation, so the page calls it a quick estimate. `tests/sandbox.test.ts` holds it to published orbits, almanac dates and a five-day mission recorded in IkirereSim 1.6.1.

`src/data/flight.ts` is telemetry from three recorded flights of that mission: one that breaks its battery limit, and two that each change one thing and keep it. `public/reports/kigali-in-a-week.html` is the report IkirereSim exported for the first. The Kigali picture in `public/kigali` was formed by the third. It is simulated, from Sentinel-2 ground data, and must always be labelled so.

## What the site may claim

- The site sells IkirereSim as software a team adopts. It leads with customer outcomes, for aerospace engineers and enterprise buyers. The limits of the evidence are stated once, under Validation scope on `/evidence`.
- A computed mission is a simulation, never a flight.
- A figure about the product comes from a run or from the product's own evidence register. Nothing is estimated for effect.
- The evidence levels are used in the product's own sense. No model has been compared with hardware on a bench or with a spacecraft in orbit.
- IkirereOrbit and IkirereMesh are kept apart from the product, on `/research`. The earlier spacecraft roadmap is in `archive/` and is not described on any linked page.
- Customers, contracts and endorsements are named only once they are public.

## Requests

The form posts to `/api/pilot`, which checks the request again and sends it through [Resend](https://resend.com). Set these in the Vercel project:

| Variable | Meaning |
|---|---|
| `RESEND_API_KEY` | Required. Until it is set, the form tells visitors that it could not send and hands them their own words to send by email |
| `PILOT_FROM` | Sender, on a domain verified with Resend. Default `Ikirere website <pilot@ikirere.com>` |
| `PILOT_TO` | Where requests go. Default `research@ikirere.com` |
