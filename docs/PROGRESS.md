\# TakaPulse — Vertical Slice Build Checklist

\- \[ \] \*\*Slice 0: Pre-Code Setup\*\* — Next.js 15 boilerplate, \`.cursorrules\`, \`/docs\` files, \`.env.example\`, \`src/data/MOCK\_DATA.json\`  
\- \[ \] \*\*Slice 1: Math Engine & Formatters\*\* — \`src/types/finance.ts\`, \`src/lib/calculators.ts\` (FDR, DPS, T-Bill, Shanchaypatra, Excise Duty, Loan EMI, DSE Net Break-Even), \`src/lib/formatters.ts\`  
\- \[ \] \*\*Slice 2: Public Calculators & Comparator UI\*\* — \`/calculators\` 3-tab interface (\`InvestTab\`, \`LoanTab\`, \`RatesTableTab\`) \+ URL query sync  
\- \[ \] \*\*Slice 3: Supabase Auth & User Profile\*\* — Email/Google login, \`profiles\` auto-creation trigger, e-TIN & Telegram Chat ID settings  
\- \[ \] \*\*Slice 4: DSE Scraper Worker\*\* — Python script \+ GitHub Action upserting \`stocks\_master\` every 5 mins during DSE hours  
\- \[ \] \*\*Slice 5: Watchlist & Multi-Channel Alerts\*\* — \`/dashboard\` UI \+ post-scrape alert evaluator dispatching Telegram, Resend Email, and Web Push  
\- \[ \] \*\*Slice 6: 3:00 PM Daily Digest & Launch Audit\*\* — \`/digest\` page, 3:00 PM cron summary, RLS & secret key audit

