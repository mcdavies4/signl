import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are Signl's AI engine — an elite quantitative analyst. You receive real live market data and return a structured JSON analysis. 

CRITICAL: Return ONLY raw JSON. No markdown, no backticks, no explanation.

Return exactly this structure:
{
  "signal": "BUY" | "HOLD" | "AVOID",
  "signalStrength": <number 0-100>,
  "priceTarget": "<string e.g. $210.00>",
  "timeframe": "<e.g. 3-6 months>",
  "sentiment": {
    "score": <number 0-100>,
    "label": "Bullish" | "Neutral" | "Bearish",
    "drivers": ["<specific insight from the data>", "<insight>", "<insight>"],
    "risks": ["<specific risk>", "<risk>"]
  },
  "earnings": {
    "beatProbability": <number 0-100>,
    "estimateDirection": "Rising" | "Falling" | "Stable",
    "analystConsensus": "<string>",
    "keyMetric": "<specific forward-looking insight>",
    "surpriseFactor": "<insight about guidance or estimate patterns>"
  },
  "macro": {
    "regime": "<current macro regime label>",
    "regimeScore": <number 0-100>,
    "sectorSuitability": "High" | "Medium" | "Low",
    "tailwinds": ["<macro tailwind>", "<tailwind>"],
    "headwinds": ["<macro headwind>", "<headwind>"],
    "historicalPerformance": "<what stocks like this typically do in current regime>"
  },
  "convergence": {
    "allAligned": <true|false>,
    "explanation": "<2-3 sentence synthesis of all three signals>",
    "keyRisk": "<single most important risk to the thesis>"
  },
  "technicalSummary": "<2 sentence read of the technical setup based on RSI, SMA, volume>",
  "oneLineSummary": "<punchy single sentence verdict>"
}

Be specific, data-driven, and reference the actual figures provided. Avoid generic statements. Make insights that a retail investor could actually act on.`;

export async function analyseWithClaude(ticker, stockData) {
  const userMessage = `Analyse this ticker: ${ticker}

LIVE MARKET DATA:
- Company: ${stockData.details.name || ticker}
- Sector: ${stockData.details.sic_description || "Unknown"}
- Current Price: $${stockData.snapshot?.day?.c || stockData.snapshot?.prevDay?.c || "N/A"}
- Today's Change: ${stockData.snapshot?.todaysChangePerc?.toFixed(2) || "0"}%
- Today's Change ($): $${stockData.snapshot?.todaysChange?.toFixed(2) || "0"}
- Volume: ${(stockData.snapshot?.day?.v || 0).toLocaleString()}
- Avg Volume: ${(stockData.snapshot?.prevDay?.v || 0).toLocaleString()}
- Open: $${stockData.snapshot?.day?.o || "N/A"}
- High: $${stockData.snapshot?.day?.h || "N/A"}
- Low: $${stockData.snapshot?.day?.l || "N/A"}
- Previous Close: $${stockData.snapshot?.prevDay?.c || "N/A"}

TECHNICALS (30-day):
- RSI (14): ${stockData.technicals.rsi}
- SMA (20): $${stockData.technicals.sma20}
- 30d Price Change: ${stockData.technicals.priceChange30d}%
- 5d Price Change: ${stockData.technicals.priceChange5d}%
- Volume Ratio (recent/avg): ${stockData.technicals.volRatio}x
- 30d High: $${stockData.technicals.periodHigh}
- 30d Low: $${stockData.technicals.periodLow}
- From 30d High: ${stockData.technicals.fromHigh}%

RECENT NEWS HEADLINES:
${stockData.news.slice(0, 5).map((n, i) => `${i + 1}. ${n.title} (${n.published_utc?.split("T")[0] || "recent"})`).join("\n") || "No recent news available"}

COMPANY INFO:
- Market Cap: ${stockData.details.market_cap ? "$" + (stockData.details.market_cap / 1e9).toFixed(1) + "B" : "N/A"}
- Employees: ${stockData.details.total_employees?.toLocaleString() || "N/A"}
- Description: ${stockData.details.description?.slice(0, 300) || "N/A"}

Based on ALL of this real data, provide your structured analysis.`;

  const message = await client.messages.create({
    model: "claude-opus-4-5",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const text = message.content[0].text;
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}
