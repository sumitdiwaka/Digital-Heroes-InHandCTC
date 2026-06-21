# CTC → In-Hand Salary Calculator

A small tool that turns an Indian salary offer's CTC (Cost to Company) into an
honest **monthly in-hand number** — accounting for EPF, professional tax,
HRA, and both the new and old income-tax regimes (FY 2025–26 slabs).

Built for the Digital Heroes developer trial.

## Why this tool

CTC numbers on offer letters are almost never what lands in your bank
account. Every job-seeker (myself included, right now) ends up doing this
math by hand or guessing. This makes it instant and transparent — see
exactly where the difference between "offer" and "in-hand" goes: EPF,
professional tax, gratuity provisioning, and income tax.

## Stack

- Next.js 15 (App Router) + React 18 + TypeScript
- No external UI libraries — plain CSS, system font stacks
- No backend, no database, no API keys — pure client-side calculation

## Running locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Before you deploy — fill in your details

Open `app/page.tsx` and replace the two placeholders in the identity strip:

```tsx
<strong>YOUR_FULL_NAME_HERE</strong>
your.email@example.com
```

with your real name and a reachable email address.

## Deploying for free (Vercel)

1. Push this folder to a **new public GitHub repo**.
2. Go to [vercel.com](https://vercel.com) → sign up free with your GitHub
   account → "Add New Project" → import the repo.
3. Leave all settings on default (Vercel auto-detects Next.js) → **Deploy**.
4. No credit card is required for the free Hobby plan.

That's it — Vercel gives you a live `https://your-project.vercel.app` URL.

## Notes on accuracy

The tax and deduction logic is a simplified, good-faith estimate (current
FY 2025–26 slabs, standard EPF/gratuity assumptions). It is **not tax
advice** — actual payslips vary by company structure and individual
circumstances, as noted on the page itself.
