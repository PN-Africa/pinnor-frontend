# Pinnor frontend (PNA 3 MVP)

Next.js 16 (App Router), React 19 and Tailwind CSS 4, in JSX.

## Run it

```bash
npm install
cp .env.example .env     # Windows PowerShell: copy .env.example .env
npm run dev
```

Open http://localhost:3000. Other scripts: `npm run lint`, `npm run build`, `npm start`.

## What is built (Week 3 parity)

| Piece | File |
| --- | --- |
| Navbar: logo, Home, Find Care, Bookings, About, Contact, mobile menu, active and hover states | `src/components/layout/Navbar.jsx` |
| Hero: headline, description, "Find a specialist" and "Browse healthcare facilities" buttons | `src/components/home/Hero.jsx` |
| Find Care: specialty, location, date, time of day; 1 column on phones, 2 on tablets, 4 on desktop | `src/components/home/FindCare.jsx` |
| Search results page (placeholder showing the search criteria from the URL) | `src/app/find-care/page.jsx` |
| Simple pages for Bookings, About and Contact | `src/app/bookings`, `about`, `contact` |
| Backend fetch helper, not used by any screen yet | `src/lib/api.js` |

Press Search on the home page and the criteria travel to `/find-care?specialty=...&location=...`.
Week 4 turns that page into real hospital and doctor results.

## Folder layout

```text
src/
  app/            routes (layout.jsx, page.jsx, find-care, bookings, about, contact)
  components/
    layout/       Navbar
    home/         Hero, FindCare
    common/       SelectField, ComingSoon (page shell)
  lib/            options.js (static form options), api.js (fetch wrapper)
```

## Next.js 16 notes

- `searchParams` and `params` are Promises in pages. Use `await searchParams` (see `find-care/page.jsx`).
- Components that use state, effects or `useRouter` need `"use client"` at the top.

## Notes

- Specialty and location lists in `src/lib/options.js` are static. Week 4 replaces them with backend data.
- The hero's "Example openings" are invented and only illustrate the idea.
- `NEXT_PUBLIC_API_URL` in `.env` is the backend base URL, used from Week 4.
