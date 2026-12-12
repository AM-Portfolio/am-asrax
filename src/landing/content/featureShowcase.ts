/**
 * Features page content. Single source for the React page AND the prerendered static HTML
 * (scripts/prerender.mjs transpiles this file), so crawlers and visitors see the same text.
 *
 * Every line below describes something visible in the product screenshots. The screenshots show a
 * demo portfolio, so figures in them are sample data. No return, broker or advice claims.
 */
export type FeatureGroupId = 'overview' | 'portfolio' | 'trade' | 'market';

export type ShowcaseFeature = {
  id: string;
  group: FeatureGroupId;
  name: string;
  heading: string;
  description: string;
  bullets: string[];
  image: string;
  /** Phone screenshot of the same screen, when we have one. */
  imageMobile?: string;
  alt: string;
  /** Deeper capability page on this site, when one exists. */
  learnMore?: { href: string; label: string };
};

export const FEATURE_GROUPS: { id: FeatureGroupId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'trade', label: 'Trades & journal' },
  { id: 'market', label: 'Market' },
];

export const SHOWCASE_FEATURES: ShowcaseFeature[] = [
  {
    id: 'dashboard',
    group: 'overview',
    name: 'Dashboard',
    heading: 'One dashboard for your whole portfolio',
    description:
      'See total value, amount invested, total return and active portfolios at a glance, then compare your performance with the NIFTY 50 on one chart.',
    bullets: [
      'Total portfolio value, invested amount and return',
      'Performance chart with index comparison',
      'Health Score covering diversification, concentration, volatility, liquidity, allocation and risk resilience',
      'Switch between portfolios and between paper trading and advanced mode',
    ],
    image: '/assets/products/feat-dashboard.webp',
    imageMobile: '/assets/products/feat-dashboard-mob.webp',
    alt: 'AM Investment dashboard with portfolio value, performance chart and Health Score',
    learnMore: { href: '/portfolio-tracker', label: 'About the portfolio tracker' },
  },
  {
    id: 'portfolio-overview',
    group: 'portfolio',
    name: 'Portfolio overview',
    heading: 'Understand what is inside your portfolio',
    description:
      'Break holdings down by sector, industry, market cap and asset class, see where the risk sits, and test how your portfolio could react to past market events.',
    bullets: [
      'Portfolio X-Ray by sector, industry, cap, class or portfolio',
      'Risk Radar for concentration, sector, diversification and liquidity risk',
      'Top movers in your own holdings, by value or percentage',
      'Stress Test against index, sector or historical scenarios, and a What-If simulator',
    ],
    image: '/assets/products/feat-portfolio-xray.webp',
    imageMobile: '/assets/products/feat-portfolio-xray-mob.webp',
    alt: 'AM Investment portfolio overview with Portfolio X-Ray, Risk Radar, Stress Test and What-If Simulator',
    learnMore: { href: '/portfolio-tracker', label: 'About the portfolio tracker' },
  },
  {
    id: 'portfolio-heatmap',
    group: 'portfolio',
    name: 'Portfolio heatmap',
    heading: 'See winners and losers at a glance',
    description:
      'A treemap sizes every holding by value and colours it by the day’s move, grouped by sector, so a crowded corner of your portfolio is obvious immediately.',
    bullets: [
      'Filter by equity, ETFs, mutual funds or all assets',
      'Filter by sector and market cap',
      'Treemap grouped by asset type and sector',
    ],
    image: '/assets/products/feat-heatmap.webp',
    imageMobile: '/assets/products/feat-heatmap-mob.webp',
    alt: 'AM Investment portfolio heatmap treemap grouped by sector',
    learnMore: { href: '/mutual-funds', label: 'Mutual funds and ETFs in one view' },
  },
  {
    id: 'smart-baskets',
    group: 'portfolio',
    name: 'Smart baskets',
    heading: 'Explore ETF baskets by theme',
    description:
      'Browse ready-made ETF baskets by theme such as Nifty 50, Bank, IT, Pharma or Gold, and see how much of each one your portfolio already holds before you look closer.',
    bullets: [
      'Themed baskets with constituent counts',
      'Portfolio match: how many constituents you already hold',
      'Historical return view over 1, 3 or 5 years, shown as past data only',
      'Preview any basket',
    ],
    image: '/assets/products/feat-baskets.webp',
    alt: 'AM Investment Smart Baskets list of themed ETF baskets with portfolio match',
  },
  {
    id: 'trades',
    group: 'trade',
    name: 'Trades',
    heading: 'Every trade, with its full detail',
    description:
      'Keep all your trades in one list and open any of them to see position, quantity, average price, current value, realised and unrealised P&L.',
    bullets: [
      'Searchable list of all trades with open or closed status',
      'Position, quantity, average and entry price, current value',
      'Realised and unrealised P&L and ROE',
      'Similar trades in the same symbol, and a link to journal the trade',
    ],
    image: '/assets/products/feat-trades.webp',
    imageMobile: '/assets/products/feat-trades-mob.webp',
    alt: 'AM Investment trades list and trade detail with position, price and P&L',
    learnMore: { href: '/trade-journal', label: 'About the trade journal' },
  },
  {
    id: 'trade-journal',
    group: 'trade',
    name: 'Trade journal',
    heading: 'Playbooks that make you review your process',
    description:
      'Use ready-made templates for pre-market, post-market, trade recap, weekly, monthly and quarterly reviews, each with a checklist, or create your own.',
    bullets: [
      'Entries, Playbooks and Insights views',
      'Templates for breakout, pullback, reversal, opening range, swing, scalp and options trades',
      'Daily check-in and weekly review templates',
      'Create custom templates',
    ],
    image: '/assets/products/feat-journal.webp',
    imageMobile: '/assets/products/feat-journal-mob.webp',
    alt: 'AM Investment trade journal playbooks with templates and checklists',
    learnMore: { href: '/trade-journal', label: 'About the trade journal' },
  },
  {
    id: 'market-dashboard',
    group: 'market',
    name: 'Market dashboard',
    heading: 'The market, without the noise',
    description:
      'Follow major indices, compare them on an intraday chart, check the top gainers and losers, and scan a NIFTY 50 heatmap. Market information is browsable without an account.',
    bullets: [
      'Index strip with day change and timeframe selector (1D to 5Y)',
      'Compare indices on one chart',
      'Top movers by index',
      'NIFTY 50 heatmap and market open/closed status',
    ],
    image: '/assets/products/feat-market.webp',
    imageMobile: '/assets/products/feat-market-mob.webp',
    alt: 'AM Investment market dashboard with indices, chart, top movers and NIFTY 50 heatmap',
    learnMore: { href: '/stock-market', label: 'About the market dashboard' },
  },
  {
    id: 'paper-trading',
    group: 'market',
    name: 'Paper trading',
    heading: 'Practise with virtual cash',
    description:
      'Pick stocks from a live watchlist and place simulated buy and sell orders against a paper wallet. It is virtual cash only: no live broker orders are placed.',
    bullets: [
      'Watchlists built from index constituents',
      'Buy and sell actions on every row',
      'Paper wallet with available and reserved virtual cash',
      'Overview, Orders and Positions tabs',
    ],
    image: '/assets/products/feat-paper-trading.webp',
    imageMobile: '/assets/products/feat-paper-trading-mob.webp',
    alt: 'AM Investment paper trading watchlist and virtual cash wallet',
    learnMore: { href: '/paper-trading', label: 'About paper trading' },
  },
  {
    id: 'stock-analysis',
    group: 'market',
    name: 'Stock analysis & charts',
    heading: 'Research one stock in depth',
    description:
      'Open any stock to see key valuation and quality metrics, a price chart with 1D to 5Y ranges, financial performance, and who owns the company.',
    bullets: [
      'Overview, Charts, Financials, Shareholding and Peers tabs',
      'Valuation and key metrics such as P/E, P/B, ROE, ROCE and EV/EBITDA',
      'Price performance chart with 1D, 1M, 6M, 1Y and 5Y ranges',
      'Revenue, profit and balance sheet, and shareholding pattern over time',
      'Add the stock to a watchlist',
    ],
    image: '/assets/products/feat-stock-analysis.webp',
    imageMobile: '/assets/products/feat-stock-analysis-mob.webp',
    alt: 'AM Investment stock analysis page with valuation metrics, price chart, financials and shareholding',
    learnMore: { href: '/stock-analysis', label: 'About stock research' },
  },
  {
    id: 'market-heatmap',
    group: 'market',
    name: 'Index heatmap & history',
    heading: 'Which sectors lead, and when',
    description:
      'A heatmap of sector indices for the timeframe you choose, plus a historical monthly table showing the best-performing index for each month across the years.',
    bullets: [
      'Sector index heatmap with timeframe selector',
      'Historical monthly performance by year',
      'Click through from any cell for more detail',
    ],
    image: '/assets/products/feat-market-heatmap.webp',
    imageMobile: '/assets/products/feat-market-heatmap-mob.webp',
    alt: 'AM Investment sector index heatmap and historical monthly performance table',
  },
];

