import { analyseWithClaude } from "@/lib/claude";

export async function POST(request) {
  try {
    const body = await request.json();
    const { ticker, stockData } = body;

    if (!ticker || !stockData) {
      return Response.json({ error: "ticker and stockData required" }, { status: 400 });
    }

    const analysis = await analyseWithClaude(ticker, stockData);
    return Response.json({ analysis });
  } catch (err) {
    console.error("Analyse API error:", err);
    return Response.json({ error: err.message || "Analysis failed" }, { status: 500 });
  }
}
