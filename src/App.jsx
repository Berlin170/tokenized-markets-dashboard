import { useState, useEffect, useCallback, useMemo, useRef } from "react";

const API_KEY = import.meta.env.VITE_GOLDRUSH_API_KEY;
const INFO_URL = "https://hypercore.goldrushdata.com/info";
const PUBLIC_INFO_URL = "https://api.hyperliquid.xyz/info";

const META = {
  XYZ100: ["trade[XYZ] Index", "Indices"], TSLA: ["Tesla", "Equities"], NVDA: ["Nvidia", "Equities"],
  GOLD: ["Gold", "Commodities"], HOOD: ["Robinhood", "Equities"], INTC: ["Intel", "Equities"],
  PLTR: ["Palantir", "Equities"], COIN: ["Coinbase", "Equities"], META: ["Meta Platforms", "Equities"],
  AAPL: ["Apple", "Equities"], MSFT: ["Microsoft", "Equities"], ORCL: ["Oracle", "Equities"],
  GOOGL: ["Alphabet", "Equities"], AMZN: ["Amazon", "Equities"], AMD: ["AMD", "Equities"],
  MU: ["Micron", "Equities"], SNDK: ["SanDisk", "Equities"], MSTR: ["MicroStrategy", "Equities"],
  CRCL: ["Circle", "Equities"], NFLX: ["Netflix", "Equities"], COST: ["Costco", "Equities"],
  LLY: ["Eli Lilly", "Equities"], SKHX: ["SK hynix", "Equities"], TSM: ["Taiwan Semiconductor", "Equities"],
  JPY: ["Japanese Yen", "Forex"], EUR: ["Euro", "Forex"], SILVER: ["Silver", "Commodities"],
  RIVN: ["Rivian", "Equities"], BABA: ["Alibaba", "Equities"], CL: ["Crude Oil (WTI)", "Commodities"],
  COPPER: ["Copper", "Commodities"], NATGAS: ["Natural Gas", "Commodities"], URANIUM: ["Uranium", "Commodities"],
  ALUMINIUM: ["Aluminium", "Commodities"], SMSN: ["Samsung", "Equities"], PLATINUM: ["Platinum", "Commodities"],
  USAR: ["USA Rare Earth", "Equities"], CRWV: ["CoreWeave", "Equities"], URNM: ["Uranium Miners ETF", "Commodities"],
  PALLADIUM: ["Palladium", "Commodities"], DXY: ["US Dollar Index", "Forex"], GME: ["GameStop", "Equities"],
  KR200: ["KOSPI 200", "Indices"], SOFTBANK: ["SoftBank", "Equities"], JP225: ["Nikkei 225", "Indices"],
  HYUNDAI: ["Hyundai Motor", "Equities"], KIOXIA: ["Kioxia", "Equities"], EWY: ["South Korea ETF", "Indices"],
  EWJ: ["Japan ETF", "Indices"], BRENTOIL: ["Brent Crude Oil", "Commodities"], VIX: ["Volatility Index", "Indices"],
  HIMS: ["Hims & Hers", "Equities"], SP500: ["S&P 500", "Indices"], DKNG: ["DraftKings", "Equities"],
  LITE: ["Lumentum", "Equities"], CORN: ["Corn", "Commodities"], XLE: ["Energy Sector ETF", "Indices"],
  WHEAT: ["Wheat", "Commodities"], TTF: ["EU Natural Gas", "Commodities"], BX: ["Blackstone", "Equities"],
  PURRDAT: ["PurrDAT", "Equities"], MRVL: ["Marvell", "Equities"], RKLB: ["Rocket Lab", "Equities"],
  BIRD: ["Allbirds", "Equities"], VOL: ["Volatility", "Indices"], DRAM: ["DRAM Index", "Commodities"],
  CBRS: ["Coherent", "Equities"], EWZ: ["Brazil ETF", "Indices"], KRW: ["Korean Won", "Forex"],
  ZM: ["Zoom", "Equities"], EBAY: ["eBay", "Equities"], H100: ["Nvidia H100 Index", "Indices"],
  NIFTY: ["Nifty 50", "Indices"], ARM: ["Arm Holdings", "Equities"], EWT: ["Taiwan ETF", "Indices"],
  GBP: ["British Pound", "Forex"], SPCX: ["SpaceX", "Equities"], IBOV: ["Bovespa", "Indices"],
  ASML: ["ASML", "Equities"], MINIMAX: ["MiniMax", "Equities"], BB: ["BlackBerry", "Equities"],
  QNT: ["Quanta Services", "Equities"], DELL: ["Dell", "Equities"], IBM: ["IBM", "Equities"],
  AVGO: ["Broadcom", "Equities"], NOW: ["ServiceNow", "Equities"], NBIS: ["Nebius", "Equities"],
  WDC: ["Western Digital", "Equities"], NOK: ["Nokia", "Equities"], SMH: ["Semiconductor ETF", "Indices"],
  BE: ["Bloom Energy", "Equities"], ZHIPU: ["Zhipu AI", "Equities"],
};
// Real company domains for logo lookup. ETFs/indices/commodities/forex
// intentionally omitted -- they don't have a single owning company, so they
// fall back to a letter badge instead of guessing a logo.
const LOGO_DOMAIN = {
  AAPL: "apple.com", MSFT: "microsoft.com", GOOGL: "abc.xyz", AMZN: "amazon.com", META: "meta.com",
  TSLA: "tesla.com", NVDA: "nvidia.com", AMD: "amd.com", INTC: "intel.com", PLTR: "palantir.com",
  COIN: "coinbase.com", ORCL: "oracle.com", MU: "micron.com", SNDK: "sandisk.com", MSTR: "microstrategy.com",
  CRCL: "circle.com", NFLX: "netflix.com", COST: "costco.com", LLY: "lilly.com", SKHX: "skhynix.com",
  TSM: "tsmc.com", RIVN: "rivian.com", BABA: "alibaba.com", SMSN: "samsung.com", CRWV: "coreweave.com",
  GME: "gamestop.com", SOFTBANK: "softbank.jp", HYUNDAI: "hyundai.com", KIOXIA: "kioxia.com",
  HIMS: "hims.com", DKNG: "draftkings.com", LITE: "lumentum.com", BX: "blackstone.com", MRVL: "marvell.com",
  RKLB: "rocketlabusa.com", BIRD: "allbirds.com", CBRS: "coherent.com", ZM: "zoom.us", EBAY: "ebay.com",
  ARM: "arm.com", SPCX: "spacex.com", ASML: "asml.com", BB: "blackberry.com", QNT: "quantaservices.com",
  DELL: "dell.com", IBM: "ibm.com", AVGO: "broadcom.com", NOW: "servicenow.com", NBIS: "nebius.com",
  WDC: "westerndigital.com", NOK: "nokia.com", BE: "bloomenergy.com", HOOD: "robinhood.com",
};
const TABS = ["All", "Equities", "Commodities", "Forex", "Indices"];
const RANGES = { "1D": { days: 1, interval: "15m" }, "3D": { days: 3, interval: "1h" }, "7D": { days: 7, interval: "4h" } };
const HIST_LEN = 30;

