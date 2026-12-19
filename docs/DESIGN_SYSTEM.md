\# TakaPulse — Design System & Visual Tokens

\#\# 1\. Aesthetic Direction  
\*\*Calm Institutional FinTech:\*\* High-trust, clutter-free slate and emerald palette inspired by modern wealth advisors (Stripe/Mercury/Zerodha Console). Zero ads, zero flashing banners.

\#\# 2\. Color Palette (Tailwind Classes & Hex)  
\- \*\*Background (App Shell):\*\* \`bg-slate-50\` (\`\#F8FAFC\`)  
\- \*\*Surface (Cards / Modals):\*\* \`bg-white\` (\`\#FFFFFF\`) with \`border-slate-200\` (\`\#E2E8F0\`)  
\- \*\*Primary Brand / Winner Accent:\*\* Emerald \`emerald-600\` (\`\#059669\`), hover \`emerald-700\` (\`\#047857\`), subtle tint \`emerald-50\` (\`\#ECFDF5\`)  
\- \*\*Primary Text:\*\* \`text-slate-900\` (\`\#0F172A\`)  
\- \*\*Secondary / Muted Text:\*\* \`text-slate-500\` (\`\#64748B\`)  
\- \*\*DSE Gainer / Positive Return:\*\* \`text-emerald-600\` (\`\#059669\`) / badge \`bg-emerald-50 text-emerald-700\`  
\- \*\*DSE Loser / Fee Deduction / Alert:\*\* \`text-rose-600\` (\`\#E11D48\`) / badge \`bg-rose-50 text-rose-700\`  
\- \*\*Market Status / Warning:\*\* \`text-amber-600\` (\`\#D97706\`) / badge \`bg-amber-50 text-amber-700\`

\#\# 3\. Typography & Number Alignment  
\- \*\*Font Family:\*\* \`Inter\` or \`Geist Sans\` (default Next.js font).  
\- \*\*Financial Numbers:\*\* Always apply \`tabular-nums\` (\`font-variant-numeric: tabular-nums\`) on prices, percentages, EMI tables, and BDT amounts so digits align vertically.  
\- \*\*Currency Format:\*\* South Asian comma grouping with Taka symbol (\`৳ 5,00,000\` for whole amounts, \`৳ 324.50\` for stock LTP).

\#\# 4\. Component & Layout Standards  
\- \*\*UI Library:\*\* Shadcn UI (\`Card\`, \`Tabs\`, \`Table\`, \`Badge\`, \`Button\`, \`Input\`, \`Dialog\`, \`Switch\`) \+ \`lucide-react\` icons.  
\- \*\*Card Styling:\*\* \`rounded-xl border border-slate-200 bg-white shadow-sm p-5\`.  
\- \*\*Navigation:\*\* Sticky top navbar (\`h-16\`) with \*\*TakaPulse\*\* logo \+ 4 clean links (\`Compare & Plan\`, \`Watchlist\`, \`Daily Digest\`, \`Rates\`).  
\- \*\*Mobile First:\*\* All multi-column grids collapse cleanly to \`grid-cols-1\` on mobile (\`\< 768px\`) with horizontal scroll wrappers (\`overflow-x-auto\`) on data tables.

