export type IntentWave = 'p0' | 'p1' | 'p2';
export type IntentAccess = 'guest_market' | 'login_required';

export type IntentPage = {
  slug: string;
  path: string;
  wave: IntentWave;
  title: string;
  description: string;
  h1: string;
  lead: string;
  bullets: string[];
  howItWorks: string[];
  faqs: { question: string; answer: string }[];
  screenshot: string;
  screenshotAlt: string;
  appDeepLink: string;
  access: IntentAccess;
  flagNote?: string;
};

export const YMYL_DISCLAIMER =
  'ASRAX provides financial information, tracking, and record-keeping tools. It does not provide personalized investment advice or guarantee returns.';

export const P0_INTENTS: IntentPage[] = [
  {
    slug: 'paper-trading', path: '/paper-trading', wave: 'p0',
    title: 'Paper Trading App — Practice with Virtual Cash | ASRAX',
    description: 'Practice investment decisions with simulated cash, market context, and paper orders in AM Investment, the ASRAX financial intelligence workspace.',
    h1: 'Practice trades before risking real money',
    lead: 'Paper trading gives you a place to test ideas, build discipline, and review decisions with simulated cash.',
    bullets: ['Simulated orders and virtual cash', 'A focused workspace for practice', 'Review decisions without live execution'],
    howItWorks: ['Open AM Investment and sign in.', 'Choose the paper-trading workspace.', 'Place simulated orders and review the result.'],
    faqs: [
      { question: 'Is paper trading real investing?', answer: 'No. ASRAX paper trading is simulated and does not place live broker orders.' },
      { question: 'Who is paper trading for?', answer: 'It is useful for learning, testing an idea, and practicing a repeatable process before making real-world decisions.' },
    ],
    screenshot: '/assets/products/paper-trading.webp', screenshotAlt: 'AM Investment paper trading workspace', appDeepLink: '/app/market/paper', access: 'login_required',
  },
  {
    slug: 'portfolio-tracker', path: '/portfolio-tracker', wave: 'p0',
    title: 'Portfolio Tracker — Holdings, Value, and P&L | ASRAX',
    description: 'Track portfolios, holdings, allocation, value, and performance in one place with the AM Investment workspace from ASRAX. Sign in to get started.',
    h1: 'See what you own and how it is doing',
    lead: 'Organize holdings across portfolios and understand value, allocation, and performance in one place.',
    bullets: ['Multiple portfolio support', 'Holdings and allocation views', 'Value and performance context'],
    howItWorks: ['Open your portfolio workspace.', 'Review holdings and allocation.', 'Follow value and performance over time.'],
    faqs: [{ question: 'Is ASRAX a broker?', answer: 'No. ASRAX is a financial intelligence and record-keeping workspace, not a broker.' }],
    screenshot: '/assets/products/portfolio.webp', screenshotAlt: 'AM Investment portfolio tracker', appDeepLink: '/app/portfolio', access: 'login_required',
  },
  {
    slug: 'trade-journal', path: '/trade-journal', wave: 'p0',
    title: 'Trade Journal App — Record and Review Trades | ASRAX',
    description: 'Record trades, notes, decisions, and outcomes with a focused trade journal from AM Investment, so you can review what you did and why.',
    h1: 'Turn every trade into a lesson',
    lead: 'Capture the reasoning behind a trade and review your process over time instead of relying on memory.',
    bullets: ['Record trades and notes', 'Review decisions by date', 'Build a repeatable review habit'],
    howItWorks: ['Open the trade journal.', 'Record the setup, decision, and notes.', 'Return later to review patterns and outcomes.'],
    faqs: [{ question: 'Does the trade journal execute trades?', answer: 'No. The journal is for recording and reviewing activity; it does not execute trades.' }],
    screenshot: '/assets/products/trade-journal.webp', screenshotAlt: 'AM Investment trade journal', appDeepLink: '/app/trade', access: 'login_required',
  },
  {
    slug: 'stock-market', path: '/stock-market', wave: 'p0',
    title: 'Stock Market Dashboard — Indices and Movers | ASRAX',
    description: 'Explore market dashboards, indices, movers, and market context in AM Investment. Market information is browsable without an account.',
    h1: 'A calmer way to scan the market',
    lead: 'Start with the broad market, then move into the symbols and information that matter to you.',
    bullets: ['Market overview and indices', 'Movers and market context', 'Guest-browsable market surfaces'],
    howItWorks: ['Open the market dashboard.', 'Scan indices and movers.', 'Move into analysis or a watchlist when ready.'],
    faqs: [{ question: 'Can I browse market information without signing in?', answer: 'Most market dashboard and analysis surfaces are guest-browsable, while some tools require an account.' }],
    screenshot: '/assets/products/market-overview.png', screenshotAlt: 'AM Investment market overview', appDeepLink: '/app/market/dashboard', access: 'guest_market',
  },
  {
    slug: 'stock-analysis', path: '/stock-analysis', wave: 'p0',
    title: 'Stock Analysis Tools — Fundamentals and Peers | ASRAX',
    description: 'Research stocks with fundamentals, peers, financial information, and market context in AM Investment, the ASRAX financial intelligence workspace.',
    h1: 'Research a stock with more context',
    lead: 'Move beyond a single price chart with company information, fundamentals, peers, and financial context.',
    bullets: ['Fundamental information', 'Peer and company context', 'A focused equity research surface'],
    howItWorks: ['Open the stock analysis area.', 'Search for a company or symbol.', 'Review available fundamentals and context.'],
    faqs: [{ question: 'Does stock analysis provide investment advice?', answer: 'No. It presents informational research tools and does not provide personalized investment advice.' }],
    screenshot: '/assets/products/market-fundamentals.webp', screenshotAlt: 'AM Investment stock fundamentals view', appDeepLink: '/app/market/equity-insider', access: 'guest_market',
  },
  {
    slug: 'watchlist', path: '/watchlist', wave: 'p0',
    title: 'Stock Watchlist App — Follow Symbols in One Place | ASRAX',
    description: 'Create custom stock watchlists and follow the symbols that matter to you in one place with AM Investment, the ASRAX financial intelligence workspace.',
    h1: 'Keep your market ideas together',
    lead: 'Create focused lists so you can return to the companies and instruments you want to follow.',
    bullets: ['Custom symbol lists', 'Quick access to market context', 'Guest-browsable watchlist surface'],
    howItWorks: ['Open the watchlist.', 'Add symbols you want to follow.', 'Return to compare market movement and context.'],
    faqs: [{ question: 'Can I create a watchlist before signing in?', answer: 'The market experience is guest-browsable; account requirements may apply when saving personal lists.' }],
    screenshot: '/assets/products/market-watchlist.webp', screenshotAlt: 'AM Investment stock watchlist', appDeepLink: '/app/market/watch-list', access: 'guest_market',
  },
  {
    slug: 'ai-investing-assistant', path: '/ai-investing-assistant', wave: 'p0',
    title: 'AI Investing Assistant — Ask in Plain Language | ASRAX',
    description: 'Ask questions in plain language and explore financial context with the AI assistant in AM Investment. Informational only, not investment advice.',
    h1: 'Ask your financial workspace a question',
    lead: 'Use plain language to explore information, understand your workspace, and find the next useful view.',
    bullets: ['Plain-language questions', 'Contextual financial widgets', 'A conversational path through the workspace'],
    howItWorks: ['Open AI Chat after signing in.', 'Ask a question in plain language.', 'Use the answer and linked context to continue your research.'],
    faqs: [{ question: 'Does the AI assistant give financial advice?', answer: 'It is an informational assistant and is not a substitute for professional advice or your own decision-making.' }],
    screenshot: '/assets/products/dashboard-home.webp', screenshotAlt: 'AM Investment financial workspace', appDeepLink: '/app/ai-chat', access: 'login_required',
  },
  {
    slug: 'mutual-funds', path: '/mutual-funds', wave: 'p0',
    title: 'Mutual Fund Portfolio Tracker and Import | ASRAX',
    description: 'Track mutual fund holdings and import supported investment records into your AM Investment portfolio, alongside the rest of your holdings in one view.',
    h1: 'Keep mutual fund holdings with the rest of your portfolio',
    lead: 'Bring supported mutual fund records into one portfolio view so your investment picture is easier to understand.',
    bullets: ['Mutual fund holdings in portfolio context', 'Supported record import', 'Tracking and organization, not advice'],
    howItWorks: ['Open your portfolio or import workspace.', 'Add supported mutual fund records.', 'Review holdings alongside your other investments.'],
    faqs: [{ question: 'Does ASRAX recommend mutual funds?', answer: 'No. ASRAX helps organize and track supported holdings; it does not provide personalized recommendations or guarantee returns.' }],
    screenshot: '/assets/products/portfolio.webp', screenshotAlt: 'AM Investment portfolio holdings', appDeepLink: '/app/portfolio', access: 'login_required',
  },
  {
    slug: 'ipo', path: '/ipo', wave: 'p0',
    title: 'IPO Calendar and Details — Explore New Issues | ASRAX',
    description: 'Browse IPO calendar information and available issue details in the AM Investment market workspace from ASRAX, all in one place for easy reference.',
    h1: 'Explore IPO information in context',
    lead: 'Find available IPO calendar and issue information alongside the rest of your market research workflow.',
    bullets: ['IPO calendar information', 'Available issue details', 'Market research context'],
    howItWorks: ['Open the IPO area when available.', 'Browse the calendar and issue details.', 'Use the information as one input in your own research.'],
    faqs: [{ question: 'Does ASRAX help me apply for an IPO?', answer: 'ASRAX provides informational market tools; it does not act as a broker or guarantee IPO allocation.' }],
    screenshot: '/assets/products/market-overview.png', screenshotAlt: 'AM Investment market information workspace', appDeepLink: '/app/market/ipo-center', access: 'guest_market', flagNote: 'IPO availability depends on the production feature configuration and current market season.',
  },
];

export const intentByPath = new Map(P0_INTENTS.map((intent) => [intent.path, intent]));
