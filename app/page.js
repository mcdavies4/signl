"use client";
import { useState, useRef, useEffect } from "react";
import styles from "./page.module.css";

const HOT_TICKERS = ["AAPL", "NVDA", "TSLA", "MSFT", "META", "AMZN", "GOOGL", "AMD"];

function ScoreRing({ score, color, size = 52 }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const [filled, setFilled] = useState(0);
  useEffect(() => { setTimeout(() => setFilled(score), 100); }, [score]);
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={3} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={3}
        strokeDasharray={circ} strokeLinecap="round"
        strokeDashoffset={circ - (circ * filled) / 100}
        style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.16,1,0.3,1)" }} />
    </svg>
  );
}

function ScoreBar({ value, color, animated }) {
  const [w, setW] = useState(0);
  useEffect(() => { if (animated) setTimeout(() => setW(value), 200); }, [animated, value]);
  return (
    <div style={{ width: "100%", height: 3, background: "rgba(255,255,255,0.07)", borderRadius: 2, overflow: "hidden" }}>
      <div style={{ height: "100%", borderRadius: 2, background: color, width: `${w}%`, transition: "width 1.2s cubic-bezier(0.16,1,0.3,1)" }} />
    </div>
  );
}

function Tag({ children, variant = "neutral" }) {
  const colors = {
    green: { bg: "rgba(0,255,135,0.1)", color: "#00ff87", border: "rgba(0,255,135,0.2)" },
    red: { bg: "rgba(255,71,87,0.1)", color: "#ff4757", border: "rgba(255,71,87,0.2)" },
    yellow: { bg: "rgba(255,211,42,0.1)", color: "#ffd32a", border: "rgba(255,211,42,0.2)" },
    blue: { bg: "rgba(100,180,255,0.1)", color: "#64b4ff", border: "rgba(100,180,255,0.2)" },
    neutral: { bg: "rgba(255,255,255,0.04)", color: "#667788", border: "rgba(255,255,255,0.08)" },
  };
  const c = colors[variant] || colors.neutral;
  return (
    <span style={{ display: "inline-block", borderRadius: 3, padding: "3px 8px", fontSize: 10,
      letterSpacing: "0.07em", background: c.bg, color: c.color, border: `1px solid ${c.border}` }}>
      {children}
    </span>
  );
}

function signalMeta(signal) {
  if (signal === "BUY") return { color: "#00ff87", bg: "rgba(0,255,135,0.08)", border: "rgba(0,255,135,0.25)" };
  if (signal === "AVOID") return { color: "#ff4757", bg: "rgba(255,71,87,0.08)", border: "rgba(255,71,87,0.25)" };
  return { color: "#ffd32a", bg: "rgba(255,211,42,0.08)", border: "rgba(255,211,42,0.25)" };
}

function scoreColor(s) {
  if (s >= 65) return "#00ff87";
  if (s >= 45) return "#ffd32a";
  return "#ff4757";
}

