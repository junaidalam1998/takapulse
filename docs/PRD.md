\# Product Requirements Document (PRD): TakaPulse (MVP)

\#\# 1\. Vision & Target Audience  
\*\*TakaPulse\*\* is a unified Bangladeshi retail wealth & market copilot that helps salaried professionals and retail investors decide where to deploy their Taka—comparing risk-free fixed income (Bank FDR, DPS, T-Bills, Shanchaypatra) and loan costs against Dhaka Stock Exchange (DSE) equities, backed by calm, multi-channel stock alerts.

\#\# 2\. Core MVP Features (Strictly In-Scope)  
1\. \*\*Public Wealth & Loan Calculators (Zero Login Required — \`/calculators\`):\*\*  
   \- \*\*Where to Park My Taka (Lump-Sum Comparator):\*\* Compare net take-home returns after e-TIN AIT (10% vs 15%) and Excise Duty across Best Bank FDR, Bangladesh Bank T-Bills (91d/182d/364d), Shanchaypatra (5Y tiered slabs), and DSE Blue-Chip Stocks (factoring \~0.35% brokerage commission \+ CDBL fees).  
   \- \*\*Monthly DPS Planner:\*\* Monthly compounding calculator with AIT, maturity Excise Duty, and bank preset rates.  
   \- \*\*Loan EMI & True Cost Calculator:\*\* Reducing-balance EMI \+ processing fee \+ 15% VAT breakdown \+ CSV amortization export.  
   \- \*\*Shareable URL State:\*\* Sync calculator inputs with URL query params (\`useSearchParams\`).  
2\. \*\*DSE Watchlist, Break-Even & Multi-Channel Alerts (Auth Required — \`/dashboard\`):\*\*  
   \- Track DSE tickers (\`GP\`, \`SQURPHARMA\`, \`BATBC\`, \`BRACBANK\`, \`ROBI\`, etc.) with automatic \*\*True Break-Even Price\*\* calculation (buy \+ sell commission & CDBL included).  
   \- Trigger instant alerts via \*\*Telegram Bot\*\*, \*\*Email (Resend)\*\*, and \*\*Browser Web Push (VAPID)\*\* on target price, % drop, or circuit-breaker hits (\`is\_triggered\` flag prevents duplicate spam).  
3\. \*\*Automated 3:00 PM BST Daily 1-Page Market Digest (\`/digest\` \+ Email/Telegram):\*\*  
   \- Daily summary of DSEX index move, turnover (Crore BDT), Top 5 Gainers/Losers, and circuit-breaker warnings.  
4\. \*\*Live Market & Bank Rate Directory (\`/rates\`):\*\*  
   \- Searchable DSE live prices (\`stocks\_master\`) and Bangladesh Bank T-Bill / commercial bank FDR, DPS, and Loan rates (\`macro\_rates\` \+ \`rates.json\`).

\#\# 3\. Out of Scope (Do NOT Build in MVP)  
\- Automated brokerage order execution / OMS APIs.  
\- Social feeds, user forums, or mobile native apps.  
\- Live payment gateways or paid subscription billing.

