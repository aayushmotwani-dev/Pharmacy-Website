# Jabalpur Generic Meds

A sample medicine shop in Hindi and English, with the owner's side included.

I built both sides in React, TypeScript and Vite. Order as a customer, then log in as the owner and find the order in the admin panel. The demo uses sample data and stores changes in your browser.

![The home page with medicine packs and a cabinet of brass-framed drawers](docs/home.webp)

## For customers

- Search and filter products, open their details and keep a wishlist
- Cart with quantities, delivery cost and loyalty points that can be redeemed
- Order history and confirmation
- Hindi and English, light and dark

![The product page](docs/products.webp)

<p>
<img src="docs/phone-home.webp" width="280" alt="Home page in Hindi on a phone">
<img src="docs/phone-products.webp" width="280" alt="Products in Hindi on a phone">
</p>

## For the owner

- Sales of the last seven days, added up from the orders in the shop
- A list of products that are running low
- Add and edit products. Upload your own photo, or drop it on the picture. It is made smaller in the browser before it is saved
- Orders with their status, and the shop's settings

| Dashboard | Add a product |
| --- | --- |
| ![Sales per day and products to reorder](docs/admin.webp) | ![Form with a field for your own photo](docs/form.webp) |

Expired products are marked and cannot be bought.

## Demo limitations

This is a front-end demo and not a real shop.

- There is no backend. Products, orders, settings and users are stored in the browser's `localStorage` (`services/dataService.ts`) and start from the sample data in `constants.ts`.
- The login is simulated. Any password is accepted, and `admin@shop.com` opens the admin panel. Do not use it to protect real data.
- Product names and prices are sample data, and nothing here is medical advice.
- Browser storage is small, so many large photos can fill it. The shop then shows a message.

## Run locally

Requires Node.js 22.18 or newer.

```bash
npm install
npm run dev
```

The app runs at http://localhost:3000. Build with `npm run build`. `npm test` checks discounts, delivery cost, points, sales per day and expiry dates.

The packs and the drawers on the home page are rendered in Blender. The typeface is Anek Devanagari (SIL Open Font License), served with the page.

## License

[MIT](LICENSE)

---

[Aayush Motwani](https://github.com/aayushmotwani-dev) · [Engineering portfolio](https://aayushmotwani.vercel.app/)
