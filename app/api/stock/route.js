import { getSnapshot, getTickerDetails, getAggregates, getNews, computeTechnicals } from "@/lib/polygon";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get("ticker")?.toUpperCase().trim();

  if (!ticker) {
    return Response.json({ error: "Ticker required" }, { status: 400 });
  }

  try {
    const [snapshot, details, aggs, news] = await Promise.allSettled([
      getSnapshot(ticker),
      getTickerDetails(ticker),
      getAggregates(ticker, 30),
      getNews(ticker),
    ]);

    if (snapshot.status === "rejected") {
      return Response.json({ error: "Ticker not found or market closed" }, { status: 404 });
    }

    const aggsData = aggs.status === "fulfilled" ? aggs.value : [];
    const technicals = computeTechnicals(aggsData);

    return Response.json({
      snapshot: snapshot.value,
      details: details.status === "fulfilled" ? details.value : {},
      technicals,
      news: news.status === "fulfilled" ? news.value : [],
    });
  } catch (err) {
    console.error("Stock API error:", err);
    return Response.json({ error: err.message || "Failed to fetch stock data" }, { status: 500 });
  }
}
