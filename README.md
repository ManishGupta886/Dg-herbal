# DG Herbal — The Royal Apothecary

Modern storefront for **Maharaja Majun** and **Power Up**.

- **Frontend:** React + Vite + Tailwind CSS (`/src`)
- **Backend:** Node.js + Express (`/server`)
- **Database:** MongoDB (Mongoose)

## Run locally

```bash
# 1. Backend
cd server
npm install
cp .env.example .env        # set MONGODB_URI (local mongod or MongoDB Atlas)
npm run dev                 # API on http://localhost:5000/api
npm run seed                # optional: (re)seed products

# 2. Frontend (project root, new terminal)
npm install
npm run dev                 # http://localhost:5173
```

For production: `npm run build` in the root, then `npm start` inside `server/` —
Express serves the built `dist/` folder along with the API.

To point the frontend to another API, set `VITE_API_URL` (e.g. `https://api.example.com/api`).

## API

| Method | Route                  | Purpose                                              |
| ------ | ---------------------- | ---------------------------------------------------- |
| GET    | `/api/health`          | API + DB status                                      |
| GET    | `/api/products`        | Product catalogue                                    |
| GET    | `/api/delivery/:pin`   | Delivery date estimate                               |
| POST   | `/api/orders`          | Place order (server-side pricing, 10% advance split) |
| POST   | `/api/orders/lookup`   | Track order (order no. + mobile)                     |
| POST   | `/api/orders/cancel`   | Cancel before shipping                               |
| GET    | `/api/reviews`         | Verified reviews                                     |
| POST   | `/api/reviews`         | Post review (delivered orders only)                  |
| POST   | `/api/callbacks`       | Request a callback                                   |

If the API is unreachable the storefront still works in a demo/offline mode
(orders and callbacks are kept in `localStorage`).
