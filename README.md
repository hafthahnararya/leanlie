# Leanlie

A calorie tracker for home cooks. Cook a recipe as a batch, weigh the pot, then log your portions by weight.
Made for the Web Design Essentials final project. It is a frontend-only prototype: everything is saved in the browser (localStorage), there is no backend.

Built with React, Vite, React Router and Tailwind CSS.

## How to run

You need Node.js installed.

```bash
npm install
npm run dev
```

Then open the link it shows (usually http://localhost:5173).

To try it on a phone on the same Wi-Fi, run `npm run dev -- --host` and open the "Network" link on the phone.

## Pages

| Page | What it does |
| --- | --- |
| Sign in / Sign up | Local accounts saved in the browser. Google and Apple buttons sign in to a demo account. |
| Onboarding | A few questions after sign up that set your daily calorie and macro goals. |
| Dashboard | Calories left today, macros, weekly chart, body progress, today's log. A short tutorial runs the first time. |
| Find recipes | Browse dishes and save them to your recipes. |
| Recipes | Build a recipe from ingredients and see the calories per serving and per 100 g. |
| Batches | Everything you cooked, grouped by day, with how much is left. |
| Scan food | Phone: take a photo with the camera. Desktop: upload a photo. Then log the dish. |
| Chef AI | Chat for cooking ideas, plus today's calorie budget. |
| Settings | Goals, profile, reminders, download accounts as CSV, log out, reset demo data. |

## Desktop and mobile

On a computer the menu is a sidebar on the left. On a phone there is a top bar and a bottom tab bar with a Scan button in the middle.

## Notes

- The app starts with demo data. Settings → Reset demo data brings it back.
- Passwords are stored as typed because this is a local prototype, so only use test passwords.
- Chef AI replies are scripted and the food scan guess is simulated. Both are mock-ups of the feature.
- Nutrition numbers are sample values.
