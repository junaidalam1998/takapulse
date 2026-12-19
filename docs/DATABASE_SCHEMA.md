\# TakaPulse — Supabase PostgreSQL Schema

\#\# 1\. \`profiles\` (Extends \`auth.users\`)  
\- \`id\`: \`uuid\` PK (FK \-\> \`auth.users.id\`)  
\- \`email\`: \`text\`  
\- \`has\_tin\`: \`boolean\` (default \`true\`)  
\- \`telegram\_chat\_id\`: \`text\` nullable  
\- \`push\_subscription\`: \`jsonb\` nullable  
\- \`daily\_digest\_enabled\`: \`boolean\` (default \`true\`)  
\- \`created\_at\`: \`timestamptz\`

\#\# 2\. \`stocks\_master\` (Live & EOD DSE Data)  
\- \`ticker\`: \`text\` PK (e.g., \`'GP'\`, \`'SQURPHARMA'\`)  
\- \`company\_name\`: \`text\`  
\- \`sector\`: \`text\`  
\- \`ltp\`: \`numeric(10,2)\`  
\- \`ycp\`: \`numeric(10,2)\`  
\- \`change\_percent\`: \`numeric(6,2)\`  
\- \`volume\`: \`bigint\`  
\- \`circuit\_upper\`: \`numeric(10,2)\`  
\- \`circuit\_lower\`: \`numeric(10,2)\`  
\- \`dividend\_yield\`: \`numeric(5,2)\` nullable  
\- \`updated\_at\`: \`timestamptz\`

\#\# 3\. \`user\_alerts\` (Watchlist, Break-Even & Triggers)  
\- \`id\`: \`uuid\` PK  
\- \`user\_id\`: \`uuid\` FK \-\> \`profiles.id\`  
\- \`ticker\`: \`text\` FK \-\> \`stocks\_master.ticker\`  
\- \`buy\_price\`: \`numeric(10,2)\` nullable (used to compute fee-adjusted break-even P\&L)  
\- \`condition\`: \`text\` (\`'ABOVE' \| 'BELOW' \| 'DROP\_PERCENT' \| 'CIRCUIT\_HIT'\`)  
\- \`target\_value\`: \`numeric(10,2)\`  
\- \`channels\`: \`text\[\]\` (\`\['email', 'telegram', 'push'\]\`)  
\- \`is\_active\`: \`boolean\` (default \`true\`)  
\- \`is\_triggered\`: \`boolean\` (default \`false\`)  
\- \`triggered\_at\`: \`timestamptz\` nullable

\#\# 4\. \`daily\_reports\` (3:00 PM BST 1-Page Market Digest)  
\- \`report\_date\`: \`date\` PK  
\- \`dsex\_index\`: \`numeric(10,2)\`  
\- \`dsex\_change\`: \`numeric(8,2)\`  
\- \`total\_turnover\_cr\`: \`numeric(12,2)\`  
\- \`summary\_json\`: \`jsonb\` (Top 5 Gainers, Top 5 Losers, Circuit-Breaker hits)

\#\# 5\. \`macro\_rates\` (Bangladesh Fixed-Income Benchmarks)  
\- \`id\`: \`serial\` PK  
\- \`tbill\_91d\`: \`numeric(5,2)\`  
\- \`tbill\_182d\`: \`numeric(5,2)\`  
\- \`tbill\_364d\`: \`numeric(5,2)\`  
\- \`avg\_bank\_fdr\`: \`numeric(5,2)\`  
\- \`effective\_date\`: \`date\`

