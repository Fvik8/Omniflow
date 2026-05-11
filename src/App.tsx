import { useState, useEffect, useRef } from "react";

// ── DESIGN TOKENS ──────────────────────────────────────────────────────────────
// Background:   #050505  (Deep Void)
// Surface:      #0D0D0D  (Elevated card)
// Border:       #1A1A1A  (Subtle line)
// Accent Green: #00FF88  (Neon Mint — primary CTA, success nodes)
// Accent Blue:  #00C2FF  (Electric Cyan — data flow, links)
// Accent Amber: #FFB800  (Warning / edge-case highlight)
// Text Primary: #F0F0F0
// Text Muted:   #5A5A5A
// Typography:   "JetBrains Mono" (code), "Syne" (headers), "DM Sans" (body)
// ──────────────────────────────────────────────────────────────────────────────

const COLORS = {
  bg: "#050505",
  surface: "#0D0D0D",
  surfaceHigh: "#111111",
  border: "#1C1C1C",
  green: "#00FF88",
  blue: "#00C2FF",
  amber: "#FFB800",
  red: "#FF4444",
  textPrimary: "#F0F0F0",
  textMuted: "#5A5A5A",
  textDim: "#333333",
};

// ── GLOBAL STYLES ─────────────────────────────────────────────────────────────
const globalCSS = `
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  :root {
    --bg: #050505;
    --surface: #0D0D0D;
    --surface-high: #111111;
    --border: #1C1C1C;
    --green: #00FF88;
    --blue: #00C2FF;
    --amber: #FFB800;
    --red: #FF4444;
    --text: #F0F0F0;
    --muted: #5A5A5A;
    --font-mono: 'JetBrains Mono', monospace;
    --font-display: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
  }

  html { scroll-behavior: smooth; }
  
  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-body);
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  ::selection { background: rgba(0,255,136,0.2); color: var(--green); }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

  @keyframes pulse-dot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.7); }
  }
  @keyframes flow-line {
    0% { stroke-dashoffset: 200; opacity: 0; }
    20% { opacity: 1; }
    100% { stroke-dashoffset: 0; opacity: 1; }
  }
  @keyframes node-activate {
    0% { box-shadow: 0 0 0 0 rgba(0,255,136,0); }
    50% { box-shadow: 0 0 0 12px rgba(0,255,136,0.15); }
    100% { box-shadow: 0 0 0 24px rgba(0,255,136,0); }
  }
  @keyframes scan-line {
    0% { transform: translateY(-100%); }
    100% { transform: translateY(400px); }
  }
  @keyframes counter-up {
    0% { opacity: 0; transform: translateY(20px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  @keyframes fade-in-up {
    from { opacity: 0; transform: translateY(32px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes blink-cursor {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }
  @keyframes data-stream {
    0% { transform: translateY(0); opacity: 1; }
    100% { transform: translateY(-100%); opacity: 0; }
  }
  @keyframes glow-pulse {
    0%, 100% { filter: drop-shadow(0 0 4px rgba(0,255,136,0.4)); }
    50% { filter: drop-shadow(0 0 16px rgba(0,255,136,0.9)); }
  }
  @keyframes shimmer {
    0% { background-position: -200% center; }
    100% { background-position: 200% center; }
  }
  @keyframes rotate-slow {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .fade-in-up { animation: fade-in-up 0.7s cubic-bezier(0.16,1,0.3,1) both; }
  .fade-in-up-1 { animation-delay: 0.1s; }
  .fade-in-up-2 { animation-delay: 0.25s; }
  .fade-in-up-3 { animation-delay: 0.4s; }
  .fade-in-up-4 { animation-delay: 0.55s; }

  .grid-noise {
    background-image: 
      linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px);
    background-size: 48px 48px;
  }

  .terminal-text { font-family: var(--font-mono); }
  
  .shimmer-text {
    background: linear-gradient(90deg, #00FF88 0%, #00C2FF 40%, #00FF88 80%, #00C2FF 100%);
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: shimmer 3s linear infinite;
  }

  section { position: relative; }
`;

// ── NAV ───────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      padding: "16px 40px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: scrolled ? "rgba(5,5,5,0.92)" : "transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      borderBottom: scrolled ? `1px solid ${COLORS.border}` : "1px solid transparent",
      transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 28, height: 28, borderRadius: 6,
          background: `linear-gradient(135deg, ${COLORS.green}, ${COLORS.blue})`,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="4" cy="7" r="2.5" fill="#050505" />
            <circle cx="10" cy="7" r="2.5" fill="#050505" />
            <line x1="6.5" y1="7" x2="7.5" y2="7" stroke="#050505" strokeWidth="2" />
          </svg>
        </div>
        <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>
          OMNI<span style={{ color: COLORS.green }}>FLOW</span>
        </span>
      </div>
      <div style={{ display: "flex", gap: 32, alignItems: "center" }}>
        {[
          { label: "Case Study", href: "#case-study" },
          { label: "Stack", href: "#stack" },
          { label: "Architecture", href: "#architecture" },
          { label: "Contact", href: "#contact" }
        ].map(link => (
          <a 
            key={link.label} 
            href={link.href}
            style={{
              textDecoration: "none",
              fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
              color: COLORS.textMuted, letterSpacing: "0.08em", cursor: "pointer",
              textTransform: "uppercase",
              transition: "color 0.2s",
            }}
            onMouseEnter={e => (e.target as HTMLElement).style.color = COLORS.green}
            onMouseLeave={e => (e.target as HTMLElement).style.color = COLORS.textMuted}
          >
            {link.label}
          </a>
        ))}
        <button 
          onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
          style={{
            background: "transparent", border: `1px solid ${COLORS.green}`,
            color: COLORS.green, padding: "7px 18px", borderRadius: 4, cursor: "pointer",
            fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: "0.06em",
            transition: "all 0.2s",
          }}
          onMouseEnter={e => { (e.target as HTMLElement).style.background = COLORS.green; (e.target as HTMLElement).style.color = "#050505"; }}
          onMouseLeave={e => { (e.target as HTMLElement).style.background = "transparent"; (e.target as HTMLElement).style.color = COLORS.green; }}
        >
          DEPLOY_CALL
        </button>
      </div>
    </nav>
  );
}

