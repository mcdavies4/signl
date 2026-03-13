const BASE = "https://api.polygon.io";

export async function getSnapshot(ticker) {
  const res = await fetch(
    `${BASE}/v2/snapshot/locale/us/markets/stocks/tickers/${ticker}?apiKey=${process.env.POLYGON_API_KEY}`
  );
  if (!res.ok) throw new Error(`Polygon snapshot failed: ${res.status}`);
  const data = await res.json();
  if (data.status === "NOT_FOUND" || !data.ticker) throw new Error("Ticker not found");
  return data.ticker;
}

export async function getTickerDetails(ticker) {
  const res = await fetch(
    `${BASE}/v3/reference/tickers/${ticker}?apiKey=${process.env.POLYGON_API_KEY}`
  );
  if (!res.ok) throw new Error(`Polygon details failed: ${res.status}`);
  const data = await res.json();
  return data.results || {};
}

export async function getAggregates(ticker, days = 30) {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - days);
  const fromStr = from.toISOString().split("T")[0];
  const toStr = to.toISOString().split("T")[0];

  const res = await fetch(
    `${BASE}/v2/aggs/ticker/${ticker}/range/1/day/${fromStr}/${toStr}?adjusted=true&sort=asc&limit=50&apiKey=${process.env.POLYGON_API_KEY}`
  );
  if (!res.ok) throw new Error(`Polygon aggs failed: ${res.status}`);
  const data = await res.json();
  return data.results || [];
}

export async function getNews(ticker) {
  const res = await fetch(
    `${BASE}/v2/reference/news?ticker=${ticker}&limit=10&order=desc&apiKey=${process.env.POLYGON_API_KEY}`
  );
  if (!res.ok) return [];
  const data = await res.json();
  return data.results || [];
}

export function computeTechnicals(aggs) {
  if (!aggs || aggs.length < 2) return {};

  const closes = aggs.map((a) => a.c);
  const volumes = aggs.map((a) => a.v);

  // SMA 20
  const sma20 = closes.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, closes.length);

  // RSI 14
  const gains = [], losses = [];
  for (let i = 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    gains.push(diff > 0 ? diff : 0);
    losses.push(diff < 0 ? Math.abs(diff) : 0);
  }
  const avgGain = gains.slice(-14).reduce((a, b) => a + b, 0) / 14;
  const avgLoss = losses.slice(-14).reduce((a, b) => a + b, 0) / 14;
  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);

  // Volume trend
  const recentVol = volumes.slice(-5).reduce((a, b) => a + b, 0) / 5;
  const avgVol = volumes.reduce((a, b) => a + b, 0) / volumes.length;
  const volRatio = recentVol / avgVol;

  // Price change
  const priceChange30d = ((closes[closes.length - 1] - closes[0]) / closes[0]) * 100;
  const priceChange5d =
    closes.length >= 5
      ? ((closes[closes.length - 1] - closes[closes.length - 5]) / closes[closes.length - 5]) * 100
      : 0;

  // 52-week high/low from aggs
  const high = Math.max(...aggs.map((a) => a.h));
  const low = Math.min(...aggs.map((a) => a.l));
  const current = closes[closes.length - 1];
  const fromHigh = ((current - high) / high) * 100;

  return {
    sma20: sma20.toFixed(2),
    rsi: rsi.toFixed(1),
    volRatio: volRatio.toFixed(2),
    priceChange30d: priceChange30d.toFixed(2),
    priceChange5d: priceChange5d.toFixed(2),
    periodHigh: high.toFixed(2),
    periodLow: low.toFixed(2),
    fromHigh: fromHigh.toFixed(2),
  };
}