export const SHOWCASE_NOTE =
  'Screenshots show a demo portfolio with sample data. Past performance shown in the product is historical information, not a prediction. ASRAX provides financial information and record-keeping tools, not investment advice.';

export const FEATURES_FAQS: { question: string; answer: string }[] = [
  {
    question: 'What can I see on the AM Investment dashboard?',
    answer:
      'The dashboard shows your total portfolio value, amount invested, total return and active portfolios, a performance chart you can compare with the NIFTY 50, and a Health Score. You can switch between portfolios and between paper trading and advanced mode.',
  },
  {
    question: 'What is the Health Score?',
    answer:
      'The Health Score is a single 0 to 100 summary that sits alongside six factors: diversification, concentration, volatility, liquidity, allocation and risk resilience. It is an informational summary of your portfolio, not a recommendation.',
  },
  {
    question: 'What do Portfolio X-Ray and Risk Radar show?',
    answer:
      'Portfolio X-Ray breaks your holdings down by sector, industry, market cap, asset class or portfolio. Risk Radar scores concentration, sector, diversification and liquidity risk so you can see where your exposure sits.',
  },
  {
    question: 'What is the Stress Test?',
    answer:
      'The Stress Test estimates how your portfolio could have been affected by a market fall you choose or by past events such as the 2008 financial crisis and the 2020 COVID-19 crash. The figures are estimates for understanding risk, not predictions.',
  },
  {
    question: 'What are Smart Baskets?',
    answer:
      'Smart Baskets lists ready-made ETF baskets by theme, such as Nifty 50, Bank, IT, Pharma and Gold. For each one you can preview it and see how many of its constituents your portfolio already holds. Returns shown are historical and are not a promise of future results.',
  },
  {
    question: 'Does paper trading use real money?',
    answer:
      'No. Paper trading uses virtual cash in a paper wallet and does not place live broker orders. It is meant for practising and testing ideas.',
  },
  {
    question: 'What are playbooks in the trade journal?',
    answer:
      'Playbooks are ready-made templates with checklists, such as breakout, pullback, daily check-in and weekly review. You fill one in for a trade or a period, and can create your own templates.',
  },
  {
    question: 'What details can I see for a trade?',
    answer:
      'Opening a trade shows its position, quantity, average and entry price, current value, realised and unrealised P&L, and ROE, along with similar trades in the same symbol and a link to journal it.',
  },
  {
    question: 'What does the portfolio heatmap show?',
    answer:
      'The heatmap is a treemap of your holdings grouped by asset type and sector. Each tile is sized by its value and coloured by the day’s move, and you can filter by equity, ETFs, mutual funds, sector and market cap.',
  },
  {
    question: 'What does the historical monthly table show?',
    answer:
      'For each month of each year, the table lists the sector index that performed best, with its percentage move. It is historical information for context, not a forecast.',
  },
  {
    question: 'What can I research on a stock page?',
    answer:
      'A stock page shows key valuation and quality metrics, a price chart with ranges from one day to five years, revenue, profit and balance sheet figures, the shareholding pattern over time, and peers. You can add the stock to a watchlist.',
  },
  {
    question: 'Which markets and indices does it cover?',
    answer:
      'The market views show Indian indices and stocks, including NIFTY 50, NIFTY Bank and SENSEX, with intraday and longer timeframes up to five years, top gainers and losers, and heatmaps.',
  },
  {
    question: 'Do I need an account to use these features?',
    answer:
      'Market information such as indices, movers and heatmaps can be browsed without an account. Personal workspaces such as your portfolio, trades, journal and paper trading require you to sign in at am.asrax.in or in the mobile app.',
  },
  {
    question: 'Is any of this investment advice?',
    answer:
      'No. ASRAX provides financial information, tracking and record-keeping tools. It does not provide personalised investment advice or guarantee returns. The screenshots on this page use a demo portfolio with sample data.',
  },
];

