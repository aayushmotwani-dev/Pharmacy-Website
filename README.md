# Jabalpur Generic Meds — bilingual React storefront and admin dashboard

I built both sides of a sample shop in React, TypeScript and Vite. Switch between Hindi and English, redeem loyalty points at checkout, then inspect the order in the admin dashboard. The demo uses sample data and stores changes locally in your browser.

![Customers search in English or Hindi and place orders that the administrator can review in the same browser.](docs/order-flow.svg)

## Features

- **Customer side**: product browsing and search, cart and checkout with redeemable loyalty points, English and Hindi (`name_en` / `name_hi` on every product)
- **Admin side**: dashboard with charts (Recharts), product and order management, shop settings
- **Light and dark theme**

## Demo limitations

This is a front-end demo, not a production shop:

- There is no backend. Products, orders, settings and users are stored in the browser's `localStorage` (`services/dataService.ts`) and start from the sample data in `constants.ts`.
- The login is simulated. Any password is accepted, and `admin@shop.com` opens the admin panel. Do not use it to protect real data.
- Product names, prices and the weekly sales chart are sample data.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

The app runs at http://localhost:3000. Build with `npm run build`.

---

[Aayush Motwani](https://github.com/aayushmotwani-dev) · [Engineering portfolio](https://aayushmotwani.vercel.app/)