// ── MODULE 1: HERO + NODE-LINK ─────────────────────────────────────────────
const NODES = [
  { id: "order",    label: "SHOPIFY\nWEBHOOK",   x: 80,  color: COLORS.blue,  icon: "⬡" },
  { id: "validate", label: "PYTHON\nVALIDATOR",   x: 260, color: COLORS.amber, icon: "◈" },
  { id: "agent",    label: "LLM\nAGENT",          x: 440, color: COLORS.green, icon: "◎" },
  { id: "route",    label: "n8n\nORCHESTRATOR",   x: 620, color: COLORS.blue,  icon: "⬡" },
  { id: "success",  label: "ORDER\nFULFILLED",    x: 800, color: COLORS.green, icon: "✦" },
];
const EDGES = [
  { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 }, { from: 3, to: 4 }
];

function NodeLinkHero() {
  const [activeNode, setActiveNode] = useState(0);
  const [completedEdges, setCompletedEdges] = useState([]);
  const [logs, setLogs] = useState([]);
  const LOG_LINES = [
    'POST /webhook/shopify  →  200 OK  [12ms]',
    'schema.validate(payload)  →  PASS',
    'agent.run("check_inventory")  →  IN_STOCK',
    'sql.query("SELECT price FROM suppliers")  →  3 rows',
    'route.assign(warehouse="EU-WEST-1")  →  OK',
    'sendgrid.send(confirm_email)  →  DELIVERED',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveNode(prev => {
        const next = (prev + 1) % NODES.length;
        if (next > 0) setCompletedEdges(e => [...new Set([...e, next - 1])]);
        if (next === 0) setCompletedEdges([]);
        return next;
      });
    }, 900);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const i = Math.min(activeNode, LOG_LINES.length - 1);
    setLogs(prev => {
      const next = [...prev, { text: LOG_LINES[i], id: Date.now() }];
      return next.slice(-6);
    });
  }, [activeNode]);

  const Y = 80;

  return (
    <section style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "120px 40px 80px",
      position: "relative", overflow: "hidden",
    }} className="grid-noise">
      {/* Radial glow */}
      <div style={{
        position: "absolute", top: "30%", left: "50%", transform: "translate(-50%,-50%)",
        width: 600, height: 400, borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(0,255,136,0.06) 0%, transparent 70%)",
        pointerEvents: "none",
      }} />

      {/* Badge */}
      <div className="fade-in-up" style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        background: "rgba(0,255,136,0.06)", border: `1px solid rgba(0,255,136,0.2)`,
        borderRadius: 100, padding: "5px 14px 5px 10px", marginBottom: 32,
      }}>
        <span style={{
          width: 7, height: 7, borderRadius: "50%", background: COLORS.green,
          animation: "pulse-dot 1.5s ease-in-out infinite",
          display: "inline-block",
        }} />
        <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: COLORS.green, letterSpacing: "0.1em" }}>
          SYSTEM ONLINE — ORDER PROCESSING ACTIVE
        </span>
      </div>

      {/* Headline */}
      <h1 className="fade-in-up fade-in-up-1" style={{
        fontFamily: "'Syne', sans-serif", fontWeight: 800,
        fontSize: "clamp(44px, 6vw, 80px)", lineHeight: 1.0,
        letterSpacing: "-0.04em", textAlign: "center", marginBottom: 24,
        maxWidth: 900,
      }}>
        Autonomous Fulfillment.<br />
        <span className="shimmer-text">Zero Human Bottlenecks.</span>
      </h1>

      <p className="fade-in-up fade-in-up-2" style={{
        fontFamily: "'DM Sans', sans-serif", fontSize: 17, color: COLORS.textMuted,
        textAlign: "center", maxWidth: 560, lineHeight: 1.7, marginBottom: 72,
      }}>
        End-to-end AI orchestration for Shopify &amp; WooCommerce — from webhook ingestion
        to warehouse routing, with sub-200ms decision latency.
      </p>

      {/* Node-Link Diagram */}
      <div className="fade-in-up fade-in-up-3" style={{
        width: "100%", maxWidth: 960, position: "relative",
        background: COLORS.surface, border: `1px solid ${COLORS.border}`,
        borderRadius: 16, padding: "48px 40px 32px", overflow: "hidden",
      }}>
        {/* Terminal header */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, height: 40,
          background: COLORS.surfaceHigh, borderBottom: `1px solid ${COLORS.border}`,
          display: "flex", alignItems: "center", padding: "0 16px", gap: 8,
        }}>
          {["#FF5F57","#FFBD2E","#28C840"].map(c => (
            <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
          ))}
          <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: COLORS.textMuted, marginLeft: 8 }}>
            omni-flow  —  pipeline.live
          </span>
          <div style={{
            marginLeft: "auto", display: "flex", alignItems: "center", gap: 6,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.green, animation: "pulse-dot 1.5s infinite" }} />
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.green }}>LIVE</span>
          </div>
        </div>

        {/* SVG connections */}
        <svg style={{ position: "absolute", top: 40, left: 0, width: "100%", height: 200, pointerEvents: "none" }}>
          <defs>
            <linearGradient id="edge-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={COLORS.blue} />
              <stop offset="100%" stopColor={COLORS.green} />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          {EDGES.map((edge, i) => {
            const fromNode = NODES[edge.from];
            const toNode = NODES[edge.to];
            const x1 = (fromNode.x / 880) * 100 + "%";
            const x2 = (toNode.x / 880) * 100 + "%";
            const isActive = completedEdges.includes(i) || activeNode === edge.to;
            return (
              <line key={i}
                x1={x1} y1="80" x2={x2} y2="80"
                stroke={isActive ? "url(#edge-grad)" : COLORS.border}
                strokeWidth={isActive ? 2 : 1}
                filter={isActive ? "url(#glow)" : "none"}
                style={{ transition: "all 0.4s ease" }}
              />
            );
          })}
        </svg>

        {/* Nodes */}
        <div style={{
          position: "relative", display: "flex", justifyContent: "space-between",
          alignItems: "center", marginTop: 16, height: 120,
        }}>
          {NODES.map((node, i) => {
            const isActive = activeNode === i;
            const isDone = completedEdges.includes(i - 1) && i > 0;
            return (
              <div key={node.id} style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
                position: "relative", zIndex: 2,
              }}>
                <div style={{
                  width: 56, height: 56, borderRadius: 12,
                  background: isActive ? `${node.color}18` : COLORS.surfaceHigh,
                  border: `1.5px solid ${isActive ? node.color : isDone ? `${node.color}60` : COLORS.border}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 22, cursor: "default",
                  animation: isActive ? "node-activate 1.2s ease-out" : "none",
                  transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)",
                  boxShadow: isActive ? `0 0 0 1px ${node.color}40, 0 0 24px ${node.color}30` : "none",
                }}>
                  <span style={{ filter: isActive ? `drop-shadow(0 0 8px ${node.color})` : "none" }}>
                    {node.icon}
                  </span>
                </div>
                <span style={{
                  fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
                  color: isActive ? node.color : COLORS.textMuted, letterSpacing: "0.08em",
                  textAlign: "center", lineHeight: 1.5, whiteSpace: "pre",
                  transition: "color 0.3s",
                }}>
                  {node.label}
                </span>
                {isActive && (
                  <div style={{
                    position: "absolute", bottom: -20,
                    fontFamily: "'JetBrains Mono',monospace", fontSize: 8,
                    color: node.color, letterSpacing: "0.06em",
                    animation: "fade-in-up 0.3s ease",
                  }}>
                    ▸ PROCESSING
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Log panel */}
        <div style={{
          marginTop: 32, background: "#080808", borderRadius: 8,
          border: `1px solid ${COLORS.border}`, padding: "16px 20px",
          height: 120, overflow: "hidden", position: "relative",
        }}>
          <div style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 40,
            background: "linear-gradient(to bottom, #080808, transparent)",
            zIndex: 2, pointerEvents: "none",
          }} />
          {logs.map((log, i) => (
            <div key={log.id} style={{
              fontFamily: "'JetBrains Mono',monospace", fontSize: 11,
              color: i === logs.length - 1 ? COLORS.green : COLORS.textMuted,
              lineHeight: 1.8, animation: "fade-in-up 0.3s ease",
              transition: "color 0.3s",
            }}>
              <span style={{ color: COLORS.textDim }}>{">"}</span> {log.text}
              {i === logs.length - 1 && (
                <span style={{ animation: "blink-cursor 1s infinite", color: COLORS.green }}> ▌</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="fade-in-up fade-in-up-4" style={{
        display: "flex", gap: 48, marginTop: 56, alignItems: "center",
      }}>
        {[
          { val: "<180ms", label: "Avg. Decision Latency" },
          { val: "99.97%", label: "Uptime SLA" },
          { val: "12K+", label: "Orders Processed / Day" },
          { val: "0", label: "Manual Touchpoints" },
        ].map(s => (
          <div key={s.label} style={{ textAlign: "center" }}>
            <div style={{
              fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 26,
              color: COLORS.green, letterSpacing: "-0.03em",
            }}>{s.val}</div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted, marginTop: 4, letterSpacing: "0.06em" }}>
              {s.label.toUpperCase()}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── MODULE 2: CASE STUDY ──────────────────────────────────────────────────────
function PipelineStep({ step, index, color }: any) {
  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: `${color}18`, border: `1px solid ${color}60`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color, flexShrink: 0,
        }}>{String(index + 1).padStart(2, "0")}</div>
        <div style={{ width: 1, flex: 1, minHeight: 40, background: `linear-gradient(to bottom, ${color}40, transparent)`, marginTop: 4 }} />
      </div>
      <div style={{ paddingBottom: 32 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10, marginBottom: 8,
        }}>
          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, fontSize: 15, color: COLORS.textPrimary }}>
            {step.title}
          </span>
          <span style={{
            fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
            color, background: `${color}12`, border: `1px solid ${color}30`,
            padding: "2px 8px", borderRadius: 100, letterSpacing: "0.06em",
          }}>{step.tag}</span>
        </div>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: COLORS.textMuted, lineHeight: 1.7, marginBottom: 10 }}>
          {step.desc}
        </p>
        <div style={{
          background: "#080808", borderRadius: 6, padding: "10px 14px",
          border: `1px solid ${COLORS.border}`, fontFamily: "'JetBrains Mono',monospace",
          fontSize: 11, color: COLORS.textMuted, lineHeight: 1.8,
        }}>
          <span style={{ color: COLORS.textDim }}>// </span>
          <span style={{ color }}>{step.code}</span>
        </div>
      </div>
    </div>
  );
}

function CaseStudy() {
  const steps = [
    {
      title: "Shopify Webhook Ingestion",
      tag: "ENDPOINT",
      color: COLORS.blue,
      desc: "An HMAC-verified POST payload fires on orders/create. The n8n HTTP node validates the X-Shopify-Hmac-SHA256 header against a shared secret, rejecting spoofed requests with 401 before deserialization.",
      code: `n8n.webhook('/shopify/orders', { auth: 'hmac-sha256', method: 'POST' })`,
    },
    {
      title: "Python Data Validator",
      tag: "SCHEMA",
      color: COLORS.amber,
      desc: "A Pydantic v2 model enforces schema integrity: SKU format, address completeness, currency code (ISO 4217), and fraud score threshold (<0.7 via Shopify Risk API). Invalid payloads are dead-lettered to a PostgreSQL audit table.",
      code: `class OrderPayload(BaseModel): sku: str; risk_score: float = Field(lt=0.7)`,
    },
    {
      title: "LLM Agent — GPT-4o / Claude Sonnet",
      tag: "AI-CORE",
      color: COLORS.green,
      desc: "The agent receives a structured prompt with full order context. Via Function Calling (tools API), it dispatches three parallel tool invocations: check_inventory(), query_supplier_pricing(), and evaluate_lead_time(). Results are synthesized into a routing decision in <180ms.",
      code: `agent.run(tools=['check_inventory','query_supplier','route_order'], parallel=True)`,
    },
    {
      title: "SQL Decision Layer",
      tag: "DATABASE",
      color: COLORS.blue,
      desc: "The agent queries a read-replica PostgreSQL instance. Parameterized queries prevent injection. A composite index on (sku, warehouse_region, stock_qty) yields sub-10ms p99 lookup. The agent compares 3+ supplier rows, scoring on (price × 0.6) + (lead_days × 0.4).",
      code: `SELECT s.price, s.lead_days FROM suppliers s WHERE s.sku=$1 ORDER BY score ASC LIMIT 3`,
    },
    {
      title: "n8n Orchestration & Routing",
      tag: "WORKFLOW",
      color: COLORS.amber,
      desc: "n8n's Switch node routes the LLM decision to the correct downstream system: ShipBob API (3PL), internal WMS webhook, or Printful for POD items. Each branch has retry logic (3× exponential backoff) and a dead-letter queue in Redis for failed deliveries.",
      code: `switch(agent.decision) { case 'SHIPBOB': await shipbob.createOrder(payload); }`,
    },
  ];

  const edgeCases = [
    {
      scenario: "OUT_OF_STOCK",
      color: COLORS.red,
      logic: "Agent detects stock_qty = 0. Triggers supplier_outreach() tool → SendGrid transactional email to 3 ranked suppliers with RFQ payload. Simultaneously fires customer_notify() → personalized alternative suggestion email with 2 substitute SKUs (cosine similarity >0.85 on product embeddings).",
    },
    {
      scenario: "FRAUD_DETECTED",
      color: COLORS.amber,
      logic: "Risk score >0.7 from Shopify API. Order quarantined to Postgres fraud_review table. Slack alert dispatched via n8n Slack node. Human review required; agent generates risk summary report with flagged fields highlighted.",
    },
    {
      scenario: "SUPPLIER_TIMEOUT",
      color: COLORS.blue,
      logic: "If supplier API returns 504 or latency >3000ms, n8n retries with exponential backoff (1s, 2s, 4s). After 3 failures, agent auto-routes to secondary supplier. Redis pub/sub notifies the ops channel.",
    },
  ];

  return (
    <section id="case-study" style={{ padding: "100px 40px", maxWidth: 1100, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 64 }}>
        <div style={{
          fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: COLORS.green,
          letterSpacing: "0.12em", marginBottom: 16, textTransform: "uppercase",
        }}>
          ◈ Case Study — Project Omni-Flow
        </div>
        <h2 style={{
          fontFamily: "'Syne',sans-serif", fontWeight: 800,
          fontSize: "clamp(32px,4vw,56px)", letterSpacing: "-0.04em",
          lineHeight: 1.05, marginBottom: 20,
        }}>
          Agentic Fulfillment Engine
        </h2>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 16, color: COLORS.textMuted, maxWidth: 600, lineHeight: 1.7 }}>
          A fully autonomous order fulfillment pipeline that processes 12,000+ daily orders 
          with zero manual intervention — built on a Shopify Webhook → n8n → Python → LLM stack.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, alignItems: "start" }}>
        {/* Pipeline */}
        <div>
          <div style={{
            fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted,
            letterSpacing: "0.1em", marginBottom: 32, textTransform: "uppercase",
          }}>Pipeline Architecture</div>
          {steps.map((step, i) => (
            <PipelineStep key={i} step={step} index={i} color={step.color} />
          ))}
        </div>

        {/* Edge cases */}
        <div style={{ position: "sticky", top: 100 }}>
          <div style={{
            fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted,
            letterSpacing: "0.1em", marginBottom: 24, textTransform: "uppercase",
          }}>Edge Case Handling Matrix</div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 32 }}>
            {edgeCases.map((ec, i) => (
              <div key={i} style={{
                background: COLORS.surface, border: `1px solid ${COLORS.border}`,
                borderLeft: `3px solid ${ec.color}`, borderRadius: 8, padding: 20,
              }}>
                <div style={{
                  fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: ec.color,
                  marginBottom: 10, letterSpacing: "0.08em",
                }}>
                  ▸ {ec.scenario}
                </div>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: COLORS.textMuted, lineHeight: 1.65 }}>
                  {ec.logic}
                </p>
              </div>
            ))}
          </div>

          {/* Function calling diagram */}
          <div style={{
            background: COLORS.surface, border: `1px solid ${COLORS.border}`,
            borderRadius: 12, padding: 24,
          }}>
            <div style={{
              fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted,
              letterSpacing: "0.1em", marginBottom: 16, textTransform: "uppercase",
            }}>LLM Function Calling Flow</div>
            {[
              { fn: "check_inventory(sku, qty)", ret: "→ { in_stock: true, qty: 42 }", color: COLORS.green },
              { fn: "query_supplier_pricing(sku)", ret: "→ [{ supplier, price, eta }]", color: COLORS.blue },
              { fn: "evaluate_lead_time(region)", ret: "→ { days: 2, carrier: 'DHL' }", color: COLORS.amber },
              { fn: "route_order(warehouse_id)", ret: "→ { tracking_id, status }", color: COLORS.green },
            ].map((fn, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11, color: fn.color }}>
                  {fn.fn}
                </div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted, marginLeft: 12 }}>
                  {fn.ret}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ── MODULE 3: BENTO GRID ──────────────────────────────────────────────────────
function EfficiencyTerminal() {
  const [lines, setLines] = useState([]);
  const MOCK_LOGS = [
    { t: "09:14:22.341", event: "ORDER_RECEIVED", id: "ORD-88721", status: "OK", ms: 12 },
    { t: "09:14:22.353", event: "SCHEMA_VALIDATE", id: "ORD-88721", status: "PASS", ms: 8 },
    { t: "09:14:22.501", event: "INVENTORY_CHECK", id: "ORD-88721", status: "IN_STOCK", ms: 148 },
    { t: "09:14:22.609", event: "SUPPLIER_QUERY", id: "ORD-88721", status: "3 ROWS", ms: 108 },
    { t: "09:14:22.731", event: "ROUTE_ASSIGNED", id: "ORD-88721", status: "EU-WEST-1", ms: 122 },
    { t: "09:14:22.799", event: "EMAIL_DISPATCHED", id: "ORD-88721", status: "DELIVERED", ms: 68 },
    { t: "09:14:22.801", event: "FULFILLMENT", id: "ORD-88721", status: "SUCCESS ✓", ms: 460 },
  ];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setIdx(prev => {
        const next = (prev + 1) % MOCK_LOGS.length;
        setLines(l => {
          const entry = MOCK_LOGS[next];
          return [...l.slice(-12), entry];
        });
        return next;
      });
    }, 700);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      background: "#060606", borderRadius: 8, padding: "14px 16px",
      height: "100%", overflow: "hidden", position: "relative",
      fontFamily: "'JetBrains Mono',monospace", fontSize: 10.5, lineHeight: 1.85,
    }}>
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 32,
        background: "linear-gradient(to bottom, #060606, transparent)", zIndex: 2, pointerEvents: "none",
      }} />
      {lines.map((line, i) => {
        const isLast = i === lines.length - 1;
        const statusColor = line.status.includes("✓") || line.status === "OK" || line.status === "PASS" || line.status === "IN_STOCK" || line.status === "DELIVERED"
          ? COLORS.green : line.status === "FAIL" ? COLORS.red : COLORS.blue;
        return (
          <div key={`${line.t}-${i}`} style={{ display: "flex", gap: 10, animation: isLast ? "fade-in-up 0.25s ease" : "none" }}>
            <span style={{ color: COLORS.textDim }}>{line.t}</span>
            <span style={{ color: COLORS.amber, minWidth: 110 }}>{line.event}</span>
            <span style={{ color: COLORS.textMuted, minWidth: 80 }}>{line.id}</span>
            <span style={{ color: statusColor }}>{line.status}</span>
            <span style={{ color: COLORS.textDim, marginLeft: "auto" }}>{line.ms}ms</span>
          </div>
        );
      })}
      <span style={{ animation: "blink-cursor 1s infinite", color: COLORS.green }}>▌</span>
    </div>
  );
}

function TechStackGrid() {
  const items = [
    { name: "Python 3.12", sub: "Validator + Agents", color: COLORS.blue },
    { name: "n8n Cloud", sub: "Orchestration", color: COLORS.amber },
    { name: "PostgreSQL", sub: "SQL Decision Layer", color: COLORS.green },
    { name: "GPT-4o", sub: "LLM Agent Core", color: COLORS.green },
    { name: "Claude Sonnet", sub: "Fallback LLM", color: COLORS.blue },
    { name: "SendGrid", sub: "Email Dispatch", color: COLORS.amber },
    { name: "Redis", sub: "Queue + Pub/Sub", color: COLORS.red },
    { name: "Pydantic v2", sub: "Schema Validation", color: COLORS.textMuted },
    { name: "Shopify API", sub: "Webhook Source", color: COLORS.green },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, height: "100%" }}>
      {items.map((item, i) => (
        <div key={i} style={{
          background: COLORS.surfaceHigh, borderRadius: 6, padding: "10px 12px",
          border: `1px solid ${COLORS.border}`, cursor: "default",
          transition: "all 0.2s",
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = item.color; e.currentTarget.style.background = `${item.color}08`; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.background = COLORS.surfaceHigh; }}
        >
          <div style={{
            fontFamily: "'Syne',sans-serif", fontWeight: 600, fontSize: 11,
            color: item.color, marginBottom: 3,
          }}>{item.name}</div>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: COLORS.textMuted }}>
            {item.sub}
          </div>
        </div>
      ))}
    </div>
  );
}

function AnimatedCounter({ target, suffix = "" }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          setCount(Math.floor(current));
          if (current >= target) clearInterval(timer);
        }, 16);
      }
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target]);

  return (
    <div ref={ref} style={{
      fontFamily: "'Syne',sans-serif", fontWeight: 800,
      fontSize: "clamp(56px,7vw,88px)", letterSpacing: "-0.05em",
      lineHeight: 1,
    }} className="shimmer-text">
      {count}{suffix}
    </div>
  );
}

function APIHandshakeDiagram() {
  const [step, setStep] = useState(0);
  const steps = [
    { label: "Client → API Gateway", color: COLORS.blue },
    { label: "TLS 1.3 Handshake", color: COLORS.green },
    { label: "JWT Validation", color: COLORS.amber },
    { label: "Rate Limit Check", color: COLORS.blue },
    { label: "✓ Authorized", color: COLORS.green },
  ];
  useEffect(() => {
    const t = setInterval(() => setStep(s => (s + 1) % steps.length), 1200);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{
        display: "flex", gap: 8, alignItems: "center", marginBottom: 4,
      }}>
        {["CLIENT", "API GW", "AUTH", "SERVICE"].map((l, i) => (
          <div key={l} style={{
            flex: 1, background: COLORS.surfaceHigh,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 6, padding: "6px 0", textAlign: "center",
            fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
            color: COLORS.textMuted, letterSpacing: "0.08em",
          }}>{l}</div>
        ))}
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        {steps.map((s, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 10, opacity: i <= step ? 1 : 0.2,
            transition: "opacity 0.4s ease",
          }}>
            <div style={{
              width: 8, height: 8, borderRadius: "50%",
              background: i <= step ? s.color : COLORS.border,
              flexShrink: 0, transition: "background 0.3s",
              boxShadow: i === step ? `0 0 8px ${s.color}` : "none",
            }} />
            <div style={{
              flex: 1, height: 1,
              background: i <= step ? `linear-gradient(to right, ${s.color}80, transparent)` : COLORS.border,
              transition: "background 0.4s",
            }} />
            <span style={{
              fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
              color: i === step ? s.color : COLORS.textMuted, letterSpacing: "0.04em",
              transition: "color 0.3s",
            }}>{s.label}</span>
          </div>
        ))}
      </div>
      <div style={{
        fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
        color: COLORS.textMuted, textAlign: "center", marginTop: 4,
      }}>
        TLS 1.3 · JWT RS256 · HMAC-SHA256 · OAuth 2.0
      </div>
    </div>
  );
}

function BentoGrid() {
  return (
    <section id="dashboard" style={{ padding: "60px 40px 100px", maxWidth: 1100, margin: "0 auto" }}>
      <div style={{
        fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.green,
        letterSpacing: "0.12em", marginBottom: 14, textTransform: "uppercase",
      }}>◎ System Dashboard</div>
      <h2 style={{
        fontFamily: "'Syne',sans-serif", fontWeight: 800,
        fontSize: "clamp(28px,4vw,48px)", letterSpacing: "-0.04em", marginBottom: 48, lineHeight: 1.1,
      }}>
        Infrastructure at a Glance
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "auto auto", gap: 16 }}>
        {/* Cell A — Terminal */}
        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 16, padding: 0, overflow: "hidden", gridRow: "span 1",
        }}>
          <div style={{
            padding: "14px 18px 10px", borderBottom: `1px solid ${COLORS.border}`,
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.green, animation: "pulse-dot 1.5s infinite" }} />
            <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.08em" }}>
              EFFICIENCY TERMINAL — fulfillment.log
            </span>
          </div>
          <div style={{ padding: "12px 16px", height: 240 }}>
            <EfficiencyTerminal />
          </div>
        </div>

        {/* Cell B — Tech Stack */}
        <div id="stack" style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 16, padding: 24,
        }}>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.1em", marginBottom: 16, textTransform: "uppercase" }}>
            Tech Stack
          </div>
          <TechStackGrid />
        </div>

        {/* Cell C — Metric */}
        <div style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 16, padding: 32, position: "relative", overflow: "hidden",
        }}>
          <div style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse at 20% 80%, rgba(0,255,136,0.05) 0%, transparent 60%)",
            pointerEvents: "none",
          }} />
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.1em", marginBottom: 20, textTransform: "uppercase" }}>
            Efficiency Gain
          </div>
          <AnimatedCounter target={95} suffix="%" />
          <div style={{
            fontFamily: "'Syne',sans-serif", fontWeight: 600, fontSize: 18,
            color: COLORS.textPrimary, marginTop: 12, lineHeight: 1.3,
          }}>
            Reduction in<br />Manual Labor
          </div>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: COLORS.textMuted, marginTop: 10, lineHeight: 1.6 }}>
            From 6 FTEs handling 2K orders/day → 1 ops engineer overseeing 12K+ with AI supervision.
          </p>
        </div>

        {/* Cell D — Architecture */}
        <div id="architecture" style={{
          background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 16, padding: 24,
        }}>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted, letterSpacing: "0.1em", marginBottom: 16, textTransform: "uppercase" }}>
            API Security Handshake
          </div>
          <div style={{ height: 200 }}>
            <APIHandshakeDiagram />
          </div>
        </div>
      </div>
    </section>
  );
}

// ── MODULE 4: CTA ─────────────────────────────────────────────────────────────
function CTA() {
  const [hovered, setHovered] = useState(false);

  return (
    <section id="contact" style={{
      padding: "80px 40px 120px", maxWidth: 1100, margin: "0 auto",
    }}>
      {/* Divider */}
      <div style={{
        width: "100%", height: 1,
        background: `linear-gradient(to right, transparent, ${COLORS.border}, transparent)`,
        marginBottom: 80,
      }} />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "start" }}>
        {/* Left — CTA copy */}
        <div>
          <div style={{
            fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.amber,
            letterSpacing: "0.12em", marginBottom: 20, textTransform: "uppercase",
          }}>
            ▸ The Zapier Problem
          </div>
          <h2 style={{
            fontFamily: "'Syne',sans-serif", fontWeight: 800,
            fontSize: "clamp(36px,4.5vw,60px)", letterSpacing: "-0.04em", lineHeight: 1.0,
            marginBottom: 32,
          }}>
            Stop Scripting.<br />
            <span style={{ color: COLORS.green }}>Start Orchestrating.</span>
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 40 }}>
            {[
              {
                icon: "✕",
                color: COLORS.red,
                title: "Zapier / Make",
                desc: "Static trigger → action chains. No conditional logic. No error recovery. No AI decision layer. Breaks on the first edge case.",
              },
              {
                icon: "✦",
                color: COLORS.green,
                title: "Agentic Orchestration",
                desc: "Dynamic LLM reasoning. Parallel function calls. SQL-backed decisions. Self-healing retry queues. Scales from 100 to 100,000 orders with zero re-architecture.",
              },
            ].map((item, i) => (
              <div key={i} style={{
                display: "flex", gap: 16, alignItems: "flex-start",
                background: COLORS.surface, border: `1px solid ${i === 1 ? `${COLORS.green}40` : COLORS.border}`,
                borderRadius: 10, padding: 20,
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                  background: `${item.color}18`, border: `1px solid ${item.color}40`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, color: item.color,
                }}>{item.icon}</div>
                <div>
                  <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, fontSize: 14, color: item.color, marginBottom: 6 }}>
                    {item.title}
                  </div>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: COLORS.textMuted, lineHeight: 1.65 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
              background: hovered ? COLORS.green : "transparent",
              border: `1.5px solid ${COLORS.green}`,
              color: hovered ? "#050505" : COLORS.green,
              padding: "14px 32px", borderRadius: 8, cursor: "pointer",
              fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14,
              letterSpacing: "0.02em",
              transition: "all 0.25s cubic-bezier(0.16,1,0.3,1)",
              display: "inline-flex", alignItems: "center", gap: 10,
            }}
          >
            Schedule Architecture Review
            <span style={{ fontSize: 18 }}>→</span>
          </button>
        </div>

        {/* Right — Letter to client */}
        <div>
          <div style={{
            background: COLORS.surface, border: `1px solid ${COLORS.border}`,
            borderRadius: 16, overflow: "hidden",
          }}>
            {/* Letter header */}
            <div style={{
              padding: "20px 28px", borderBottom: `1px solid ${COLORS.border}`,
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: COLORS.textMuted, letterSpacing: "0.1em", marginBottom: 4 }}>
                  ENCRYPTED · TLS 1.3
                </div>
                <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 600, fontSize: 14, color: COLORS.textPrimary }}>
                  To: Aslam Sarfraz
                </div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted }}>
                  Re: Fulfillment Automation Proposal
                </div>
              </div>
              <div style={{
                display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4,
              }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${COLORS.green}18`, border: `1px solid ${COLORS.green}40`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
                  🔒
                </div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 8, color: COLORS.green }}>VERIFIED</div>
              </div>
            </div>

            {/* Letter body */}
            <div style={{ padding: "28px 28px 32px" }}>
              <p style={{
                fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "#C8C8C8",
                lineHeight: 1.85, marginBottom: 20,
              }}>
                Aslam,
              </p>
              <p style={{
                fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "#C8C8C8",
                lineHeight: 1.85, marginBottom: 20,
              }}>
                Your fulfillment pipeline has a ceiling — and it's the human one. Every Zapier flow 
                you currently run is a static instruction with no ability to{" "}
                <span style={{ color: COLORS.green }}>reason, adapt, or recover</span>. When a SKU 
                goes out of stock at 2AM, your current system fails silently. Mine doesn't sleep.
              </p>
              <p style={{
                fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "#C8C8C8",
                lineHeight: 1.85, marginBottom: 20,
              }}>
                What I'm proposing is a system with{" "}
                <span style={{ color: COLORS.blue }}>verifiable data integrity</span> at every node: 
                Pydantic schema validation on ingestion, parameterized SQL with index-optimized supplier 
                queries, and an LLM agent that makes parallel function calls in under 180ms. Every 
                decision is logged, auditable, and reversible.
              </p>
              <p style={{
                fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "#C8C8C8",
                lineHeight: 1.85, marginBottom: 20,
              }}>
                On{" "}
                <span style={{ color: COLORS.amber }}>error handling</span>: the system runs exponential 
                backoff retries, dead-letter queues for failed webhooks, and autonomous supplier 
                outreach via SendGrid when stock thresholds are breached — with zero human prompting. 
                On{" "}
                <span style={{ color: COLORS.green }}>scalability</span>: the architecture handles 
                100 or 100,000 daily orders with the same latency profile, because the bottleneck 
                has been engineered out entirely.
              </p>
              <p style={{
                fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: "#C8C8C8",
                lineHeight: 1.85,
              }}>
                This isn't automation. It's an{" "}
                <span style={{ color: COLORS.green, fontWeight: 500 }}>autonomous fulfillment organism</span>.
                Let's build it.
              </p>

              {/* Signature */}
              <div style={{ marginTop: 28, paddingTop: 20, borderTop: `1px solid ${COLORS.border}` }}>
                <div style={{
                  fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 16,
                  color: COLORS.textPrimary, marginBottom: 4,
                }}>
                  Solutions Architect
                </div>
                <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.green }}>
                  Omni-Flow Systems · omniflow.dev
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── FOOTER ────────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer style={{
      borderTop: `1px solid ${COLORS.border}`, padding: "32px 40px",
      display: "flex", justifyContent: "space-between", alignItems: "center",
    }}>
      <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted }}>
        © 2025 OmniFlow Systems · All systems operational
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: COLORS.green, animation: "pulse-dot 2s infinite" }} />
        <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.green }}>
          system.status: NOMINAL
        </span>
      </div>
    </footer>
  );
}