/** Short names for the FAQ group headings, keyed by capability-page slug. */
export const FAQ_SUBPAGE_NAMES: Record<string, string> = {
  'paper-trading': 'Paper trading',
  'portfolio-tracker': 'Portfolio tracker',
  'trade-journal': 'Trade journal',
  'stock-market': 'Market dashboard',
  'stock-analysis': 'Stock research',
  watchlist: 'Watchlists',
  'ai-investing-assistant': 'AI assistant',
  'mutual-funds': 'Mutual funds',
  ipo: 'IPO calendar',
};

/** Which questions appear next to each section's screenshot. Anything unlisted goes to the closing FAQ. */
export const SECTION_FAQ_PICKS: Record<string, string[]> = {
  dashboard: ['What can I see on the AM Investment dashboard?', 'What is the Health Score?'],
  'portfolio-overview': ['What do Portfolio X-Ray and Risk Radar show?', 'What is the Stress Test?', 'Is ASRAX a broker?'],
  'portfolio-heatmap': ['What does the portfolio heatmap show?', 'Does ASRAX recommend mutual funds?'],
  'smart-baskets': ['What are Smart Baskets?'],
  trades: ['What details can I see for a trade?'],
  'trade-journal': ['What are playbooks in the trade journal?', 'Does the trade journal execute trades?'],
  'market-dashboard': ['Which markets and indices does it cover?', 'Can I browse market information without signing in?'],
  'paper-trading': ['Does paper trading use real money?', 'Is paper trading real investing?', 'Who is paper trading for?'],
  'stock-analysis': ['What can I research on a stock page?', 'Does stock analysis provide investment advice?'],
  'market-heatmap': ['What does the historical monthly table show?'],
};

