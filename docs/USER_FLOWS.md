\# TakaPulse — User Flows & Edge States

\#\# Flow 1: Public Cash-Deployment & Loan Calculation (\`/calculators\`)  
\- \*\*Entry Point:\*\* User visits \`/\` or \`/calculators\` without logging in.  
\- \*\*Happy Path:\*\*  
  1\. User enters cash amount (default \`৳ 5,00,000\`), horizon (\`3M\` \| \`6M\` \| \`1Y\` \| \`3Y\` \| \`5Y\`), and toggles \`Has e-TIN\` (\`true\`/\`false\`).  
  2\. App ranks net take-home profit across Best Bank FDR, Bangladesh Bank T-Bills, Shanchaypatra, and DSE Blue-Chip Stocks (net of \~0.35% brokerage \+ CDBL).  
  3\. User clicks \*\*Share Scenario\*\* \-\> copies URL with query params (\`?amount=500000\&tenure=1Y\&tin=1\`).  
\- \*\*Edge & Error States:\*\*  
  \- \*Invalid Input (0 or negative):\* Clamp input to \`0\` and show inline helper \`"Enter an amount greater than ৳ 0"\`.  
  \- \*Tenure Mismatch:\* Disable Shanchaypatra for \`\< 3Y\` horizons and disable T-Bills for \`\> 1Y\` horizons with a clear badge (\`"3Y/5Y Only"\` / \`"Up to 364 Days"\`).

\#\# Flow 2: Onboarding & Notification Channel Linking (\`/dashboard\`)  
\- \*\*Entry Point:\*\* User clicks \*\*Track Stocks & Alerts\*\* \-\> signs in via Supabase Email or Google OAuth.  
\- \*\*Happy Path:\*\*  
  1\. Trigger creates \`public.profiles\` row automatically.  
  2\. User opens \*\*Channel Settings\*\*: clicks \*\*Connect Telegram\*\* (deep-links to \`t.me/TakaPulseBot?start=\<user\_id\>\`), clicks \*\*Enable Browser Push\*\*, and toggles \*\*3:00 PM Daily Digest\*\*.  
\- \*\*Empty State (0 Alerts Configured):\*\*  
  \- Display calm card: \*"No DSE stocks tracked yet. Add your first ticker (e.g., GP or BRACBANK) to calculate your fee-adjusted break-even price and receive Telegram alerts."\* \+ primary CTA button \*\*+ Add Stock Alert\*\*.

\#\# Flow 3: Watchlist & Multi-Channel Alert Creation (\`/dashboard\`)  
\- \*\*Happy Path:\*\*  
  1\. User clicks \*\*+ Add Stock Alert\*\* \-\> selects ticker from \`stocks\_master\`, optionally enters \`Buy Price\` (auto-displays Break-Even price including 0.35% buy \+ 0.35% sell commission & CDBL), chooses condition (\`ABOVE\`, \`BELOW\`, \`DROP\_PERCENT\`, \`CIRCUIT\_HIT\`), target value, and channels (\`telegram\`, \`email\`, \`push\`).  
  2\. When 5-min scraper updates \`stocks\_master\`, evaluator checks \`is\_active \= true AND is\_triggered \= false\`, dispatches alert, and flips \`is\_triggered \= true\`.  
\- \*\*Error & Market-Closed States:\*\*  
  \- \*Outside DSE Hours (Fri–Sat or before 10:00 AM / after 2:30 PM BST):\* Show subtle amber status pill: \`"DSE Closed • Showing Last Close (Sun–Thu, 10:00 AM–2:30 PM BST)"\`.  
  \- \*Scraper Delay (\>15 mins stale during market hours):\* Show warning banner: \`"Live feed delayed — prices reflect last verified sync."\`

\#\# Flow 4: Daily 1-Page Market Digest (\`/digest\`)  
\- \*\*Happy Path:\*\* User opens \`/digest\` (or clicks link from 3:00 PM Email/Telegram summary) to view DSEX close, turnover in Crore BDT, Top 5 Gainers, Top 5 Losers, and Circuit-Breaker hits.  
\- \*\*Empty State (Pre-Market / Holiday):\*\* Display latest available trading day's report with date selector.

