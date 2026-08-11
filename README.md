# Larnce Store

A bilingual (Arabic / English) online store for board games, card games and game tables in the UAE, with a built-in tournaments section.

## Features

- Storefront with product catalog, categories, search and filters
- Shopping cart and Stripe-powered checkout
- User accounts (register, login, email verification, password reset)
- Tournaments section with entry fees and prize pools
- Admin panel for managing products, categories and tournaments

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Prisma + PostgreSQL (Neon)
- NextAuth (credentials)
- Stripe
- Tailwind CSS

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Environment variables are documented in `.env.example` (copy to `.env` and fill in).

## Database

```bash
npx prisma migrate deploy   # apply migrations
npx prisma db seed          # seed competitions + admin user
```
