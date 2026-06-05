import React, { useState, useEffect, useRef } from 'react';
import {
  FileText, Database, CreditCard, ShoppingBag, Sheet, Receipt,
  Users, Truck, AlertCircle, CheckCircle2, XCircle, Award,
  TrendingDown, Search, ArrowRight, RefreshCw, Trophy, Lightbulb,
  ChevronRight, Eye, Lock, Sparkles, Send
} from 'lucide-react';

// ===== DESIGN TOKENS =====
const C = {
  forestDark:  '#1A2E1A',
  forest:      '#2C5F2D',
  moss:        '#97BC62',
  mossLight:   '#EAF2D7',
  cream:       '#F7F3E8',
  paper:       '#FAF7EE',
  parchment:   '#F3EDD9',
  ink:         '#1F1F1F',
  inkSoft:     '#3A3A3A',
  inkMuted:    '#6B6B6B',
  coral:       '#C84B31',
  coralDark:   '#9F2D14',
  coralSoft:   '#F4E1DC',
  gold:        '#B8842B',
  goldSoft:    '#F4E8C8',
};

const FONT_DISPLAY = "'Fraunces', Georgia, serif";
const FONT_BODY = "'Sora', system-ui, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

// ===== GAME DATA =====
const SYSTEMS = [
  { id: 'qb',      name: 'QuickBooks',      sub: 'General Ledger',     icon: Database },
  { id: 'stripe',  name: 'Stripe',          sub: 'Subscriptions',      icon: CreditCard },
  { id: 'shopify', name: 'Shopify',         sub: 'Gift Box Orders',    icon: ShoppingBag },
  { id: 'beast',   name: '"The Beast"',     sub: 'Ops Spreadsheet',    icon: Sheet },
  { id: 'vendor',  name: 'Vendor Invoices', sub: 'Bill.com',           icon: Receipt },
  { id: 'payroll', name: 'Payroll',         sub: 'Gusto',              icon: Users },
  { id: 'ship',    name: 'Shipping',        sub: 'ShipStation',        icon: Truck },
];

const VIGNETTES = [
  {
    id: 'A',
    title: 'The Avocado Mystery',
    eyebrow: 'CASE A · MARGIN ANOMALY',
    brief: 'Sacramento kitchen reports that gross margin on the "California Bowl" has dropped 11 percentage points this quarter. Find out why — by investigating each system.',
    clues: {
      qb:      { text: 'April P&L: California Bowl gross margin 38% (vs Q1 49%). AP entries for avocado purchases reconcile to invoices.',   relevant: true,  insight: 'You see the symptom — but not the cause.' },
      stripe:  { text: 'California Bowl subscription revenue normal: $1.2M in Q2. No churn spike.',                                          relevant: false },
      shopify: { text: 'California Bowl is not in the gift box catalog.',                                                                    relevant: false },
      beast:   { text: 'Recipe Cost Card — California Bowl. Last updated: Nov 2024. Avocado: 1.2 lb @ $2.40/lb = $2.88.',                   relevant: true,  insight: 'The recipe card was never updated. The cost basis here is from 16 months ago.' },
      vendor:  { text: 'Hass & Sons Avocados — Feb 2026: price changed to $3.20/lb (price-increase notice attached, never reviewed). Mar–Apr: $3.20/lb.', relevant: true, insight: 'A 33% price hike since February. Nobody reviewed the notice.' },
      payroll: { text: 'New hire: Marcus T., started Feb 14, 2026, Sacramento kitchen. No portioning training certification on file.',     relevant: true,  insight: 'A new worker started right when margins began drifting. Untrained on portioning.' },
      ship:    { text: 'California Bowl deliveries normal. No damage spike.',                                                                relevant: false, insight: 'Nothing here — but should there be? Refrigeration data lives... where?' },
    },
    causes: [
      { id: 'price',     label: 'Avocado supplier raised prices in February',         correct: true },
      { id: 'recipe',    label: 'Recipe cost cards never got updated',                correct: true },
      { id: 'portion',   label: 'New kitchen worker over-portioning',                 correct: true },
      { id: 'fridge',    label: 'Refrigeration unit running warm (not in any system!)', correct: true,  bonus: true },
      { id: 'churn',     label: 'Subscriber churn spike',                              correct: false },
      { id: 'campaign',  label: 'Marketing campaign confusion',                        correct: false },
    ],
    quality: {
      prompt: 'Which information quality dimension most clearly failed here?',
      options: [
        { id: 'complete',  label: 'Completeness — no single source has the full picture',         correct: true },
        { id: 'verify',    label: 'Verifiability — the numbers can\'t be reproduced',             correct: false },
        { id: 'timely',    label: 'Timeliness — the data was too old to use',                    correct: false },
        { id: 'compare',   label: 'Comparability — kitchens measure things differently',          correct: false },
      ],
      explainer: 'The data existed — it was just scattered across four different systems with no integration. A transaction-based AIS records what was paid, not why margins are moving. Process-based systems catch the price hike, the stale recipe, and the untrained worker the moment they happen.'
    }
  },
  {
    id: 'B',
    title: 'The Returning Customer Who Wasn\'t',
    eyebrow: 'CASE B · CAMPAIGN FAILURE',
    brief: 'Marketing\'s $42K win-back campaign just blew up. 31% of emails went to customers who had ALREADY resubscribed. Some unsubscribed in irritation. Trace the failure.',
    clues: {
      qb:      { text: 'Marketing expense — April: $42,000 ("WinBack-April"). No subscriber-level data linked.',                              relevant: true,  insight: 'You see what was spent. Not who it reached.' },
      stripe:  { text: 'Subscription status RIGHT NOW: 11,432 active. Sarah Chen — resubscribed Apr 8. Mike Ortiz — resubscribed Apr 5. (Updated continuously.)', relevant: true, insight: 'Stripe HAS the right data — fresh and continuous. Why didn\'t marketing use it?' },
      shopify: { text: 'Unrelated to the campaign.',                                                                                          relevant: false },
      beast:   { text: 'No marketing campaign data tracked here.',                                                                            relevant: false },
      vendor:  { text: 'Email Service Provider invoice: $42K. Campaign sent April 12. Target list compiled April 1 from "Stripe weekly export."', relevant: true, insight: 'The list was 11 days old by the time the campaign sent. And no one flagged that.' },
      payroll: { text: 'Marketing team: 4 people. No record of cross-team data agreements.',                                                  relevant: true,  insight: 'There\'s no formal data agreement between marketing and accounting.' },
      ship:    { text: 'Not relevant.',                                                                                                       relevant: false },
    },
    causes: [
      { id: 'stale',    label: 'The Stripe export was 3 weeks old when used',          correct: true },
      { id: 'nosla',    label: 'No data SLA between accounting and marketing',         correct: true },
      { id: 'nointeg',  label: 'No automated integration between Stripe and marketing tools', correct: true },
      { id: 'bad_stripe', label: 'Stripe had inaccurate data',                          correct: false },
      { id: 'badtarget', label: 'Marketing targeted the wrong segment entirely',        correct: false },
      { id: 'tech',      label: 'Email tool was broken',                                correct: false },
    ],
    quality: {
      prompt: 'This is a decision-context failure. Which characteristic was sacrificed?',
      options: [
        { id: 'timely',   label: 'Timeliness — the data was too old for the use case',                  correct: true },
        { id: 'accurate', label: 'Accuracy — the data was wrong when generated',                        correct: false },
        { id: 'complete', label: 'Completeness — the data was missing fields',                          correct: false },
        { id: 'verify',   label: 'Verifiability — no one could audit the campaign',                     correct: false },
      ],
      explainer: 'Stripe had perfect data. The failure was using stale data for a use case that needed real-time accuracy. This is the chapter\'s decision-context principle: a 3-week-old subscriber list is technically "accurate" but operationally wrong. Marketing assumed the data was fresh; Lucas\'s team didn\'t know it was being used for outbound campaigns.'
    }
  },
  {
    id: 'C',
    title: 'The "Carbon Neutral" Claim',
    eyebrow: 'CASE C · ESG VERIFICATION',
    brief: 'A local journalist filed a public records request asking how FreshFork verifies its carbon-neutral shipping claim. You have 48 hours to document it. Find the evidence.',
    clues: {
      qb:      { text: 'Q1–Q2 carbon offset purchases: $48,300 paid to ClimatePartner Inc. Posted as "Sustainability — Offsets."',          relevant: true,  insight: 'Offsets were purchased. But how were quantities decided?' },
      stripe:  { text: 'Not relevant.',                                                                                                       relevant: false },
      shopify: { text: 'Marketing copy: "Carbon-neutral shipping since 2023." Featured on homepage, checkout flow, and 47 product pages.',   relevant: true,  insight: 'The claim has been public for 3 years. Across 47 pages.' },
      beast:   { text: 'Tab: "ESG Methodology." Last edited by P. Sharma (Intern), Jun 2024. Cell A1: "See methodology — Google Doc [LINK BROKEN]."', relevant: true, insight: 'The methodology lives outside the system. The link is dead.' },
      vendor:  { text: 'ClimatePartner Inc invoices: Q1 ✓ ($24,150). Q2: $24,150 — 2 receipts MISSING from file.',                          relevant: true,  insight: 'Two of the four offset purchase receipts are missing. There\'s no audit trail.' },
      payroll: { text: 'P. Sharma — Sustainability Intern. Departed Aug 2024. No knowledge transfer documented.',                            relevant: true,  insight: 'The only person who knew the methodology is gone. No handoff.' },
      ship:    { text: 'Total packages shipped YTD: 547,832. Estimated emissions: NOT CALCULATED.',                                          relevant: true,  insight: 'They never actually calculated emissions. They just bought offsets.' },
    },
    causes: [
      { id: 'methodology', label: 'Methodology lives outside the AIS (broken Google Doc link)',     correct: true },
      { id: 'departed',    label: 'Methodology owner has left without knowledge transfer',          correct: true },
      { id: 'missing',     label: '2 offset purchase receipts are missing from records',            correct: true },
      { id: 'uncalculated', label: 'Actual emissions were never calculated systematically',         correct: true },
      { id: 'fake',        label: 'The carbon claim is intentionally false',                        correct: false },
      { id: 'vendor',      label: 'Wrong offset vendor was selected',                               correct: false },
    ],
    quality: {
      prompt: 'For an externally-published claim like this, which characteristic matters most?',
      options: [
        { id: 'verify',    label: 'Verifiability — an outside party can audit the trail',           correct: true },
        { id: 'timely',    label: 'Timeliness — the data is current',                                correct: false },
        { id: 'understand', label: 'Understandability — the methodology is clear to readers',        correct: false },
        { id: 'compare',   label: 'Comparability — methodology matches industry benchmarks',         correct: false },
      ],
      explainer: 'Verifiability fails completely here. The methodology can\'t be reproduced, the audit trail has gaps, and the only person who knew the calculation is gone. ESG claims are increasingly regulated and externally challenged — they need the same controls as financial reporting. Devon\'s question — "isn\'t this supposed to be in the accounting system?" — is the right question.'
    }
  }
];