// ── SECTION DIVIDER ───────────────────────────────────────────────────────────
function Divider({ label }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 20,
      padding: "0 40px", margin: "0 0 0 0",
    }}>
      <div style={{ flex: 1, height: 1, background: COLORS.border }} />
      <div style={{
        fontFamily: "'JetBrains Mono',monospace", fontSize: 9,
        color: COLORS.textMuted, letterSpacing: "0.15em", textTransform: "uppercase",
        whiteSpace: "nowrap",
      }}>{label}</div>
      <div style={{ flex: 1, height: 1, background: COLORS.border }} />
    </div>
  );
}

// ── BLUEPRINT PANEL ───────────────────────────────────────────────────────────
function BlueprintPanel() {
  const [open, setOpen] = useState(false);
  const specs = [
    { label: "BG (Deep Void)", value: "#050505", color: "#050505", border: true },
    { label: "Surface", value: "#0D0D0D", color: "#0D0D0D", border: true },
    { label: "Accent Green", value: "#00FF88", color: "#00FF88" },
    { label: "Electric Blue", value: "#00C2FF", color: "#00C2FF" },
    { label: "Warning Amber", value: "#FFB800", color: "#FFB800" },
    { label: "Error Red", value: "#FF4444", color: "#FF4444" },
  ];
  const anims = [
    { prop: "Hero fade-in", val: "ease: cubic-bezier(0.16,1,0.3,1) · dur: 700ms · stagger: 150ms" },
    { prop: "Node activate", val: "keyframe: box-shadow 0→24px · dur: 1200ms · ease-out" },
    { prop: "Counter", val: "rAF loop · dur: 2000ms · linear · IntersectionObserver trigger" },
    { prop: "Handshake", val: "opacity step · interval: 1200ms · transition: 400ms ease" },
    { prop: "Terminal log", val: "fade-in-up · dur: 250ms · ease · interval: 700ms" },
    { prop: "Shimmer text", val: "bg-position: 200%→0 · dur: 3s · linear · infinite" },
  ];
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 200,
    }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          background: COLORS.surface, border: `1px solid ${COLORS.green}`,
          color: COLORS.green, padding: "10px 18px", borderRadius: 8,
          fontFamily: "'JetBrains Mono',monospace", fontSize: 11, cursor: "pointer",
          boxShadow: `0 0 20px rgba(0,255,136,0.15)`,
          display: "flex", alignItems: "center", gap: 8,
        }}
      >
        <span style={{ fontSize: 14 }}>◈</span> BLUEPRINT
      </button>
      {open && (
        <div style={{
          position: "absolute", bottom: 52, right: 0, width: 360,
          background: COLORS.surface, border: `1px solid ${COLORS.border}`,
          borderRadius: 12, padding: 20, animation: "fade-in-up 0.3s ease",
          maxHeight: 500, overflowY: "auto",
        }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, marginBottom: 16 }}>
            Design Blueprint
          </div>
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: COLORS.textMuted, letterSpacing: "0.1em", marginBottom: 10, textTransform: "uppercase" }}>Color Tokens</div>
          {specs.map(s => (
            <div key={s.value} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, background: s.color, border: s.border ? `1px solid #333` : "none", flexShrink: 0 }} />
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted, flex: 1 }}>{s.label}</span>
              <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: s.color }}>{s.value}</span>
            </div>
          ))}
          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: COLORS.textMuted, letterSpacing: "0.1em", marginTop: 16, marginBottom: 10, textTransform: "uppercase" }}>Animation Specs</div>
          {anims.map(a => (
            <div key={a.prop} style={{ marginBottom: 10 }}>
              <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.green }}>{a.prop}</div>
              <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: COLORS.textMuted, lineHeight: 1.6, marginLeft: 8 }}>{a.val}</div>
            </div>
          ))}
          <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${COLORS.border}` }}>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 9, color: COLORS.textMuted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>Typography</div>
            <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 10, color: COLORS.textMuted, lineHeight: 1.8 }}>
              <div><span style={{ color: COLORS.blue }}>Display:</span> Syne 800 — Headers</div>
              <div><span style={{ color: COLORS.blue }}>Mono:</span> JetBrains Mono — Code / Tags</div>
              <div><span style={{ color: COLORS.blue }}>Body:</span> DM Sans 400/500 — Prose</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <>
      <style>{globalCSS}</style>
      <div style={{ background: COLORS.bg, minHeight: "100vh" }}>
        <Nav />
        <NodeLinkHero />
        <Divider label="Module 02 — Technical Case Study" />
        <CaseStudy />
        <Divider label="Module 03 — System Dashboard" />
        <BentoGrid />
        <Divider label="Module 04 — Engagement" />
        <CTA />
        <Footer />
        <BlueprintPanel />
      </div>
    </>
  );
}