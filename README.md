# Maison Lumière

A responsive Maison Lumière Paris fine-jewelry storefront, with a small API for the collection and concierge inquiries.

## Run locally

```sh
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app and API run together.

Product cards open detail pages at `#/products/{id}`. The shopping bag is available at `#/cart`, supports quantity changes and removal, and persists in browser storage. Hash-based routes work when refreshed on GitHub Pages. Checkout is a concierge order request; payment processing is not enabled in this portfolio demo.

## API

- `GET /api/health` — service status
- `GET /api/products` — collection catalog
- `POST /api/concierge` — validates and saves a customer inquiry
- `POST /api/newsletter` — validates and saves a newsletter signup

Concierge requests are written to `data/inquiries.jsonl` and that local data directory is ignored by Git. This is a portfolio/demo backend; connect a managed database, email delivery, and production spam protection before using it for real customer data.

## GitHub Pages

```sh
npm run build
```

The GitHub Actions workflow builds and deploys `dist/` from the `main` branch. In the repository settings, open **Pages** and set **Build and deployment → Source** to **GitHub Actions**.

GitHub Pages hosts only static files. The collection is bundled into the site, and the concierge and newsletter forms display demo-only confirmations; they do not submit or persist data. To accept live inquiries or mailing-list signups, connect those forms to an external API or hosted form service. The Express API remains available for local development and tests, but the static UI does not submit to it and it is not deployed to Pages.