const ADAORA_QUESTIONS = [
  {
    id: 'q1',
    text: 'What\'s the contribution margin per kit on the Pacific Northwest "Harvest" menu vs. the Southern California "Coastal" menu — after factoring in regional sourcing and last-mile delivery losses?',
    canAnswer: 'partial',
    reportingOrAnalytics: 'analytics',
    explainer: 'Components live in five systems. Can be partially assembled but not reliably. Analytical because it requires diagnostic comparison.'
  },
  {
    id: 'q2',
    text: 'What percentage of churned subscribers cited "menu variety" in their exit survey — and does it correlate with the number of repeat ingredients in their delivery history?',
    canAnswer: 'no',
    reportingOrAnalytics: 'analytics',
    explainer: 'Exit surveys aren\'t in the AIS. Delivery history isn\'t linked to customer records. Pure analytics — correlational, diagnostic, predictive.'
  },
  {
    id: 'q3',
    text: 'You claim under 2% food waste. How is that calculated, who verifies it, and where does that figure live in your system?',
    canAnswer: 'no',
    reportingOrAnalytics: 'reporting',
    explainer: 'Methodology lives outside the AIS entirely. This is descriptive reporting that requires controlled infrastructure FreshFork doesn\'t have.'
  },
  {
    id: 'q4',
    text: 'If you launch FreshFork for Kids, what\'s the projected payback period assuming 60% subscriber overlap with your existing base?',
    canAnswer: 'no',
    reportingOrAnalytics: 'analytics',
    explainer: 'Predictive analytics requiring overlap modeling, margin forecasting, and capex projections. Current systems can\'t support this.'
  }
];

const OPTIONS = [
  {
    id: 1,
    name: 'Stay the course',
    desc: 'Keep stitching systems. Hire 2 more accounting staff.',
    cost: '~$190K/year',
    timeline: 'Immediate',
    consequences: {
      vigA: { resolved: false, note: 'Avocado Mystery happens again next quarter.' },
      vigB: { resolved: false, note: 'Returning Customer happens with every campaign.' },
      vigC: { resolved: false, note: 'Carbon Neutral defense remains improvised.' },
      adaora: 0,
    },
    color: C.inkMuted,
  },
  {
    id: 2,
    name: 'Upgrade the GL',
    desc: 'Replace QuickBooks with Sage Intacct. Adds dimensions but stays transaction-based.',
    cost: '~$280K',
    timeline: '4 months',
    consequences: {
      vigA: { resolved: false, note: 'Still happens — operational data still siloed.' },
      vigB: { resolved: false, note: 'Still happens — Stripe still separate.' },
      vigC: { resolved: false, note: 'No ESG methodology repository in a GL upgrade.' },
      adaora: 1,
    },
    color: C.moss,
  },
  {
    id: 3,
    name: 'Process-based ERP',
    desc: 'Integrate procurement, kitchen ops, subscriptions, fulfillment, and finance. Captures financial AND operational data.',
    cost: '~$1.8M',
    timeline: '14 months',
    consequences: {
      vigA: { resolved: true,  note: 'Price hike caught in 24 hours. Recipe variances visible daily.' },
      vigB: { resolved: true,  note: 'Marketing pulls from live subscription data. No stale exports.' },
      vigC: { resolved: true,  note: 'Methodology versioned in the system. Audit trail intact.' },
      adaora: 4,
    },
    color: C.forest,
  }
];

const LEARNING_CONCEPTS = {
  silos: { lo: 'LO 1.2', title: 'Transaction-based ≠ process-based', body: 'QuickBooks records what was paid. It doesn\'t record why, what for, or how. Process-based systems capture operational context alongside financial data.' },
  quality: { lo: 'LO 1.3', title: 'Information quality is multidimensional', body: 'Useful information must be both relevant (predictive, confirmatory, material) and faithfully represented (complete, neutral, error-free). Missing any dimension = useless information.' },
  context: { lo: 'LO 1.3', title: 'Decision context shapes what "good data" means', body: 'A win-back campaign needs real-time accuracy. An audited financial statement needs verified historicals. Same data, different fitness for purpose.' },
  analytics: { lo: 'LO 1.4', title: 'Reporting vs. analytics', body: 'Reporting tells you what happened. Analytics tells you why, what next, or what to do. Modern AIS must support both.' },
  esg: { lo: 'LO 1.1', title: 'AIS scope is expanding', body: 'Carbon, waste, DEI, supply chain — any externally-reported claim now needs the same controls as financial reporting. The boundary between accounting data and business data has dissolved.' },
};

