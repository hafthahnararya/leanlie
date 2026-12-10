# Leanlie

Calorie tracker for home cooks, built around cooked batches: build a recipe, weigh the cooked pot,
then log portions by weight. React + Vite + React Router + Tailwind CSS v4. All data lives in localStorage.

## Run it

```bash
npm install
npm run dev
```

## Dropping it into an existing Vite + React project

1. Copy `src/` over your `src/` (it has its own `main.jsx`, `App.jsx` and `index.css`).
2. Copy `public/favicon.svg`.
3. Add the Nunito font link from `index.html` to your own `index.html`.
4. `npm install react-router-dom tailwind-merge` and `npm install -D tailwindcss @tailwindcss/vite`
5. Add the Tailwind plugin to `vite.config.js` (or just copy this project's `vite.config.js`):

   ```js
   import tailwindcss from '@tailwindcss/vite'
   export default defineConfig({ plugins: [react(), tailwindcss()] })
   ```

## Styling

Everything is Tailwind classes. The brand colours and extra breakpoints live in the `@theme` block
in `src/index.css`, so you can write `bg-pine-700`, `text-muted`, `border-line`, `desk:grid-cols-4`
and so on. Shared pieces (Button, Card, Tag, Chip, inputs) are in `src/components/ui.jsx`.

## How the data works

- No Context. Each page reads what it needs with `useStoredState(key, seed)`, a `useState`
  that loads from localStorage on mount and saves on every change (`src/hooks/useStoredState.js`).
  Pages unmount when you switch routes, so every page starts from the latest saved data.
- Keys are prefixed `leanlie:` (see `KEYS` in `src/data/seed.js`).
- First run loads dummy data generated relative to today (`src/data/seed.js`).
  Settings → "Reset demo data" clears it and reloads the sample data.
- Toasts use a window event (`toast()` in `src/components/Toaster.jsx`), so no provider is needed.

## Structure

```
src/
  App.jsx                 routes
  components/             Layout (sidebar), modals, charts, small UI pieces
  pages/
    dashboard/            Dashboard + its cards
    recipes/              recipe list, editor, nutrition panel
    chef/                 Chef AI chat + scripted replies
    Discover.jsx          Find recipes
    Batches.jsx
    Settings.jsx
  lib/                    pure helpers: nutrition maths, dates, logbook, storage
  data/                   ingredient table, discover recipes, seed data
  index.css               Tailwind import + theme (colours, breakpoints)
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Dashboard (`?day=YYYY-MM-DD` picks a past day) |
| `/discover` | Find recipes |
| `/recipes`, `/recipes/:recipeId` | Recipe builder |
| `/chef` | Chef AI |
| `/batches` | Batches |
| `/settings` | Settings |
| `/logged-out` | Logged-out screen (from Settings → Log out) |

Nutrition numbers are sample values, not checked against TKPI or USDA. Chef AI replies are scripted;
swap `chefReply` in `src/pages/chef/replies.js` for a real API call when you have one.

If you deploy somewhere static (Netlify, Vercel), add an SPA fallback so deep links like
`/recipes/soto-ayam` load `index.html`.
