\# TakaPulse — Locked Tech Stack & Folder Structure

\#\# Core Stack  
\- \*\*Framework:\*\* Next.js 15 (App Router), React 19, TypeScript (\`strict: true\`)  
\- \*\*Styling & UI:\*\* Tailwind CSS, Shadcn UI, \`lucide-react\`  
\- \*\*Backend & Auth:\*\* Supabase (PostgreSQL, Email/Google Auth, Row-Level Security)  
\- \*\*Notifications:\*\* Resend (Email), Telegram Bot API, Web Push API (\`web-push\` \+ VAPID)  
\- \*\*DSE Scraper Worker:\*\* Python 3.11 \+ Playwright/BeautifulSoup scheduled via GitHub Actions (every 5 mins, Sun–Thu 10:00 AM–2:30 PM BST)  
\- \*\*Hosting:\*\* Vercel

\#\# Strict Folder Structure  
\- \`src/app/\` \-\> App Router pages (\`/\`, \`/calculators\`, \`/dashboard\`, \`/digest\`, \`/rates\`, \`/api/cron/...\`)  
\- \`src/components/calculators/\` \-\> \`InvestTab.tsx\`, \`LoanTab.tsx\`, \`RatesTableTab.tsx\`, \`StockVsFixedComparator.tsx\`  
\- \`src/components/dashboard/\` \-\> \`WatchlistTable.tsx\`, \`AlertModal.tsx\`, \`ChannelSettings.tsx\`  
\- \`src/lib/calculators.ts\` \-\> Pure deterministic math functions (Excise Duty, FDR, DPS, T-Bill, Shanchaypatra, DSE Net Return, Loan EMI)  
\- \`src/lib/formatters.ts\` \-\> BDT \`en-IN\` currency formatter and CSV exporter  
\- \`src/data/rates.json\` & \`src/data/MOCK\_DATA.json\` \-\> Static bank presets & seed DSE tickers  
\- \`src/types/\` \-\> \`finance.ts\` and \`database.ts\`  
\- \`scraper/\` \-\> Python DSE ingestion & 3:00 PM digest scripts

