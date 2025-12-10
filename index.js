// index.js (ESM version — works with "type": "module" in package.json)
import express from "express";
import axios from "axios";
import path from "path";
import { fileURLToPath } from "url"; // needed to get __dirname in ESM

// Convert import.meta.url to __filename and __dirname (works cross-platform)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static assets from /public
app.use(express.static(path.join(__dirname, 'public')));

// EJS as templating engine (make sure ejs is installed: npm i ejs)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Base URL for CoinPaprika free API
const COINPAPRIKA_BASE = 'https://api.coinpaprika.com/v1';

// Helper: fetch tickers (server-side)
async function fetchTickers() {
  const res = await axios.get(`${COINPAPRIKA_BASE}/tickers`);
  return res.data; // array of ticker objects
}

// Home route: show top N coins
app.get('/', async (req, res) => {
  try {
    const allTickers = await fetchTickers();
    // Keep only coins with a rank and sort by rank ascending (rank 1 = top)
    const tickersWithRank = allTickers.filter(t => t.rank && t.quotes && t.quotes.USD);
    tickersWithRank.sort((a, b) => a.rank - b.rank);

    const topN = 25; // adjust as needed
    const topCoins = tickersWithRank.slice(0, topN).map(t => ({
      id: t.id,
      name: t.name,
      symbol: t.symbol,
      rank: t.rank,
      price: t.quotes.USD.price,
      market_cap: t.quotes.USD.market_cap,
      volume_24h: t.quotes.USD.volume_24h,
      percent_change_24h: t.quotes.USD.percent_change_24h,
      last_updated: t.last_updated
    }));

    res.render('index', { coins: topCoins, error: null });
  } catch (error) {
    console.error('Error fetching tickers:', error.response?.status, error.message || error);
    res.status(500).render('index', { coins: [], error: 'Could not fetch data from CoinPaprika. Try again later.' });
  }
});

// Optional: coin detail route to fetch a single coin by id
app.get('/coin/:id', async (req, res) => {
  const coinId = req.params.id;

  try {
    const { data } = await axios.get(`${COINPAPRIKA_BASE}/tickers/${coinId}`);
    // pick fields to show on detail page
    const coin = {
      id: data.id,
      name: data.name,
      symbol: data.symbol,
      rank: data.rank,
      price: data.quotes?.USD?.price,
      market_cap: data.quotes?.USD?.market_cap,
      volume_24h: data.quotes?.USD?.volume_24h,
      percent_change_24h: data.quotes?.USD?.percent_change_24h,
      ath_price: data.quotes?.USD?.ath_price,
      ath_date: data.quotes?.USD?.ath_date,
      last_updated: data.last_updated,
      total_supply: data.total_supply,
      max_supply: data.max_supply
    };

    res.render('coin', { coin, error: null });
  } catch (error) {
    console.error('Error fetching coin:', error.response?.status, error.message || error);
    // Render a friendly page or redirect — here we send a 500 with a message
    res.status(500).render('coin', { coin: null, error: 'Coin not found or API error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
