# Crypto Live — CoinPaprika demo (Node/Express/EJS)

## Setup

1. `npm install`
2. `npm run dev` (for development with nodemon) or `npm start`

Open http://localhost:3000

## Notes

- Server-side Axios calls fetch data from `https://api.coinpaprika.com/v1/tickers`.
- Free API limits apply (example: 20,000 calls/month). Avoid very frequent polling in production.