// ===== UTILITY COMPONENTS =====
const PaperCard = ({ children, style = {}, className = '', tilt = 0 }) => (
  <div
    className={'relative ' + className}
    style={{
      background: C.paper,
      boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.08)',
      transform: `rotate(${tilt}deg)`,
      ...style
    }}
  >
    {children}
  </div>
);

const Stamp = ({ children, color = C.coral, rotate = -8 }) => (
  <div
    className="inline-block px-3 py-1 border-2 font-bold tracking-widest"
    style={{
      color: color,
      borderColor: color,
      transform: `rotate(${rotate}deg)`,
      fontSize: 10,
      fontFamily: FONT_BODY,
      letterSpacing: '0.2em',
      background: 'rgba(255,255,255,0.6)'
    }}
  >
    {children}
  </div>
);

const Eyebrow = ({ children, color = C.coral }) => (
  <div style={{ fontFamily: FONT_BODY, fontSize: 11, letterSpacing: '0.25em', color, fontWeight: 700 }}>
    {children}
  </div>
);

const Btn = ({ children, onClick, variant = 'primary', disabled = false, size = 'md', icon: Icon }) => {
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3.5 text-base' };
  const styles = {
    primary:   { background: C.forest,    color: C.cream,    border: `2px solid ${C.forestDark}` },
    secondary: { background: 'transparent', color: C.forest, border: `2px solid ${C.forest}` },
    danger:    { background: C.coral,     color: C.cream,    border: `2px solid ${C.coralDark}` },
    ghost:     { background: 'transparent', color: C.inkSoft, border: `1px solid ${C.inkMuted}` },
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${sizes[size]} font-bold tracking-wide transition-all hover:opacity-90 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 justify-center`}
      style={{ fontFamily: FONT_BODY, letterSpacing: '0.05em', ...styles[variant] }}
    >
      {Icon && <Icon size={size === 'sm' ? 14 : 16} />}
      {children}
    </button>
  );
};

// ===== MAIN APP =====
export default function App() {
  const [screen, setScreen] = useState('welcome');
  const [playerName, setPlayerName] = useState('');
  const [score, setScore] = useState(0);
  const [activeVignette, setActiveVignette] = useState(null);
  const [clicked, setClicked] = useState({}); // { 'A_qb': true }
  const [selectedCauses, setSelectedCauses] = useState({}); // { 'A': ['price', 'recipe'] }
  const [selectedQuality, setSelectedQuality] = useState({}); // { 'A': 'complete' }
  const [vignetteSubmitted, setVignetteSubmitted] = useState({}); // { 'A': true }
  const [adaoraAnswers, setAdaoraAnswers] = useState({});
  const [adaoraSubmitted, setAdaoraSubmitted] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [justification, setJustification] = useState('');
  const [conceptsLearned, setConceptsLearned] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [startTime] = useState(Date.now());
  const [aiUsed, setAiUsed] = useState({});
  const [aiReflection, setAiReflection] = useState('');
  const [scoreFlash, setScoreFlash] = useState(null);
  const [showAiPanel, setShowAiPanel] = useState(false);

  // Inject Google Fonts on mount
  useEffect(() => {
    const id = 'freshfork-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,400;9..144,600;9..144,800&family=Sora:wght@400;500;600;700&family=JetBrains+Mono:wght@400;700&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // Load leaderboard
  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get('freshfork_leaderboard', true);
        if (result && result.value) {
          setLeaderboard(JSON.parse(result.value));
        }
      } catch (err) {
        setLeaderboard([]);
      }
    })();
  }, []);

  const flashScore = (delta) => {
    setScore(s => s + delta);
    setScoreFlash(delta);
    setTimeout(() => setScoreFlash(null), 1200);
  };

  const addConcept = (conceptKey) => {
    setConceptsLearned(prev => prev.includes(conceptKey) ? prev : [...prev, conceptKey]);
  };

  const submitToLeaderboard = async (finalScore) => {
    try {
      const result = await window.storage.get('freshfork_leaderboard', true);
      const current = (result && result.value) ? JSON.parse(result.value) : [];
      const updated = [...current, {
        name: playerName || 'Anonymous',
        score: finalScore,
        time: Math.round((Date.now() - startTime) / 1000),
        ts: Date.now()
      }].sort((a, b) => b.score - a.score).slice(0, 50);
      await window.storage.set('freshfork_leaderboard', JSON.stringify(updated), true);
      setLeaderboard(updated);
    } catch (err) {
      console.error('Leaderboard error', err);
    }
  };

  // === SCREEN: WELCOME ===
  if (screen === 'welcome') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: C.forestDark, fontFamily: FONT_BODY }}>
        <div className="max-w-3xl w-full">
          <div className="mb-8 flex items-center gap-3">
            <div style={{ height: 1, background: C.moss, flex: 1 }} />
            <Eyebrow color={C.moss}>ACCOUNTING INFORMATION SYSTEMS · CHAPTER 1</Eyebrow>
            <div style={{ height: 1, background: C.moss, flex: 1 }} />
          </div>

          <PaperCard className="p-12 relative">
            <div className="absolute top-6 right-6">
              <Stamp color={C.coral} rotate={4}>CONFIDENTIAL</Stamp>
            </div>

            <Eyebrow color={C.coral}>INTERNAL CASE FILE · 06-2026 · CTRL-LT-441</Eyebrow>

            <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 64, lineHeight: 0.95, color: C.forestDark, fontWeight: 800, margin: '12px 0 4px', letterSpacing: '-0.02em' }}>
              The Controller's<br/>Dilemma
            </h1>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontStyle: 'italic', color: C.coral, marginBottom: 28 }}>
              A FreshFork Meals Co. investigation
            </div>

            <div style={{ borderTop: `1px dashed ${C.inkMuted}`, paddingTop: 20, marginBottom: 24 }}>
              <p style={{ fontSize: 15, color: C.inkSoft, lineHeight: 1.6, marginBottom: 16 }}>
                You are <span style={{ fontWeight: 700, color: C.ink }}>Lucas Tanaka</span>, Controller at FreshFork Meals Co. — a fast-growing meal-kit company facing a Series B raise. Your CEO has given you one week to make a system recommendation.
              </p>
              <p style={{ fontSize: 15, color: C.inkSoft, lineHeight: 1.6, marginBottom: 16 }}>
                Three things have just gone wrong. Investigate each crisis by clicking through FreshFork's seven disconnected systems. Then face Adaora's four boardroom questions. Then make the call.
              </p>
              <p style={{ fontSize: 15, color: C.inkSoft, lineHeight: 1.6 }}>
                <span style={{ fontWeight: 700, color: C.coral }}>~20 minutes.</span> Score points for finding root causes, identifying quality failures, and defending your recommendation. The class leaderboard is live.
              </p>
            </div>

            <div className="mb-6">
              <label style={{ fontFamily: FONT_BODY, fontSize: 11, letterSpacing: '0.2em', color: C.inkMuted, fontWeight: 700 }}>
                AGENT NAME (FOR LEADERBOARD)
              </label>
              <input
                type="text"
                value={playerName}
                onChange={e => setPlayerName(e.target.value)}
                placeholder="Your name..."
                maxLength={28}
                className="w-full mt-2 px-4 py-3 outline-none"
                style={{
                  background: C.parchment,
                  border: `2px solid ${C.inkMuted}`,
                  fontFamily: FONT_BODY,
                  fontSize: 16,
                  color: C.ink,
                  borderRadius: 0,
                }}
                onKeyDown={e => { if (e.key === 'Enter' && playerName.trim()) setScreen('hub'); }}
              />
            </div>

            <Btn
              onClick={() => playerName.trim() && setScreen('hub')}
              disabled={!playerName.trim()}
              size="lg"
              variant="danger"
              icon={ArrowRight}
            >
              OPEN THE CASE FILE
            </Btn>

            <div className="mt-8 pt-6" style={{ borderTop: `1px dashed ${C.inkMuted}` }}>
              <Eyebrow color={C.inkMuted}>SCORING GUIDE</Eyebrow>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-2" style={{ fontSize: 12, color: C.inkSoft }}>
                <div>• Find a relevant clue: <b>+5</b></div>
                <div>• Correct root cause: <b>+10 each</b></div>
                <div>• Quality dimension: <b>+15</b></div>
                <div>• Adaora classification: <b>+10 each</b></div>
                <div>• Recommendation defense: <b>+25</b></div>
                <div>• Speed bonus possible</div>
              </div>
            </div>
          </PaperCard>

          {leaderboard.length > 0 && (
            <div className="mt-6 flex items-center justify-center gap-3" style={{ color: C.moss, fontSize: 12 }}>
              <Trophy size={14} />
              <span>{leaderboard.length} {leaderboard.length === 1 ? 'agent' : 'agents'} have completed the case. Top score: <b style={{ color: C.cream }}>{leaderboard[0].score}</b></span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // === HEADER BAR (used on all main screens) ===
  const Header = () => (
    <div
      className="sticky top-0 z-40 flex items-center justify-between px-6 py-3"
      style={{ background: C.forestDark, borderBottom: `1px solid ${C.forest}` }}
    >
      <div className="flex items-center gap-4">
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 800, color: C.cream, letterSpacing: '-0.01em' }}>
          FreshFork <span style={{ color: C.moss, fontStyle: 'italic', fontWeight: 400 }}>· Case File</span>
        </div>
        <div className="hidden md:flex items-center gap-2" style={{ fontSize: 11, color: C.moss, fontFamily: FONT_MONO }}>
          <span>AGENT:</span><b style={{ color: C.cream }}>{playerName.toUpperCase()}</b>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {conceptsLearned.length > 0 && (
          <div className="flex items-center gap-1.5" style={{ color: C.moss, fontSize: 12 }}>
            <Lightbulb size={14} />
            <span>{conceptsLearned.length} concepts</span>
          </div>
        )}
        <div
          className="px-3 py-1.5 relative"
          style={{
            background: scoreFlash ? C.gold : C.coral,
            color: C.cream,
            fontFamily: FONT_MONO,
            fontWeight: 700,
            fontSize: 14,
            transition: 'background 0.3s',
            minWidth: 100,
            textAlign: 'center'
          }}
        >
          {score} pts
          {scoreFlash && (
            <div
              className="absolute right-0 -top-7 pointer-events-none"
              style={{
                color: C.gold,
                fontSize: 18,
                fontWeight: 700,
                fontFamily: FONT_DISPLAY,
                animation: 'flashUp 1.2s ease-out forwards'
              }}
            >
              +{scoreFlash}
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes flashUp {
          0% { opacity: 0; transform: translateY(0); }
          15% { opacity: 1; }
          100% { opacity: 0; transform: translateY(-20px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );

  // === SCREEN: HUB ===
  if (screen === 'hub') {
    const allVigsDone = ['A', 'B', 'C'].every(id => vignetteSubmitted[id]);
    return (
      <div className="min-h-screen" style={{ background: C.forestDark, fontFamily: FONT_BODY }}>
        <Header />
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="mb-8">
            <Eyebrow color={C.moss}>MISSION BRIEF · DAY 1 OF 7</Eyebrow>
            <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 48, color: C.cream, fontWeight: 800, marginTop: 8, lineHeight: 1, letterSpacing: '-0.02em' }}>
              Three crises. Four questions. One decision.
            </h1>
            <p style={{ color: C.moss, fontSize: 15, marginTop: 12, maxWidth: 700 }}>
              Investigate each case file in any order. Then face Adaora's questions. Then make your recommendation.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-8">
            {VIGNETTES.map((v, i) => {
              const done = vignetteSubmitted[v.id];
              return (
                <PaperCard key={v.id} className="cursor-pointer hover:scale-[1.02] transition-transform" tilt={i === 0 ? -0.8 : i === 1 ? 0.5 : -0.4}>
                  <button
                    onClick={() => { setActiveVignette(v.id); setScreen('vignette'); }}
                    className="w-full text-left p-6 block"
                    style={{ minHeight: 280 }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <Stamp color={done ? C.forest : C.coral} rotate={done ? 6 : -6}>
                        {done ? 'CLOSED' : 'OPEN'}
                      </Stamp>
                      <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.inkMuted }}>
                        CASE {v.id}
                      </div>
                    </div>
                    <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 28, color: C.forestDark, fontWeight: 800, lineHeight: 1.05, marginBottom: 12 }}>
                      {v.title}
                    </h2>
                    <p style={{ fontSize: 13, color: C.inkSoft, lineHeight: 1.5, marginBottom: 16 }}>
                      {v.brief}
                    </p>
                    <div className="flex items-center gap-2" style={{ color: done ? C.forest : C.coral, fontSize: 12, fontWeight: 600 }}>
                      {done ? <CheckCircle2 size={16} /> : <Search size={16} />}
                      <span>{done ? 'Investigation closed' : 'Begin investigation'}</span>
                      <ChevronRight size={14} />
                    </div>
                  </button>
                </PaperCard>
              );
            })}
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <PaperCard className={`p-6 md:col-span-2 ${allVigsDone ? '' : 'opacity-60 pointer-events-none'}`}>
              <button
                onClick={() => allVigsDone && setScreen('adaora')}
                className="w-full text-left block"
                disabled={!allVigsDone}
              >
                <div className="flex items-center justify-between mb-3">
                  <Stamp color={adaoraSubmitted ? C.forest : C.gold} rotate={-3}>
                    {adaoraSubmitted ? 'COMPLETE' : 'PENDING'}
                  </Stamp>
                  {!allVigsDone && (
                    <div className="flex items-center gap-1.5" style={{ color: C.inkMuted, fontSize: 11 }}>
                      <Lock size={12} /> Close all 3 cases first
                    </div>
                  )}
                </div>
                <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 28, color: C.forestDark, fontWeight: 800, lineHeight: 1.05, marginBottom: 12 }}>
                  Adaora's Boardroom Questions
                </h2>
                <p style={{ fontSize: 13, color: C.inkSoft, lineHeight: 1.5 }}>
                  Four questions from your lead Series B investor. Can your current systems answer them? Classify each.
                </p>
              </button>
            </PaperCard>

            <PaperCard className={`p-6 ${(allVigsDone && adaoraSubmitted) ? '' : 'opacity-60 pointer-events-none'}`}>
              <button
                onClick={() => (allVigsDone && adaoraSubmitted) && setScreen('recommend')}
                className="w-full text-left block"
                disabled={!(allVigsDone && adaoraSubmitted)}
              >
                <Stamp color={recommendation ? C.forest : C.coral} rotate={3}>
                  {recommendation ? 'SUBMITTED' : 'AWAITING'}
                </Stamp>
                <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: C.forestDark, fontWeight: 800, marginTop: 10, lineHeight: 1.1 }}>
                  The Recommendation
                </h2>
                <p style={{ fontSize: 12, color: C.inkSoft, lineHeight: 1.5, marginTop: 8 }}>
                  Make the call. Defend it.
                </p>
              </button>
            </PaperCard>
          </div>
        </div>
      </div>
    );
  }

  // === SCREEN: VIGNETTE INVESTIGATION ===
  if (screen === 'vignette') {
    const v = VIGNETTES.find(x => x.id === activeVignette);
    const clueKey = (sysId) => `${v.id}_${sysId}`;
    const allClicked = SYSTEMS.every(s => clicked[clueKey(s.id)]);
    const relevantClicked = SYSTEMS.filter(s => v.clues[s.id].relevant).every(s => clicked[clueKey(s.id)]);
    const submitted = vignetteSubmitted[v.id];

    const handleClick = (sysId) => {
      const key = clueKey(sysId);
      if (clicked[key]) return;
      setClicked(prev => ({ ...prev, [key]: true }));
      if (v.clues[sysId].relevant) {
        flashScore(5);
      }
    };

    const handleSubmitVignette = () => {
      const selected = selectedCauses[v.id] || [];
      const correctIds = v.causes.filter(c => c.correct).map(c => c.id);
      const correctCount = selected.filter(id => correctIds.includes(id)).length;
      const incorrectCount = selected.filter(id => !correctIds.includes(id)).length;
      const causePoints = Math.max(0, correctCount * 10 - incorrectCount * 5);

      const qualityCorrect = v.quality.options.find(o => o.id === selectedQuality[v.id])?.correct;
      const qualityPoints = qualityCorrect ? 15 : 0;

      flashScore(causePoints + qualityPoints);
      setVignetteSubmitted(prev => ({ ...prev, [v.id]: true }));
      addConcept('silos');
      addConcept('quality');
      if (v.id === 'B') addConcept('context');
      if (v.id === 'C') addConcept('esg');
    };

    return (
      <div className="min-h-screen" style={{ background: C.cream, fontFamily: FONT_BODY }}>
        <Header />
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="mb-6 flex items-center justify-between">
            <button onClick={() => setScreen('hub')} style={{ color: C.inkMuted, fontSize: 12, fontWeight: 600 }} className="flex items-center gap-1 hover:opacity-70">
              ← Back to case files
            </button>
            <Eyebrow>{v.eyebrow}</Eyebrow>
          </div>

          <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 52, color: C.forestDark, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.02em', marginBottom: 16 }}>
            {v.title}
          </h1>
          <p style={{ fontSize: 16, color: C.inkSoft, lineHeight: 1.5, maxWidth: 800, marginBottom: 28 }}>
            {v.brief}
          </p>

          {/* Progress indicator */}
          <div className="mb-6 flex items-center gap-3" style={{ fontSize: 12, color: C.inkMuted }}>
            <span>SYSTEMS INVESTIGATED:</span>
            <div className="flex gap-1">
              {SYSTEMS.map(s => (
                <div key={s.id}
                  style={{
                    width: 24, height: 4,
                    background: clicked[clueKey(s.id)] ? (v.clues[s.id].relevant ? C.gold : C.inkMuted) : '#D8D2BD'
                  }}
                />
              ))}
            </div>
            <span style={{ marginLeft: 8 }}>{Object.keys(clicked).filter(k => k.startsWith(v.id + '_')).length}/7</span>
          </div>

          {/* Systems grid */}
          <div className="grid md:grid-cols-4 gap-3 mb-8">
            {SYSTEMS.map(s => {
              const key = clueKey(s.id);
              const isClicked = clicked[key];
              const clue = v.clues[s.id];
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => handleClick(s.id)}
                  className="text-left p-4 transition-all hover:translate-y-[-2px]"
                  style={{
                    background: isClicked ? (clue.relevant ? C.parchment : '#E8E4D2') : C.paper,
                    border: `2px solid ${isClicked ? (clue.relevant ? C.gold : C.inkMuted) : C.inkMuted + '40'}`,
                    minHeight: 130,
                    cursor: isClicked ? 'default' : 'pointer',
                    animation: isClicked ? 'scaleIn 0.3s ease-out' : 'none'
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <Icon size={20} color={isClicked && clue.relevant ? C.gold : C.inkSoft} />
                    {isClicked && clue.relevant && (
                      <Sparkles size={14} color={C.gold} />
                    )}
                  </div>
                  <div style={{ fontFamily: FONT_DISPLAY, fontSize: 16, fontWeight: 700, color: C.ink, lineHeight: 1 }}>
                    {s.name}
                  </div>
                  <div style={{ fontSize: 10, color: C.inkMuted, marginTop: 2, letterSpacing: '0.05em' }}>
                    {s.sub.toUpperCase()}
                  </div>
                  {isClicked && (
                    <div style={{ fontSize: 11, color: C.inkSoft, marginTop: 8, lineHeight: 1.4, fontStyle: clue.relevant ? 'normal' : 'italic' }}>
                      {clue.text}
                    </div>
                  )}
                  {!isClicked && (
                    <div className="flex items-center gap-1 mt-3" style={{ color: C.coral, fontSize: 11, fontWeight: 600 }}>
                      <Eye size={11} /> Investigate
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Insights revealed */}
          {Object.keys(clicked).filter(k => k.startsWith(v.id + '_')).length > 0 && (
            <div className="mb-8">
              <Eyebrow color={C.gold}>EVIDENCE GATHERED</Eyebrow>
              <div className="mt-3 space-y-2">
                {SYSTEMS.filter(s => clicked[clueKey(s.id)] && v.clues[s.id].insight).map(s => (
                  <div key={s.id} className="flex gap-3 p-3" style={{ background: C.parchment, borderLeft: `3px solid ${v.clues[s.id].relevant ? C.gold : C.inkMuted}` }}>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.inkMuted, minWidth: 80, paddingTop: 2 }}>
                      {s.name.replace(/"/g, '').toUpperCase()}
                    </div>
                    <div style={{ fontSize: 13, color: C.inkSoft, lineHeight: 1.4 }}>
                      {v.clues[s.id].insight}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Root cause selection - unlocked when at least 4 systems clicked */}
          {Object.keys(clicked).filter(k => k.startsWith(v.id + '_')).length >= 4 && !submitted && (
            <PaperCard className="p-6 mb-6" style={{ animation: 'fadeIn 0.5s ease-out' }}>
              <Eyebrow color={C.coral}>STEP 1 · IDENTIFY ROOT CAUSES</Eyebrow>
              <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.forestDark, marginTop: 8, marginBottom: 16 }}>
                What caused this? Select all that apply.
              </h3>
              <div className="grid md:grid-cols-2 gap-2">
                {v.causes.map(c => {
                  const selected = (selectedCauses[v.id] || []).includes(c.id);
                  return (
                    <button
                      key={c.id}
                      onClick={() => {
                        setSelectedCauses(prev => {
                          const curr = prev[v.id] || [];
                          return { ...prev, [v.id]: selected ? curr.filter(x => x !== c.id) : [...curr, c.id] };
                        });
                      }}
                      className="text-left p-3 flex items-start gap-3 transition-all"
                      style={{
                        background: selected ? C.mossLight : 'white',
                        border: `2px solid ${selected ? C.forest : C.inkMuted + '40'}`,
                        fontSize: 13,
                        color: C.inkSoft,
                      }}
                    >
                      <div style={{
                        width: 18, height: 18, flexShrink: 0,
                        background: selected ? C.forest : 'white',
                        border: `2px solid ${selected ? C.forest : C.inkMuted}`,
                        marginTop: 1,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        {selected && <CheckCircle2 size={12} color="white" />}
                      </div>
                      <span>{c.label}</span>
                    </button>
                  );
                })}
              </div>

              {(selectedCauses[v.id] || []).length > 0 && (
                <div className="mt-5">
                  <Eyebrow color={C.coral}>STEP 2 · QUALITY DIAGNOSIS</Eyebrow>
                  <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 18, fontWeight: 700, color: C.forestDark, marginTop: 8, marginBottom: 12 }}>
                    {v.quality.prompt}
                  </h3>
                  <div className="space-y-2">
                    {v.quality.options.map(o => {
                      const selected = selectedQuality[v.id] === o.id;
                      return (
                        <button
                          key={o.id}
                          onClick={() => setSelectedQuality(prev => ({ ...prev, [v.id]: o.id }))}
                          className="w-full text-left p-3 flex items-start gap-3 transition-all"
                          style={{
                            background: selected ? C.mossLight : 'white',
                            border: `2px solid ${selected ? C.forest : C.inkMuted + '40'}`,
                            fontSize: 13,
                            color: C.inkSoft,
                          }}
                        >
                          <div style={{
                            width: 18, height: 18, flexShrink: 0, borderRadius: '50%',
                            background: selected ? C.forest : 'white',
                            border: `2px solid ${selected ? C.forest : C.inkMuted}`,
                            marginTop: 1,
                          }} />
                          <span>{o.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {(selectedCauses[v.id] || []).length > 0 && selectedQuality[v.id] && (
                <div className="mt-6 flex justify-end">
                  <Btn onClick={handleSubmitVignette} variant="danger" icon={Send}>
                    Submit findings
                  </Btn>
                </div>
              )}
            </PaperCard>
          )}

          {/* Feedback after submit */}
          {submitted && (
            <div className="space-y-4" style={{ animation: 'fadeIn 0.5s ease-out' }}>
              <PaperCard className="p-6" style={{ borderTop: `4px solid ${C.gold}` }}>
                <Eyebrow color={C.gold}>DEBRIEF</Eyebrow>
                <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.forestDark, marginTop: 8, marginBottom: 8 }}>
                  Your findings:
                </h3>
                <div className="grid md:grid-cols-2 gap-2 mb-4">
                  {v.causes.map(c => {
                    const picked = (selectedCauses[v.id] || []).includes(c.id);
                    const isCorrect = c.correct;
                    return (
                      <div key={c.id} className="flex items-start gap-2 p-2" style={{ fontSize: 12, opacity: picked || isCorrect ? 1 : 0.4 }}>
                        {isCorrect && picked && <CheckCircle2 size={16} color={C.forest} style={{ flexShrink: 0, marginTop: 1 }} />}
                        {!isCorrect && picked && <XCircle size={16} color={C.coral} style={{ flexShrink: 0, marginTop: 1 }} />}
                        {isCorrect && !picked && <AlertCircle size={16} color={C.gold} style={{ flexShrink: 0, marginTop: 1 }} />}
                        {!isCorrect && !picked && <div style={{ width: 16, height: 16, flexShrink: 0 }} />}
                        <span style={{ color: C.inkSoft }}>
                          {c.label}
                          {isCorrect && !picked && <span style={{ color: C.gold, fontWeight: 700 }}> ← missed</span>}
                          {c.bonus && picked && <span style={{ color: C.gold, fontWeight: 700 }}> ★ bonus</span>}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div style={{ background: C.mossLight, padding: 16, borderLeft: `4px solid ${C.forest}` }}>
                  <Eyebrow color={C.forest}>{LEARNING_CONCEPTS.silos.lo} · LESSON LEARNED</Eyebrow>
                  <p style={{ fontSize: 14, color: C.inkSoft, lineHeight: 1.5, marginTop: 8 }}>
                    {v.quality.explainer}
                  </p>
                </div>
              </PaperCard>

              <div className="flex justify-end gap-3">
                <Btn onClick={() => setScreen('hub')} variant="primary" icon={ArrowRight}>
                  Back to case files
                </Btn>
              </div>
            </div>
          )}

          {/* AI Assist (modal-ish) */}
          {!submitted && (
            <div className="fixed bottom-6 right-6 z-30">
              {!showAiPanel ? (
                <button
                  onClick={() => { setShowAiPanel(true); setAiUsed(prev => ({ ...prev, [v.id]: true })); }}
                  className="flex items-center gap-2 px-4 py-2.5 shadow-lg"
                  style={{ background: C.gold, color: 'white', fontFamily: FONT_BODY, fontWeight: 600, fontSize: 13 }}
                >
                  <Sparkles size={14} /> Ask AI for help
                </button>
              ) : (
                <div className="p-4 shadow-2xl" style={{ background: 'white', border: `2px solid ${C.gold}`, width: 320 }}>
                  <div className="flex items-center justify-between mb-2">
                    <Eyebrow color={C.gold}>AI ASSISTANT</Eyebrow>
                    <button onClick={() => setShowAiPanel(false)} style={{ color: C.inkMuted, fontSize: 11 }}>close</button>
                  </div>
                  <p style={{ fontSize: 12, color: C.inkSoft, lineHeight: 1.5, marginBottom: 10 }}>
                    "The margin drop likely stems from a combination of supplier pricing and operational issues. Review your vendor invoices and check for any kitchen staffing changes."
                  </p>
                  <p style={{ fontSize: 11, color: C.coral, fontWeight: 600, fontStyle: 'italic' }}>
                    Notice what's missing? AI gives generic advice. The case-specific causes still require YOUR investigation.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // === SCREEN: ADAORA'S QUESTIONS ===
  if (screen === 'adaora') {
    const allAnswered = ADAORA_QUESTIONS.every(q => adaoraAnswers[q.id]?.canAnswer && adaoraAnswers[q.id]?.type);

    const submitAdaora = () => {
      let points = 0;
      ADAORA_QUESTIONS.forEach(q => {
        const ans = adaoraAnswers[q.id];
        if (ans?.canAnswer === q.canAnswer) points += 5;
        if (ans?.type === q.reportingOrAnalytics) points += 5;
      });
      flashScore(points);
      setAdaoraSubmitted(true);
      addConcept('analytics');
    };

    return (
      <div className="min-h-screen" style={{ background: C.cream, fontFamily: FONT_BODY }}>
        <Header />
        <div className="max-w-5xl mx-auto px-6 py-8">
          <button onClick={() => setScreen('hub')} style={{ color: C.inkMuted, fontSize: 12, fontWeight: 600 }} className="flex items-center gap-1 hover:opacity-70 mb-4">
            ← Back to case files
          </button>

          <Eyebrow>BOARDROOM · SERIES B DUE DILIGENCE</Eyebrow>
          <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 52, color: C.forestDark, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.02em', marginTop: 8, marginBottom: 12 }}>
            Adaora wants answers.
          </h1>
          <p style={{ fontSize: 16, color: C.inkSoft, lineHeight: 1.5, maxWidth: 800, marginBottom: 32 }}>
            For each question: Can your CURRENT systems answer it? And is it a reporting question or an analytics question?
          </p>

          <div className="space-y-4">
            {ADAORA_QUESTIONS.map((q, i) => {
              const ans = adaoraAnswers[q.id] || {};
              const showFeedback = adaoraSubmitted;
              const canAnswerCorrect = showFeedback && ans.canAnswer === q.canAnswer;
              const typeCorrect = showFeedback && ans.type === q.reportingOrAnalytics;
              return (
                <PaperCard key={q.id} className="p-5">
                  <div className="flex gap-4">
                    <div style={{
                      fontFamily: FONT_DISPLAY, fontSize: 36, fontWeight: 800, color: C.coral,
                      lineHeight: 1, minWidth: 40,
                    }}>
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p style={{ fontSize: 15, color: C.ink, fontStyle: 'italic', lineHeight: 1.5, marginBottom: 16, fontFamily: FONT_DISPLAY }}>
                        "{q.text}"
                      </p>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: C.inkMuted, letterSpacing: '0.15em', marginBottom: 6 }}>
                            CAN CURRENT SYSTEMS ANSWER?
                          </div>
                          <div className="flex gap-1">
                            {['yes', 'partial', 'no'].map(opt => {
                              const selected = ans.canAnswer === opt;
                              const isRight = showFeedback && opt === q.canAnswer;
                              return (
                                <button
                                  key={opt}
                                  disabled={adaoraSubmitted}
                                  onClick={() => setAdaoraAnswers(prev => ({ ...prev, [q.id]: { ...prev[q.id], canAnswer: opt } }))}
                                  className="flex-1 py-2 transition-all"
                                  style={{
                                    background: showFeedback ? (isRight ? C.mossLight : (selected ? C.coralSoft : 'white')) : (selected ? C.parchment : 'white'),
                                    border: `2px solid ${showFeedback ? (isRight ? C.forest : (selected ? C.coral : C.inkMuted + '40')) : (selected ? C.forest : C.inkMuted + '40')}`,
                                    fontSize: 12, fontWeight: 600,
                                    color: C.inkSoft,
                                    textTransform: 'uppercase', letterSpacing: '0.1em',
                                  }}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: C.inkMuted, letterSpacing: '0.15em', marginBottom: 6 }}>
                            QUESTION TYPE
                          </div>
                          <div className="flex gap-1">
                            {['reporting', 'analytics'].map(opt => {
                              const selected = ans.type === opt;
                              const isRight = showFeedback && opt === q.reportingOrAnalytics;
                              return (
                                <button
                                  key={opt}
                                  disabled={adaoraSubmitted}
                                  onClick={() => setAdaoraAnswers(prev => ({ ...prev, [q.id]: { ...prev[q.id], type: opt } }))}
                                  className="flex-1 py-2 transition-all"
                                  style={{
                                    background: showFeedback ? (isRight ? C.mossLight : (selected ? C.coralSoft : 'white')) : (selected ? C.parchment : 'white'),
                                    border: `2px solid ${showFeedback ? (isRight ? C.forest : (selected ? C.coral : C.inkMuted + '40')) : (selected ? C.forest : C.inkMuted + '40')}`,
                                    fontSize: 12, fontWeight: 600,
                                    color: C.inkSoft,
                                    textTransform: 'uppercase', letterSpacing: '0.1em',
                                  }}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {showFeedback && (
                        <div className="mt-4 p-3" style={{ background: C.parchment, fontSize: 12, color: C.inkSoft, borderLeft: `3px solid ${C.gold}`, lineHeight: 1.5 }}>
                          <b style={{ color: C.forestDark }}>Why:</b> {q.explainer}
                        </div>
                      )}
                    </div>
                  </div>
                </PaperCard>
              );
            })}
          </div>

          {!adaoraSubmitted && (
            <div className="mt-6 flex justify-end">
              <Btn onClick={submitAdaora} disabled={!allAnswered} variant="danger" icon={Send}>
                Submit responses
              </Btn>
            </div>
          )}

          {adaoraSubmitted && (
            <div className="mt-6 flex justify-end gap-3">
              <Btn onClick={() => setScreen('hub')} variant="primary" icon={ArrowRight}>
                Back to case files
              </Btn>
            </div>
          )}
        </div>
      </div>
    );
  }

  // === SCREEN: RECOMMENDATION ===
  if (screen === 'recommend') {
    const submitRec = () => {
      let points = 0;
      if (recommendation === 3) points = 25;
      else if (recommendation === 2) points = 15;
      else if (recommendation === 1) points = 5;
      if (justification.trim().length > 30) points += 10;
      flashScore(points);
      submitToLeaderboard(score + points);
      setScreen('finale');
    };

    return (
      <div className="min-h-screen" style={{ background: C.cream, fontFamily: FONT_BODY }}>
        <Header />
        <div className="max-w-6xl mx-auto px-6 py-8">
          <button onClick={() => setScreen('hub')} style={{ color: C.inkMuted, fontSize: 12, fontWeight: 600 }} className="flex items-center gap-1 hover:opacity-70 mb-4">
            ← Back to case files
          </button>

          <Eyebrow>FINAL CALL · DAY 7 OF 7</Eyebrow>
          <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 52, color: C.forestDark, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.02em', marginTop: 8, marginBottom: 12 }}>
            Make the call.
          </h1>
          <p style={{ fontSize: 16, color: C.inkSoft, lineHeight: 1.5, maxWidth: 800, marginBottom: 32 }}>
            Mariana wants your recommendation in plain English. Pick one. Defend it in a sentence.
          </p>

          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {OPTIONS.map(opt => {
              const selected = recommendation === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setRecommendation(opt.id)}
                  className="text-left p-5 transition-all hover:translate-y-[-2px]"
                  style={{
                    background: 'white',
                    border: `3px solid ${selected ? opt.color : C.inkMuted + '30'}`,
                    boxShadow: selected ? `0 8px 24px ${opt.color}33` : '0 2px 8px rgba(0,0,0,0.06)',
                  }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: opt.color, color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 16,
                    }}>{opt.id}</div>
                    {selected && <CheckCircle2 size={20} color={opt.color} />}
                  </div>
                  <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.forestDark, lineHeight: 1.1, marginBottom: 8 }}>
                    {opt.name}
                  </h3>
                  <p style={{ fontSize: 12, color: C.inkSoft, lineHeight: 1.5, marginBottom: 14 }}>
                    {opt.desc}
                  </p>
                  <div className="flex justify-between" style={{ paddingTop: 10, borderTop: `1px solid ${C.inkMuted}30`, fontSize: 11 }}>
                    <div>
                      <div style={{ color: C.inkMuted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Cost</div>
                      <div style={{ color: opt.color, fontWeight: 700, fontSize: 14, fontFamily: FONT_DISPLAY }}>{opt.cost}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ color: C.inkMuted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Timeline</div>
                      <div style={{ color: opt.color, fontWeight: 700, fontSize: 14, fontFamily: FONT_DISPLAY }}>{opt.timeline}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {recommendation && (
            <PaperCard className="p-5 mb-6" style={{ animation: 'fadeIn 0.4s ease-out' }}>
              <Eyebrow color={C.coral}>WRITE YOUR ONE-LINE DEFENSE</Eyebrow>
              <p style={{ fontSize: 12, color: C.inkMuted, marginTop: 6, marginBottom: 12 }}>
                Mariana asked for plain English. Why this option, and not the others?
              </p>
              <textarea
                value={justification}
                onChange={e => setJustification(e.target.value)}
                placeholder="I recommend Option ___ because..."
                rows={3}
                className="w-full p-3 outline-none"
                style={{
                  background: C.parchment,
                  border: `2px solid ${C.inkMuted}`,
                  fontFamily: FONT_BODY, fontSize: 14, color: C.ink,
                  resize: 'none', borderRadius: 0,
                }}
              />
              <div className="flex items-center justify-between mt-2">
                <div style={{ fontSize: 11, color: justification.length > 30 ? C.forest : C.inkMuted }}>
                  {justification.length} characters {justification.length > 30 ? '✓' : '(min 30 for full credit)'}
                </div>
              </div>
            </PaperCard>
          )}

          {recommendation && (
            <div className="flex justify-end">
              <Btn onClick={submitRec} variant="danger" size="lg" icon={Send}>
                Submit recommendation to Mariana
              </Btn>
            </div>
          )}
        </div>
      </div>
    );
  }

  // === SCREEN: FINALE ===
  if (screen === 'finale') {
    const chosen = OPTIONS.find(o => o.id === recommendation);
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    const myRank = leaderboard.findIndex(e => e.name === (playerName || 'Anonymous') && e.score === score);

    return (
      <div className="min-h-screen" style={{ background: C.forestDark, fontFamily: FONT_BODY }}>
        <Header />
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="text-center mb-10">
            <Eyebrow color={C.moss}>CASE CLOSED</Eyebrow>
            <h1 style={{ fontFamily: FONT_DISPLAY, fontSize: 72, color: C.cream, fontWeight: 800, lineHeight: 1, letterSpacing: '-0.03em', marginTop: 10 }}>
              {score} <span style={{ fontSize: 28, color: C.moss, fontWeight: 400, fontStyle: 'italic' }}>points</span>
            </h1>
            <div style={{ color: C.moss, fontSize: 14, marginTop: 12 }}>
              Solved in {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')} · {conceptsLearned.length} concepts unlocked
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Recommendation outcome */}
            <PaperCard className="p-6">
              <Eyebrow color={chosen.color}>YOUR RECOMMENDATION</Eyebrow>
              <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color: C.forestDark, marginTop: 8, marginBottom: 4 }}>
                Option {chosen.id}: {chosen.name}
              </h2>
              {justification && (
                <p style={{ fontStyle: 'italic', fontSize: 13, color: C.inkSoft, marginBottom: 16, fontFamily: FONT_DISPLAY }}>
                  "{justification}"
                </p>
              )}
              <div style={{ paddingTop: 12, borderTop: `1px solid ${C.inkMuted}30` }}>
                <Eyebrow color={C.coral}>CONSEQUENCES</Eyebrow>
                <div className="space-y-2 mt-3" style={{ fontSize: 12 }}>
                  {['vigA', 'vigB', 'vigC'].map(k => {
                    const c = chosen.consequences[k];
                    const v = VIGNETTES.find(x => 'vig' + x.id === k);
                    return (
                      <div key={k} className="flex gap-2">
                        {c.resolved ? <CheckCircle2 size={14} color={C.forest} style={{ flexShrink: 0, marginTop: 2 }} /> : <XCircle size={14} color={C.coral} style={{ flexShrink: 0, marginTop: 2 }} />}
                        <div>
                          <b style={{ color: C.ink }}>{v.title}:</b> <span style={{ color: C.inkSoft }}>{c.note}</span>
                        </div>
                      </div>
                    );
                  })}
                  <div className="flex gap-2 pt-2">
                    <div style={{ fontFamily: FONT_MONO, fontSize: 11, color: C.inkMuted, paddingTop: 2 }}>ADAORA:</div>
                    <span style={{ color: C.inkSoft }}>{chosen.consequences.adaora} of 4 questions newly answerable</span>
                  </div>
                </div>
              </div>
            </PaperCard>

            {/* Leaderboard */}
            <PaperCard className="p-6">
              <div className="flex items-center justify-between mb-3">
                <Eyebrow color={C.gold}>CLASS LEADERBOARD</Eyebrow>
                <Trophy size={18} color={C.gold} />
              </div>
              <div className="space-y-1.5">
                {leaderboard.slice(0, 10).map((e, i) => {
                  const isMe = e.name === (playerName || 'Anonymous') && e.score === score && e.ts > Date.now() - 60000;
                  return (
                    <div key={i} className="flex items-center justify-between px-3 py-2"
                      style={{
                        background: isMe ? C.mossLight : (i < 3 ? C.goldSoft : 'transparent'),
                        fontSize: 13,
                        border: isMe ? `2px solid ${C.forest}` : '2px solid transparent'
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <span style={{ fontFamily: FONT_MONO, color: C.inkMuted, fontSize: 11, minWidth: 24 }}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span style={{ fontWeight: isMe ? 700 : 500, color: C.ink }}>
                          {e.name}{isMe && ' ← you'}
                        </span>
                      </div>
                      <span style={{ fontFamily: FONT_MONO, fontWeight: 700, color: C.forestDark }}>
                        {e.score}
                      </span>
                    </div>
                  );
                })}
                {leaderboard.length === 0 && (
                  <div style={{ fontSize: 12, color: C.inkMuted, fontStyle: 'italic', textAlign: 'center', padding: 20 }}>
                    You're first! Waiting for classmates...
                  </div>
                )}
              </div>
            </PaperCard>
          </div>

          {/* Concepts learned */}
          <PaperCard className="p-6 mb-6">
            <Eyebrow color={C.forest}>YOUR CHAPTER 1 NOTEBOOK</Eyebrow>
            <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.forestDark, marginTop: 8, marginBottom: 16 }}>
              Concepts you experienced in this case
            </h3>
            <div className="grid md:grid-cols-2 gap-3">
              {conceptsLearned.map(key => {
                const c = LEARNING_CONCEPTS[key];
                return (
                  <div key={key} className="p-3" style={{ background: C.mossLight, borderLeft: `4px solid ${C.forest}` }}>
                    <div className="flex items-center gap-2 mb-1">
                      <span style={{ fontFamily: FONT_MONO, fontSize: 10, color: C.forest, fontWeight: 700, letterSpacing: '0.1em' }}>
                        {c.lo}
                      </span>
                    </div>
                    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 700, color: C.forestDark, lineHeight: 1.2 }}>
                      {c.title}
                    </div>
                    <p style={{ fontSize: 12, color: C.inkSoft, marginTop: 4, lineHeight: 1.4 }}>
                      {c.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </PaperCard>

          {/* Discussion prompts */}
          <PaperCard className="p-6 mb-6" style={{ background: C.parchment }}>
            <Eyebrow color={C.coral}>FOR CLASS DISCUSSION</Eyebrow>
            <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 700, color: C.forestDark, marginTop: 8, marginBottom: 16 }}>
              Bring this to the conversation
            </h3>
            <ul style={{ fontSize: 14, color: C.inkSoft, lineHeight: 1.7 }}>
              <li>• Which vignette did you find hardest to investigate? Why?</li>
              <li>• Which root cause was hidden in NO system at all?</li>
              <li>• Did anyone in class pick Option 1 or 2? Have them defend it.</li>
              <li>• If you used the AI assistant: what did it miss?</li>
            </ul>
          </PaperCard>

          <div className="flex justify-center gap-3">
            <Btn
              onClick={() => {
                setScreen('welcome');
                setScore(0);
                setClicked({});
                setSelectedCauses({});
                setSelectedQuality({});
                setVignetteSubmitted({});
                setAdaoraAnswers({});
                setAdaoraSubmitted(false);
                setRecommendation(null);
                setJustification('');
                setConceptsLearned([]);
              }}
              variant="secondary"
              icon={RefreshCw}
            >
              Play again
            </Btn>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