export default function Home() {
  const [ticker, setTicker] = useState("");
  const [phase, setPhase] = useState("idle"); // idle | fetching | analysing | done | error
  const [stockData, setStockData] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [animated, setAnimated] = useState(false);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);

  const run = async (t) => {
    const sym = (t || ticker).trim().toUpperCase();
    if (!sym || phase === "fetching" || phase === "analysing") return;

    setPhase("fetching");
    setErrorMsg("");
    setStockData(null);
    setAnalysis(null);
    setAnimated(false);

    try {
      // Step 1: Fetch live data
      const stockRes = await fetch(`/api/stock?ticker=${sym}`);
      const stockJson = await stockRes.json();
      if (!stockRes.ok) throw new Error(stockJson.error || "Failed to fetch stock data");
      setStockData(stockJson);

      // Step 2: AI Analysis
      setPhase("analysing");
      const aiRes = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker: sym, stockData: stockJson }),
      });
      const aiJson = await aiRes.json();
      if (!aiRes.ok) throw new Error(aiJson.error || "Analysis failed");

      setAnalysis(aiJson.analysis);
      setPhase("done");
      setTimeout(() => {
        setAnimated(true);
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setErrorMsg(err.message || "Something went wrong");
      setPhase("error");
    }
  };

  const sm = analysis ? signalMeta(analysis.signal) : null;
  const price = stockData?.snapshot?.day?.c || stockData?.snapshot?.prevDay?.c;
  const changePerc = stockData?.snapshot?.todaysChangePerc;
  const changeAbs = stockData?.snapshot?.todaysChange;
  const isUp = changePerc >= 0;

  return (
    <div className={styles.page}>
      {/* Grid BG */}
      <div className={styles.grid} />
      <div className={styles.glow} />

      <main className={styles.main}>
        {/* Nav */}
        <nav className={styles.nav}>
          <div className={styles.logo}>
            SIGNL<span style={{ color: "var(--green)" }}>.</span>
          </div>
          <div className={styles.navRight}>
            <div className={styles.liveDot} />
            <span className={styles.liveLabel}>LIVE DATA</span>
          </div>
        </nav>

        {/* Hero */}
        <section className={styles.hero}>
          <div className={styles.heroTag}>
            <span>AI · SENTIMENT · EARNINGS · MACRO</span>
          </div>
          <h1 className={styles.heroTitle}>
            Three signals.<br />
            <span style={{ color: "var(--green)" }}>One verdict.</span>
          </h1>
          <p className={styles.heroSub}>
            Real-time market data meets AI analysis. Get conviction-grade signals for any stock.
          </p>
        </section>

        {/* Search */}
        <section className={styles.searchSection}>
          <div className={styles.searchBox}>
            <span className={styles.dollarSign}>$</span>
            <input
              ref={inputRef}
              className={styles.searchInput}
              placeholder="ENTER TICKER"
              value={ticker}
              onChange={(e) => setTicker(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && run()}
              maxLength={10}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              className={styles.analyseBtn}
              onClick={() => run()}
              disabled={!ticker.trim() || phase === "fetching" || phase === "analysing"}
            >
              {phase === "fetching" ? "FETCHING DATA..." : phase === "analysing" ? "ANALYSING..." : "ANALYSE →"}
            </button>
          </div>

          <div className={styles.hotTickers}>
            {HOT_TICKERS.map((t) => (
              <button key={t} className={styles.chip} onClick={() => { setTicker(t); run(t); }}>{t}</button>
            ))}
          </div>

          {/* Status bar */}
          {(phase === "fetching" || phase === "analysing") && (
            <div className={styles.statusBar}>
              <div className={styles.statusSpinner} />
              <span>{phase === "fetching" ? "Pulling live market data from Polygon.io..." : "Claude AI is analysing sentiment, earnings, and macro signals..."}</span>
            </div>
          )}

          {phase === "error" && (
            <div className={styles.errorBox}>
              ⚠ {errorMsg}
            </div>
          )}
        </section>

        {/* Results */}
        {phase === "done" && analysis && stockData && (
          <section ref={resultsRef} className={`${styles.results} ${animated ? styles.resultsVisible : ""}`}>

            {/* Live Price Banner */}
            <div className={styles.priceBanner}>
              <div>
                <span className={styles.companyName}>{stockData.details?.name || ticker}</span>
                <span className={styles.tickerBadge}>{stockData.snapshot?.ticker || ticker}</span>
                {stockData.details?.sic_description && (
                  <span className={styles.sectorBadge}>{stockData.details.sic_description}</span>
                )}
              </div>
              <div className={styles.priceBlock}>
                <span className={styles.currentPrice}>${price?.toFixed(2)}</span>
                <span className={styles.priceChange} style={{ color: isUp ? "var(--green)" : "var(--red)" }}>
                  {isUp ? "▲" : "▼"} {Math.abs(changePerc)?.toFixed(2)}% (${Math.abs(changeAbs)?.toFixed(2)})
                </span>
              </div>
            </div>

            {/* Signal Card */}
            <div className={styles.signalCard} style={{ background: sm.bg, borderColor: sm.border }}>
              <div className={styles.signalLeft}>
                <div className={styles.signalLabel}>AI SIGNAL</div>
                <div className={styles.signalValue} style={{ color: sm.color }}>{analysis.signal}</div>
                <div className={styles.oneLineSummary}>{analysis.oneLineSummary}</div>
              </div>
              <div className={styles.signalRight}>
                <div className={styles.targetBlock}>
                  <div className={styles.targetLabel}>PRICE TARGET</div>
                  <div className={styles.targetValue}>{analysis.priceTarget}</div>
                  <div className={styles.timeframe}>{analysis.timeframe}</div>
                </div>
                <div className={styles.convictionBlock}>
                  <div className={styles.targetLabel} style={{ marginBottom: 8 }}>CONVICTION</div>
                  <ScoreBar value={analysis.signalStrength} color={sm.color} animated={animated} />
                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
                    <span style={{ fontSize: 12, color: sm.color }}>{analysis.signalStrength}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Three Pillars */}
            <div className={styles.pillars}>

              {/* Sentiment */}
              <div className={styles.pillar}>
                <div className={styles.pillarHeader}>
                  <div>
                    <div className={styles.pillarLabel}>SENTIMENT</div>
                    <div className={styles.pillarTitle} style={{ color: scoreColor(analysis.sentiment.score) }}>
                      {analysis.sentiment.label}
                    </div>
                  </div>
                  <div style={{ position: "relative", width: 52, height: 52 }}>
                    <ScoreRing score={analysis.sentiment.score} color={scoreColor(analysis.sentiment.score)} size={52} />
                    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: scoreColor(analysis.sentiment.score), fontWeight: 500 }}>
                      {analysis.sentiment.score}
                    </div>
                  </div>
                </div>
                <div className={styles.divider} />
                <div className={styles.listSection}>
                  <div className={styles.listLabel} style={{ color: "var(--green)" }}>▲ DRIVERS</div>
                  {analysis.sentiment.drivers.map((d, i) => (
                    <div key={i} className={styles.listItem} style={{ borderColor: "rgba(0,255,135,0.25)" }}>{d}</div>
                  ))}
                </div>
                <div className={styles.listSection} style={{ marginTop: 14 }}>
                  <div className={styles.listLabel} style={{ color: "var(--red)" }}>▼ RISKS</div>
                  {analysis.sentiment.risks.map((r, i) => (
                    <div key={i} className={styles.listItem} style={{ borderColor: "rgba(255,71,87,0.25)" }}>{r}</div>
                  ))}
                </div>
              </div>

              {/* Earnings */}
              <div className={styles.pillar}>
                <div className={styles.pillarLabel}>EARNINGS PREDICTION</div>
                <div className={styles.pillarTitle}>Next Quarter</div>
                <div className={styles.divider} />
                <div className={styles.metricsGrid}>
                  <div className={styles.metricBox}>
                    <div className={styles.metricLabel}>BEAT PROB.</div>
                    <div className={styles.metricValue} style={{ color: scoreColor(analysis.earnings.beatProbability) }}>
                      {analysis.earnings.beatProbability}%
                    </div>
                  </div>
                  <div className={styles.metricBox}>
                    <div className={styles.metricLabel}>ESTIMATES</div>
                    <div className={styles.metricValue} style={{
                      color: analysis.earnings.estimateDirection === "Rising" ? "var(--green)" :
                             analysis.earnings.estimateDirection === "Falling" ? "var(--red)" : "var(--yellow)"
                    }}>
                      {analysis.earnings.estimateDirection}
                    </div>
                  </div>
                </div>
                <div className={styles.infoBlock}>
                  <div className={styles.infoLabel}>CONSENSUS</div>
                  <div className={styles.infoValue}>{analysis.earnings.analystConsensus}</div>
                </div>
                <div className={styles.infoBlock}>
                  <div className={styles.infoLabel}>KEY METRIC</div>
                  <div className={styles.infoValue}>{analysis.earnings.keyMetric}</div>
                </div>
                <div className={styles.infoBlock} style={{ background: "rgba(100,180,255,0.05)", borderLeft: "3px solid rgba(100,180,255,0.35)", paddingLeft: 10 }}>
                  <div className={styles.infoLabel} style={{ color: "var(--blue)" }}>SURPRISE FACTOR</div>
                  <div className={styles.infoValue} style={{ color: "var(--blue)" }}>{analysis.earnings.surpriseFactor}</div>
                </div>
              </div>

              {/* Macro */}
              <div className={styles.pillar}>
                <div className={styles.pillarLabel}>MACRO REGIME</div>
                <div className={styles.pillarTitle}>{analysis.macro.regime}</div>
                <div className={styles.divider} />
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                  <Tag variant={analysis.macro.sectorSuitability === "High" ? "green" : analysis.macro.sectorSuitability === "Medium" ? "yellow" : "red"}>
                    Sector Fit: {analysis.macro.sectorSuitability}
                  </Tag>
                  <Tag variant="blue">Regime Score: {analysis.macro.regimeScore}</Tag>
                </div>
                <div className={styles.listSection}>
                  <div className={styles.listLabel} style={{ color: "var(--green)" }}>TAILWINDS</div>
                  {analysis.macro.tailwinds.map((t, i) => (
                    <div key={i} className={styles.listItem} style={{ borderColor: "rgba(0,255,135,0.25)" }}>{t}</div>
                  ))}
                </div>
                <div className={styles.listSection} style={{ marginTop: 14 }}>
                  <div className={styles.listLabel} style={{ color: "var(--red)" }}>HEADWINDS</div>
                  {analysis.macro.headwinds.map((h, i) => (
                    <div key={i} className={styles.listItem} style={{ borderColor: "rgba(255,71,87,0.25)" }}>{h}</div>
                  ))}
                </div>
                <div style={{ marginTop: 14, padding: "10px 12px", background: "rgba(100,180,255,0.05)", borderRadius: 6, borderLeft: "3px solid rgba(100,180,255,0.35)" }}>
                  <div className={styles.infoValue} style={{ color: "var(--blue)" }}>{analysis.macro.historicalPerformance}</div>
                </div>
              </div>
            </div>

            {/* Technical Summary */}
            <div className={styles.techCard}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: 16, marginBottom: 20 }}>
                {[
                  { label: "RSI (14)", value: stockData.technicals.rsi, color: parseFloat(stockData.technicals.rsi) > 70 ? "var(--red)" : parseFloat(stockData.technicals.rsi) < 30 ? "var(--green)" : "var(--yellow)" },
                  { label: "SMA (20)", value: `$${stockData.technicals.sma20}` },
                  { label: "5d CHANGE", value: `${stockData.technicals.priceChange5d}%`, color: parseFloat(stockData.technicals.priceChange5d) >= 0 ? "var(--green)" : "var(--red)" },
                  { label: "30d CHANGE", value: `${stockData.technicals.priceChange30d}%`, color: parseFloat(stockData.technicals.priceChange30d) >= 0 ? "var(--green)" : "var(--red)" },
                  { label: "VOL RATIO", value: `${stockData.technicals.volRatio}x`, color: parseFloat(stockData.technicals.volRatio) > 1.2 ? "var(--green)" : "var(--muted)" },
                  { label: "FROM HIGH", value: `${stockData.technicals.fromHigh}%`, color: parseFloat(stockData.technicals.fromHigh) < -15 ? "var(--red)" : "var(--muted)" },
                ].map((m) => (
                  <div key={m.label} className={styles.techMetric}>
                    <div className={styles.techLabel}>{m.label}</div>
                    <div className={styles.techValue} style={{ color: m.color || "var(--text)" }}>{m.value}</div>
                  </div>
                ))}
              </div>
              <div className={styles.techSummaryText}>{analysis.technicalSummary}</div>
            </div>

            {/* Convergence */}
            <div className={styles.convergenceCard} style={{ borderColor: analysis.convergence.allAligned ? "rgba(0,255,135,0.2)" : "rgba(255,211,42,0.2)" }}>
              <div style={{ fontSize: 28, marginRight: 20, flexShrink: 0 }}>
                {analysis.convergence.allAligned ? "⚡" : "⚠️"}
              </div>
              <div style={{ flex: 1 }}>
                <div className={styles.pillarLabel} style={{ marginBottom: 8 }}>
                  SIGNAL CONVERGENCE — {analysis.convergence.allAligned ? "ALL ALIGNED" : "MIXED SIGNALS"}
                </div>
                <p className={styles.convergenceText}>{analysis.convergence.explanation}</p>
                <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <Tag variant="red">⚠ {analysis.convergence.keyRisk}</Tag>
                  <Tag variant="neutral">For educational purposes only — not financial advice</Tag>
                </div>
              </div>
            </div>

            {/* News */}
            {stockData.news?.length > 0 && (
              <div className={styles.newsSection}>
                <div className={styles.pillarLabel} style={{ marginBottom: 14 }}>RECENT NEWS</div>
                <div className={styles.newsList}>
                  {stockData.news.slice(0, 5).map((n, i) => (
                    <a key={i} href={n.article_url} target="_blank" rel="noopener noreferrer" className={styles.newsItem}>
                      <div className={styles.newsDate}>{n.published_utc?.split("T")[0]}</div>
                      <div className={styles.newsTitle}>{n.title}</div>
                      <div className={styles.newsSource}>{n.publisher?.name} →</div>
                    </a>
                  ))}
                </div>
              </div>
            )}

          </section>
        )}

        {/* Footer */}
        <footer className={styles.footer}>
          <span>SIGNL<span style={{ color: "var(--green)" }}>.</span></span>
          <span style={{ color: "var(--muted)", fontSize: 11 }}>Powered by Polygon.io + Claude AI · Not financial advice</span>
        </footer>
      </main>
    </div>
  );
}