const BG = "#0a0b0d", CARD = "#13151b", LINE = "#22252e";
const GOLD = "#c9a868", GREEN = "#22c55e", RED = "#ef4444", TEXT = "#e8e8ea", MUTE = "#6b7280";

async function postInfo(body) {
  try {
    const r = await fetch(INFO_URL, { method: "POST", headers: { Authorization: `Bearer ${API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) return await r.json();
  } catch {}
  const r2 = await fetch(PUBLIC_INFO_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r2.ok) throw new Error("HTTP " + r2.status);
  return await r2.json();
}

async function fetchCandles(sym, rangeKey) {
  const r = RANGES[rangeKey];
  const endTime = Date.now();
  const startTime = endTime - r.days * 86400000;
  try {
    const data = await postInfo({ type: "candleSnapshot", req: { coin: `xyz:${sym}`, interval: r.interval, startTime, endTime } });
    if (!Array.isArray(data)) return [];
    return data.map(c => ({ t: c.t, c: parseFloat(c.c) })).filter(c => Number.isFinite(c.c));
  } catch {
    return null; // null = fetch failed (e.g. 502); [] = fetch succeeded with no data
  }
}

const fmtPrice = n => {
  if (!Number.isFinite(n)) return "--";
  const dp = n >= 1000 ? 1 : n >= 1 ? 2 : 4;
  return "$" + n.toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp });
};
const fmtPct = n => Number.isFinite(n) ? (n >= 0 ? "+" : "") + n.toFixed(2) + "%" : "--";
const fmtVol = n => !n || !Number.isFinite(n) ? "--" : n >= 1e9 ? "$" + (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? "$" + (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? "$" + (n / 1e3).toFixed(1) + "K" : "$" + n.toFixed(0);

function Logo({ sym, size = 22 }) {
  const domain = LOGO_DOMAIN[sym];
  // Two-stage fallback: Clearbit's real logo first, then Google's favicon
  // service (rarely blocked, since blocking google.com breaks most sites),
  // then a plain letter badge if both DNS-fail or 404.
  const [stage, setStage] = useState(0);
  if (!domain || stage >= 2) {
    return <div style={{ width: size, height: size, borderRadius: "50%", background: LINE, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.42, fontWeight: 700, color: MUTE, flexShrink: 0 }}>{sym[0]}</div>;
  }
  const src = stage === 0 ? `https://logo.clearbit.com/${domain}` : `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  return <img src={src} width={size} height={size} style={{ borderRadius: "50%", background: "#fff", objectFit: "contain", flexShrink: 0 }} onError={() => setStage(s => s + 1)} alt={sym} />;
}

function Sparkline({ data, color, w = 110, h = 34 }) {
  if (!data || data.length < 2) return <svg width={w} height={h} />;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * (h - 4) - 2}`).join(" ");
  const areaPts = `0,${h} ${pts} ${w},${h}`;
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      <polygon points={areaPts} fill={color} opacity={0.12} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function CountUp({ value, duration = 600, formatter }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);
  useEffect(() => {
    const from = prevRef.current;
    const to = value;
    if (!Number.isFinite(from) || !Number.isFinite(to) || from === to) {
      setDisplay(to);
      prevRef.current = to;
      return;
    }
    const start = performance.now();
    let raf;
    const tick = now => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(from + (to - from) * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
      else prevRef.current = to;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return formatter ? formatter(display) : Math.round(display);
}

function exportCSV(rows) {
  const esc = v => `"${String(v).replace(/"/g, '""')}"`;
  const header = ["Symbol", "Name", "Category", "Price", "24h % Change", "Volume", "Stale"];
  const lines = rows.map(r => [
    esc(r.sym), esc(r.label), esc(r.cat), r.px,
    r.isStale ? "" : (Number.isFinite(r.pct) ? r.pct.toFixed(2) : ""),
    r.vol, r.isStale ? "yes" : "no",
  ].join(","));
  const csv = [header.join(","), ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tokenized-markets-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function heatColor(pct, isStale) {
  if (isStale || !Number.isFinite(pct)) return "rgba(107,114,128,0.18)";
  const mag = Math.min(Math.abs(pct) / 5, 1);
  return pct >= 0 ? `rgba(34,197,94,${0.12 + mag * 0.55})` : `rgba(239,68,68,${0.12 + mag * 0.55})`;
}

function CandleChart({ candles, compare, loading, error }) {
  const W = 760, H = 260, padR = 54, padB = 22, padT = 10, padL = 6;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const svgRef = useRef(null);
  const [hoverIdx, setHoverIdx] = useState(null);
  if (loading && (!candles || candles.length < 2) && !error) {
    return <div style={{ height: H, display: "flex", alignItems: "center", justifyContent: "center", color: MUTE, fontSize: 12 }}>Loading chart...</div>;
  }
  if (error && (!candles || candles.length < 2)) {
    return <div style={{ height: H, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#d97706", fontSize: 12, gap: 4 }}>
      <span>Chart temporarily unavailable (GoldRush API error)</span>
      <span style={{ fontSize: 10, color: MUTE }}>Retrying automatically...</span>
    </div>;
  }
  if (!candles || candles.length < 2) {
    return <div style={{ height: H, display: "flex", alignItems: "center", justifyContent: "center", color: MUTE, fontSize: 12 }}>No chart data available</div>;
  }
  const closes = candles.map(c => c.c);
  const min = Math.min(...closes), max = Math.max(...closes);
  const rng = (max - min) || 1;
  const xAt = i => padL + (i / (candles.length - 1)) * plotW;
  const yAt = v => padT + (1 - (v - min) / rng) * plotH;
  const linePts = candles.map((c, i) => `${xAt(i)},${yAt(c.c)}`).join(" ");

  let comparePts = "";
  if (compare && compare.length > 1) {
    const cc = compare.map(c => c.c);
    const base = cc[0];
    const pct = cc.map(v => ((v - base) / base) * 100);
    const pmin = Math.min(...pct), pmax = Math.max(...pct);
    const prange = (pmax - pmin) || 1;
    comparePts = compare.map((c, i) => {
      const xi = padL + (i / (compare.length - 1)) * plotW;
      const yi = padT + (1 - (pct[i] - pmin) / prange) * plotH;
      return `${xi},${yi}`;
    }).join(" ");
  }

  const tickCount = 5;
  const ticks = Array.from({ length: tickCount }, (_, k) => Math.round((k * (candles.length - 1)) / (tickCount - 1)));
  const yTicks = [min, (min + max) / 2, max];

  const handleMove = e => {
    const rect = svgRef.current.getBoundingClientRect();
    const xFrac = (e.clientX - rect.left) / rect.width;
    const xView = xFrac * W;
    let idx = Math.round(((xView - padL) / plotW) * (candles.length - 1));
    idx = Math.max(0, Math.min(candles.length - 1, idx));
    setHoverIdx(idx);
  };
  const handleLeave = () => setHoverIdx(null);

  return (
    <svg ref={svgRef} width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block", cursor: "crosshair" }} onMouseMove={handleMove} onMouseLeave={handleLeave}>
      {yTicks.map((v, idx) => (
        <g key={idx}>
          <line x1={padL} x2={W - padR} y1={yAt(v)} y2={yAt(v)} stroke={LINE} strokeWidth={1} />
          <text x={W - padR + 6} y={yAt(v) + 3} fontSize="9" fill={MUTE}>{fmtPrice(v)}</text>
        </g>
      ))}
      {ticks.map((ti, idx) => {
        const d = new Date(candles[ti].t);
        const prevD = idx > 0 ? new Date(candles[ticks[idx - 1]].t) : null;
        const lbl = (!prevD || d.getDate() !== prevD.getDate()) ? String(d.getDate()) : `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
        return <text key={idx} x={xAt(ti)} y={H - 4} fontSize="9" fill={MUTE} textAnchor="middle">{lbl}</text>;
      })}
      {comparePts && <polyline points={comparePts} fill="none" stroke={MUTE} strokeWidth={1.3} strokeDasharray="3,3" />}
      <polyline points={linePts} fill="none" stroke={GOLD} strokeWidth={1.8} strokeLinejoin="round" />
      {hoverIdx !== null && (() => {
        const c = candles[hoverIdx];
        const d = new Date(c.t);
        const dateLbl = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
        const boxW = 96, boxH = 32;
        let bx = xAt(hoverIdx) + 8;
        if (bx + boxW > W - 4) bx = xAt(hoverIdx) - boxW - 8;
        const by = padT + 4;
        return (
          <g>
            <line x1={xAt(hoverIdx)} x2={xAt(hoverIdx)} y1={padT} y2={H - padB} stroke={MUTE} strokeWidth={1} strokeDasharray="2,2" />
            <circle cx={xAt(hoverIdx)} cy={yAt(c.c)} r={3} fill={GOLD} />
            <rect x={bx} y={by} width={boxW} height={boxH} rx={4} fill={BG} stroke={LINE} />
            <text x={bx + 8} y={by + 14} fontSize="10" fill={TEXT} fontWeight="700">{fmtPrice(c.c)}</text>
            <text x={bx + 8} y={by + 26} fontSize="8.5" fill={MUTE}>{dateLbl}</text>
          </g>
        );
      })()}
    </svg>
  );
}

export default function App() {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState("loading");
  const [updated, setUpdated] = useState(null);
  const [tab, setTab] = useState("All");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("pct");
  const [sortDir, setSortDir] = useState(-1);
  const [selectedSym, setSelectedSym] = useState(null);
  const [range, setRange] = useState("3D");
  const [candleData, setCandleData] = useState([]);
  const [compareData, setCompareData] = useState([]);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartError, setChartError] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [searchErr, setSearchErr] = useState(false);
  const historyRef = useRef({});
  const initedRef = useRef(false);
  const chartRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await postInfo({ type: "metaAndAssetCtxs", dex: "xyz" });
      const universe = data?.[0]?.universe || [];
      const ctxs = data?.[1] || [];
      const next = universe.map((u, i) => {
        const sym = u.name.replace(/^xyz:/, "");
        const ctx = ctxs[i] || {};
        const px = parseFloat(ctx.markPx);
        const prev = parseFloat(ctx.prevDayPx);
        const vol = parseFloat(ctx.dayNtlVlm || 0);
        const isStale = !vol || vol === 0 || px === prev;
        const pct = !isStale && prev > 0 ? ((px - prev) / prev) * 100 : null;
        const [label, cat] = META[sym] || [sym, "Equities"];
        if (Number.isFinite(px)) {
          const h = historyRef.current[sym] || [];
          h.push(px);
          if (h.length > HIST_LEN) h.shift();
          historyRef.current[sym] = h;
        }
        return { sym, label, cat, px, pct, vol, isStale, hist: [...(historyRef.current[sym] || [])] };
      }).filter(r => Number.isFinite(r.px));
      setRows(next);
      setStatus("live");
      setUpdated(new Date());
    } catch {
      setStatus("demo");
    }
  }, []);

  useEffect(() => {
    if (!API_KEY || API_KEY === "YOUR_KEY_HERE") { setStatus("nokey"); return; }
    load();
    const iv = setInterval(load, 20000);
    return () => clearInterval(iv);
  }, [load]);

  const liveRows = rows.filter(r => !r.isStale && Number.isFinite(r.pct));
  const topMover = [...liveRows].sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))[0];

  useEffect(() => {
    if (!initedRef.current && topMover) { setSelectedSym(topMover.sym); initedRef.current = true; }
  }, [topMover]);

  useEffect(() => {
    if (!selectedSym) return;
    let cancelled = false;
    let retryTimer = null;
    const run = async () => {
      setChartLoading(true);
      const [c, cmp] = await Promise.all([
        fetchCandles(selectedSym, range),
        selectedSym !== "SP500" ? fetchCandles("SP500", range) : Promise.resolve([]),
      ]);
      if (cancelled) return;
      setChartLoading(false);
      if (c === null) {
        // Real fetch failure (e.g. 502) -- keep whatever chart we already
        // have on screen rather than wiping it, flag the error, and retry
        // sooner than the normal 60s cadence.
        setChartError(true);
        retryTimer = setTimeout(run, 8000);
      } else {
        setChartError(false);
        setCandleData(c);
        setCompareData(cmp === null ? [] : cmp);
      }
    };
    run();
    const iv = setInterval(run, 60000);
    return () => { cancelled = true; clearInterval(iv); if (retryTimer) clearTimeout(retryTimer); };
  }, [selectedSym, range]);

  const filtered = useMemo(() => {
    let r = rows;
    if (tab !== "All") r = r.filter(x => x.cat === tab);
    if (query.trim()) {
      const q = query.trim().toUpperCase();
      r = r.filter(x => x.sym.includes(q) || x.label.toUpperCase().includes(q));
    }
    const dir = sortDir;
    return [...r].sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey];
      if (!Number.isFinite(av) && !Number.isFinite(bv)) return 0;
      if (!Number.isFinite(av)) return 1;
      if (!Number.isFinite(bv)) return -1;
      return (av - bv) * dir;
    });
  }, [rows, tab, query, sortKey, sortDir]);

  const toggleSort = key => {
    if (sortKey === key) setSortDir(d => -d);
    else { setSortKey(key); setSortDir(-1); }
  };

  const selectSym = sym => {
    setSelectedSym(sym);
    chartRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const onSearchKey = e => {
    if (e.key !== "Enter") return;
    const v = searchVal.trim().toUpperCase();
    const hit = rows.find(r => r.sym === v);
    if (hit) { setSelectedSym(v); setSearchErr(false); } else { setSearchErr(true); }
  };

  if (status === "nokey") {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: BG, color: TEXT, fontFamily: "system-ui,sans-serif" }}>
        <div style={{ textAlign: "center", padding: 40, border: `1px solid ${LINE}`, borderRadius: 12, background: CARD, maxWidth: 420 }}>
          <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8, color: GOLD }}>API Key Required</div>
          <p style={{ fontSize: 13, color: MUTE, lineHeight: 1.7 }}>Add <code style={{ color: GOLD }}>VITE_GOLDRUSH_API_KEY</code> to <code>.env</code>, then restart.</p>
        </div>
      </div>
    );
  }

  const gainers = liveRows.filter(r => r.pct > 0);
  const losers = liveRows.filter(r => r.pct < 0);
  const totalVol = rows.reduce((a, r) => a + (r.vol || 0), 0);
  const breadthPct = liveRows.length ? (gainers.length / liveRows.length) * 100 : 50;
  const breadthLabel = breadthPct >= 60 ? "BULLISH" : breadthPct <= 40 ? "BEARISH" : "NEUTRAL";
  const breadthColor = breadthPct >= 60 ? GREEN : breadthPct <= 40 ? RED : GOLD;
  const topGainers = [...gainers].sort((a, b) => b.pct - a.pct).slice(0, 5);
  const topLosers = [...losers].sort((a, b) => a.pct - b.pct).slice(0, 5);
  const heatmapRows = [...rows].sort((a, b) => {
    const am = a.isStale ? -1 : Math.abs(a.pct ?? 0), bm = b.isStale ? -1 : Math.abs(b.pct ?? 0);
    return bm - am;
  });
  const summaryRows = [...rows].sort((a, b) => (b.vol || 0) - (a.vol || 0)).slice(0, 25);
  const selectedRow = rows.find(r => r.sym === selectedSym);
  const sM = { live: { c: GREEN, t: "LIVE" }, loading: { c: GOLD, t: "LOADING" }, demo: { c: MUTE, t: "RECONNECTING" } }[status] || { c: MUTE, t: "--" };

  const SortHead = ({ k, label, align = "right" }) => (
    <span onClick={() => toggleSort(k)} style={{ cursor: "pointer", userSelect: "none", display: "inline-flex", alignItems: "center", gap: 3, justifyContent: align === "right" ? "flex-end" : "flex-start" }}>
      {label}{sortKey === k && <span style={{ fontSize: 9, color: GOLD }}>{sortDir === -1 ? "▼" : "▲"}</span>}
    </span>
  );

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(160deg, #0d0f13 0%, ${BG} 55%)`, color: TEXT, fontFamily: "system-ui, -apple-system, sans-serif", display: "flex", flexDirection: "column" }}>
      <style>{`
        * { box-sizing: border-box; } body { margin: 0; }
        .num { font-family: ui-monospace, 'SF Mono', monospace; }
        .row-hover:hover { background: rgba(201,168,104,0.06); cursor: pointer; }
        @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }
        .live-dot { animation: blink 1.8s ease-in-out infinite; }
        ::-webkit-scrollbar { width: 5px; height: 5px; } ::-webkit-scrollbar-thumb { background: ${LINE}; border-radius: 3px; }
        input::placeholder { color: ${MUTE}; }
        .tab { cursor: pointer; padding: 6px 14px; border-radius: 18px; font-size: 11.5px; font-weight: 600; border: 1px solid ${LINE}; color: ${MUTE}; transition: all .15s; }
        .tab.active { background: ${GOLD}1f; border-color: ${GOLD}; color: ${GOLD}; }
        .tab:hover { color: ${TEXT}; }
        .rtab { cursor: pointer; padding: 4px 10px; border-radius: 6px; font-size: 10.5px; font-weight: 700; border: 1px solid ${LINE}; color: ${MUTE}; }
        .rtab.active { background: ${GOLD}; border-color: ${GOLD}; color: #1a1408; }
        .panel { background: ${CARD}; border: 1px solid ${LINE}; border-radius: 12px; }
        .tile { border-radius: 8px; padding: 8px 10px; font-size: 10px; min-width: 84px; }
        .leader-row:hover { background: rgba(201,168,104,0.06); border-radius: 6px; }
        .summary-row.selected { background: rgba(201,168,104,0.10); }
      `}</style>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 32px 14px", borderBottom: `1px solid ${LINE}`, flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, border: `1.5px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, color: GOLD }}>G</div>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "0.01em" }}>Tokenized Markets</div>
            <div style={{ fontSize: 10.5, color: MUTE, marginTop: 2 }}>trade[XYZ] HIP-3 · via GoldRush HyperCore</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 9, color: MUTE, letterSpacing: "0.08em" }}>UPDATED</div>
            <div className="num" style={{ fontSize: 12, color: TEXT }}>{updated ? updated.toLocaleTimeString() : "--"}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: CARD, padding: "6px 12px", borderRadius: 20, border: `1px solid ${LINE}` }}>
            <span className={status === "live" ? "live-dot" : ""} style={{ width: 6, height: 6, borderRadius: "50%", background: sM.c, display: "inline-block" }} />
            <span style={{ fontSize: 10.5, fontWeight: 700, color: sM.c, letterSpacing: "0.06em" }}>{sM.t}</span>
          </div>
        </div>
      </div>

      {/* Top stat strip */}
      <div style={{ display: "flex", gap: 24, padding: "16px 32px 0", flexWrap: "wrap" }}>
        {[["ASSETS TRACKED", rows.length, GOLD, v => Math.round(v)], ["GAINERS", gainers.length, GREEN, v => Math.round(v)], ["LOSERS", losers.length, RED, v => Math.round(v)], ["24H VOLUME", totalVol, TEXT, fmtVol]].map(([l, v, c, fmt]) => (
          <div key={l}>
            <div style={{ fontSize: 9, color: MUTE, letterSpacing: "0.08em" }}>{l}</div>
            <div className="num" style={{ fontSize: 20, fontWeight: 700, color: c }}><CountUp value={v} formatter={fmt} /></div>
          </div>
        ))}
      </div>

      {/* Market Summary + Chart */}
      <div ref={chartRef} style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 14, padding: "18px 32px 0" }}>
        <div className="panel" style={{ padding: "12px 0", display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 9.5, color: MUTE, letterSpacing: "0.1em", padding: "0 16px 8px" }}>MARKET SUMMARY</div>
          <div style={{ overflowY: "auto", maxHeight: 360 }}>
            {summaryRows.map(r => (
              <div key={r.sym} className={`row-hover summary-row ${selectedSym === r.sym ? "selected" : ""}`} onClick={() => selectSym(r.sym)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 16px" }}>
                <Logo sym={r.sym} size={22} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700 }}>{r.sym}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="num" style={{ fontSize: 11.5, fontWeight: 700, opacity: r.isStale ? 0.5 : 1 }}>{fmtPrice(r.px)}</div>
                  <div className="num" style={{ fontSize: 9.5, color: r.isStale ? MUTE : (r.pct >= 0 ? GREEN : RED) }}>{r.isStale ? "stale" : fmtPct(r.pct)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel" style={{ padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, flexWrap: "wrap", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {selectedRow && <Logo sym={selectedRow.sym} size={30} />}
              <div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                  <span style={{ fontSize: 18, fontWeight: 800 }}>{selectedSym || "--"}</span>
                  <span className="num" style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>{selectedRow ? fmtPrice(selectedRow.px) : "--"}</span>
                  {selectedRow && !selectedRow.isStale && (
                    <span className="num" style={{ fontSize: 13, fontWeight: 700, color: selectedRow.pct >= 0 ? GREEN : RED }}>{selectedRow.pct >= 0 ? "▲" : "▼"} {fmtPct(selectedRow.pct)}</span>
                  )}
                </div>
                <div style={{ fontSize: 10, color: MUTE }}>
                  {selectedRow?.label} · <span style={{ color: GOLD }}>compare: SP500 (normalized)</span>
                  {chartError && candleData.length >= 2 && <span style={{ color: "#d97706", marginLeft: 8 }}>⚠ data delayed, retrying</span>}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {Object.keys(RANGES).map(rk => (
                <span key={rk} className={`rtab ${range === rk ? "active" : ""}`} onClick={() => setRange(rk)}>{rk}</span>
              ))}
              <input
                value={searchVal}
                onChange={e => { setSearchVal(e.target.value); setSearchErr(false); }}
                onKeyDown={onSearchKey}
                placeholder="Ticker & press Enter..."
                style={{ background: BG, border: `1px solid ${searchErr ? RED : LINE}`, borderRadius: 8, padding: "6px 10px", color: TEXT, fontSize: 11.5, width: 150, outline: "none" }}
              />
            </div>
          </div>
          <CandleChart candles={candleData} compare={compareData} loading={chartLoading} error={chartError} />
        </div>
      </div>

      {/* breadth / leaders */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 14, padding: "18px 32px 0", alignItems: "stretch" }}>
        <div className="panel" style={{ padding: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: 9.5, color: MUTE, letterSpacing: "0.1em", marginBottom: 10, alignSelf: "flex-start" }}>MARKET BREADTH</div>
          <div className="num" style={{ fontSize: 30, fontWeight: 800, color: breadthColor }}><CountUp value={breadthPct} formatter={v => v.toFixed(0) + "%"} /></div>
          <div style={{ fontSize: 11, fontWeight: 700, color: breadthColor, letterSpacing: "0.08em", marginBottom: 12 }}>{breadthLabel}</div>
          <div style={{ width: "100%", height: 6, borderRadius: 4, background: RED + "33", overflow: "hidden" }}>
            <div style={{ width: `${breadthPct}%`, height: "100%", background: GREEN }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", width: "100%", fontSize: 10, color: MUTE, marginTop: 6 }}>
            <span style={{ color: GREEN }}>▲ {gainers.length}</span>
            <span style={{ color: RED }}>{losers.length} ▼</span>
          </div>
        </div>

        <div className="panel" style={{ padding: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <div style={{ fontSize: 9.5, color: GREEN, letterSpacing: "0.1em", marginBottom: 8 }}>▲ TOP GAINERS</div>
            {topGainers.map((r, i) => (
              <div key={r.sym} className="leader-row" onClick={() => selectSym(r.sym)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 4px", cursor: "pointer" }}>
                <span style={{ fontSize: 11.5, display: "flex", alignItems: "center", gap: 6 }}><Logo sym={r.sym} size={16} />{r.sym}</span>
                <span className="num" style={{ fontSize: 11, color: GREEN, fontWeight: 700 }}>{fmtPct(r.pct)}</span>
              </div>
            ))}
          </div>
          <div>
            <div style={{ fontSize: 9.5, color: RED, letterSpacing: "0.1em", marginBottom: 8 }}>▼ TOP LOSERS</div>
            {topLosers.map((r, i) => (
              <div key={r.sym} className="leader-row" onClick={() => selectSym(r.sym)} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 4px", cursor: "pointer" }}>
                <span style={{ fontSize: 11.5, display: "flex", alignItems: "center", gap: 6 }}><Logo sym={r.sym} size={16} />{r.sym}</span>
                <span className="num" style={{ fontSize: 11, color: RED, fontWeight: 700 }}>{fmtPct(r.pct)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <div style={{ padding: "18px 32px 0" }}>
        <div className="panel" style={{ padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            <span style={{ fontSize: 9.5, color: MUTE, letterSpacing: "0.1em" }}>MARKET HEATMAP</span>
            <span style={{ fontSize: 9.5, color: MUTE }}>{rows.length} assets · color = magnitude · gray = stale</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {heatmapRows.map(r => (
              <div key={r.sym} className="tile row-hover" onClick={() => selectSym(r.sym)} style={{ background: heatColor(r.pct, r.isStale) }}>
                <div style={{ fontWeight: 700 }}>{r.sym}</div>
                <div className="num" style={{ color: r.isStale ? MUTE : (r.pct >= 0 ? GREEN : RED), fontStyle: r.isStale ? "italic" : "normal" }}>
                  {r.isStale ? "stale" : fmtPct(r.pct)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: 10, padding: "20px 32px 14px", alignItems: "center", flexWrap: "wrap" }}>
        {TABS.map(t => (
          <span key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>{t}</span>
        ))}
        <button onClick={() => exportCSV(filtered)} style={{ background: CARD, border: `1px solid ${LINE}`, borderRadius: 8, padding: "7px 12px", color: GOLD, fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>
          ⤓ Export CSV
        </button>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search symbol or name..." style={{ marginLeft: "auto", background: CARD, border: `1px solid ${LINE}`, borderRadius: 8, padding: "7px 12px", color: TEXT, fontSize: 12, minWidth: 200, outline: "none" }} />
      </div>

      {/* Table */}
      <div style={{ flex: 1, padding: "0 32px 28px", overflowX: "auto" }}>
        <div className="panel" style={{ overflow: "hidden", minWidth: 800 }}>
          <div style={{ maxHeight: 560, overflowY: "auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 110px 110px 130px 100px", padding: "10px 18px", borderBottom: `1px solid ${LINE}`, fontSize: 10, color: MUTE, letterSpacing: "0.06em", position: "sticky", top: 0, background: CARD, zIndex: 2 }}>
              <span>SYMBOL / NAME</span>
              <span style={{ textAlign: "right" }}>CATEGORY</span>
              <SortHead k="px" label="PRICE" />
              <SortHead k="pct" label="24H %" />
              <span style={{ textAlign: "right" }}>CHART</span>
              <SortHead k="vol" label="VOLUME" />
            </div>
            {filtered.map(r => (
              <div key={r.sym} className="row-hover" onClick={() => selectSym(r.sym)} style={{ display: "grid", gridTemplateColumns: "1fr 90px 110px 110px 130px 100px", alignItems: "center", padding: "8px 18px", borderBottom: `1px solid ${LINE}` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Logo sym={r.sym} size={20} />
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{r.sym}</span>
                    <span style={{ fontSize: 10.5, color: MUTE, marginLeft: 8 }}>{r.label}</span>
                  </div>
                </div>
                <div style={{ textAlign: "right", fontSize: 9.5, color: MUTE }}>{r.cat}</div>
                <div className="num" style={{ textAlign: "right", fontSize: 12.5, fontWeight: 700, opacity: r.isStale ? 0.55 : 1 }}>{fmtPrice(r.px)}</div>
                <div className="num" style={{ textAlign: "right", fontSize: 12, fontWeight: 700, color: r.isStale ? MUTE : (r.pct >= 0 ? GREEN : RED) }}>
                  {r.isStale ? <span style={{ fontStyle: "italic", fontSize: 10 }}>stale</span> : <>{r.pct >= 0 ? "▲ " : "▼ "}{fmtPct(r.pct)}</>}
                </div>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <Sparkline data={r.hist} color={r.isStale ? MUTE : (r.pct >= 0 ? GREEN : RED)} w={100} h={28} />
                </div>
                <div className="num" style={{ textAlign: "right", fontSize: 11, color: MUTE }}>{fmtVol(r.vol)}</div>
              </div>
            ))}
            {filtered.length === 0 && rows.length > 0 && (
              <div style={{ padding: 40, textAlign: "center", color: MUTE, fontSize: 12 }}>No matches for "{query}"</div>
            )}
            {rows.length === 0 && (
              <div style={{ padding: 60, textAlign: "center", color: MUTE }}>Loading live quotes...</div>
            )}
          </div>
        </div>
        <div style={{ fontSize: 9.5, color: MUTE, marginTop: 10, fontStyle: "italic" }}>
          Live perpetual markets on trade[XYZ] (HIP-3, Hyperliquid). Chart uses real historical candles. Compare line is normalized % change, shape-only -- not on the same price axis. Stale = no recent trades / unmoved oracle price. Logos via Clearbit; some tickers fall back to a letter badge.
        </div>
      </div>
    </div>
  );
}