type Faq = { question: string; answer: string };

/** pool = FEATURES_FAQS plus every capability page's own FAQs (passed in so this file stays import-free). */
export function sectionFaqs(id: string, pool: Faq[]): Faq[] {
  return (SECTION_FAQ_PICKS[id] ?? []).map((q) => pool.find((f) => f.question === q)).filter((f): f is Faq => !!f);
}

export function leftoverFaqs(pool: Faq[]): Faq[] {
  const used = new Set(Object.values(SECTION_FAQ_PICKS).flat());
  return pool.filter((f, i) => !used.has(f.question) && pool.findIndex((g) => g.question === f.question) === i);
}

/**
 * Short root-level URLs (asrax.in/portfolio-heatmap). Three features already have a full capability
 * page at the root, so they point there instead of creating a duplicate.
 */
const FEATURE_PATHS: Record<string, string> = {
  dashboard: '/portfolio-dashboard',
  'portfolio-overview': '/portfolio-overview',
  'portfolio-heatmap': '/portfolio-heatmap',
  'smart-baskets': '/smart-baskets',
  trades: '/trade-tracker',
  'market-dashboard': '/market-dashboard',
  'market-heatmap': '/market-heatmap',
  'trade-journal': '/trade-journal',
  'paper-trading': '/paper-trading',
  'stock-analysis': '/stock-analysis',
};
const EXISTING_PAGE_IDS = new Set(['trade-journal', 'paper-trading', 'stock-analysis']);

export const featurePath = (id: string) => FEATURE_PATHS[id];
/** Features that get their own new page (the others link to the existing capability page). */
export const hasOwnPage = (id: string) => !EXISTING_PAGE_IDS.has(id);

/** First sentence of the description, used on index cards. */
export const featureSummary = (f: ShowcaseFeature) => f.description.split('. ')[0].replace(/\.$/, '') + '.';

/** Meta description: the description, cut on a word boundary if it would run past ~158 characters. */
export function featureMetaDescription(f: ShowcaseFeature) {
  const d = f.description;
  if (d.length <= 158) return d;
  const cut = d.slice(0, 157);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…';
}

export const featureTitle = (f: ShowcaseFeature) => `${f.name} in AM Investment — ASRAX Features`;
