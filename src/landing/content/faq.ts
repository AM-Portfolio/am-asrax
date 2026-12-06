/**
 * Home-page FAQ. Single source for the on-page section, the FAQPage JSON-LD and the
 * prerendered HTML. Every answer restates facts already published elsewhere on the site
 * (no returns, broker, regulatory or capability claims beyond those).
 */
export type FaqItem = { question: string; answer: string };

export const HOME_FAQS: FaqItem[] = [
  {
    question: 'What is ASRAX?',
    answer:
      'ASRAX is a financial intelligence workspace that brings portfolio tracking, market insights, trade journaling, and AI chat together in one place. ASRAX Technologies builds it as AM Investment.',
  },
  {
    question: 'What is AM Investment?',
    answer:
      'AM Investment is the ASRAX product for individual investors. You sign in at am.asrax.in to track portfolios, explore market information, review trade activity, and ask questions in plain language.',
  },
  {
    question: 'Is there a mobile app?',
    answer:
      'Yes. AM Investment is available on Google Play for Android and on the App Store for iPhone. You can also use it on the web at am.asrax.in.',
  },
  {
    question: 'Do I need an account to use it?',
    answer:
      'Market information such as dashboards and analysis is guest-browsable, while personal workspaces such as your portfolio, trade journal, and AI assistant require you to sign in.',
  },
  {
    question: 'Is there a free plan?',
    answer:
      'Yes. ASRAX offers a Free plan alongside paid plans. See the subscription page for what each plan includes.',
  },
  {
    question: 'Is ASRAX a broker, and can I place real trades with it?',
    answer:
      'No. ASRAX is a financial intelligence and record-keeping workspace, not a broker. Paper trading is simulated and does not place live broker orders, and the trade journal does not execute trades.',
  },
  {
    question: 'Does ASRAX give investment advice?',
    answer:
      'No. ASRAX provides financial information, tracking, and record-keeping tools. It does not provide personalized investment advice or guarantee returns, and the AI assistant is informational only.',
  },
  {
    question: 'How do I get in touch or join the team?',
    answer:
      'Email admin@asrax.in for questions. For careers, send your resume to the same address; open roles are listed on the careers page when available.',
  },
];
