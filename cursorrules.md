\# TakaPulse — Cursor AI Guardrails & Rules

\#\# 1\. File Size & Completeness  
\- Keep every file under 250 lines. Split larger UI views into focused sub-components under \`src/components/\`.  
\- NEVER output \`// TODO\` placeholders, \`// ... rest of code\`, or partial snippets. Always write complete, runnable TypeScript.

\#\# 2\. Strict TypeScript & Architecture  
\- Enforce \`strict: true\`. Never use \`any\`; define explicit types in \`src/types/finance.ts\` and \`src/types/dse.ts\`.  
\- Do NOT introduce Redux, Zustand, or external state libraries. Use React \`useState\`, \`useMemo\`, and Next.js \`useSearchParams\`.  
\- Do NOT change packages defined in \`/docs/TECH\_STACK.md\`.

\#\# 3\. Security & Environment Boundaries  
\- NEVER expose \`SUPABASE\_SERVICE\_ROLE\_KEY\`, \`TELEGRAM\_BOT\_TOKEN\`, \`RESEND\_API\_KEY\`, or \`VAPID\_PRIVATE\_KEY\` in \`"use client"\` components or \`NEXT\_PUBLIC\_\*\` env vars.  
\- All user-specific database reads/writes must enforce Supabase Row-Level Security (RLS).

\#\# 4\. Bangladesh Financial & DSE Domain Rules  
\- Format all currency in South Asian/BDT notation (\`৳ 5,00,000\` via \`en-IN\` locale) with 2 decimals for stock LTP.  
\- Always apply exact Bangladesh tax & duty rules from \`/docs/PRD.md\`: 10% AIT (with e-TIN) vs. 15% AIT (without e-TIN), Bangladesh Bank Excise Duty slabs, 15% VAT on loan processing fees, and \~0.35% DSE brokerage commission \+ CDBL fees.  
\- Respect DSE market hours: Sunday–Thursday, 10:00 AM – 2:30 PM BST (UTC+6).

\#\# 5\. UI & Edge-State Discipline  
\- Use Tailwind CSS and Shadcn UI primitives only.  
\- Every data view must handle Loading, Empty (0 items), and Error (scraper delay / market closed) states.

