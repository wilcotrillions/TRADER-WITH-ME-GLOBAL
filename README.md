# TRADER WITH ME GLOBAL

A responsive Forex education, strategy library and member-workspace starter built with React + Vite, Supabase Auth and Cloudflare Pages.

## Important status
This is a functional website starter, not a licensed brokerage, live trading terminal, payment processor, or investment service. Any sample market values and wallet values are explicitly illustrative. Deposit/withdrawal screens are request forms only; they do not accept or transfer money. Do not represent demo balances, profits, or transactions as real.

## Run locally
1. Install Node.js 20 or newer.
2. Open this project folder in a terminal.
3. Run `npm install`
4. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and public/publishable key.
5. Run `npm run dev` and open the local URL shown.

If Supabase variables are not set, the site runs in preview mode with a clearly labeled demo account. Demo mode is not secure authentication and is not a real member database.

## Supabase setup
1. Create a Supabase project.
2. In Authentication > Providers, enable Email.
3. In Authentication > URL Configuration, add your deployed site URL and local development URL to allowed redirect URLs.
4. Open SQL Editor and run `supabase/schema.sql`.
5. Copy the Project URL and publishable/anon key into Cloudflare Pages environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Never place the Supabase service-role/secret key in this frontend.

The SQL schema enables Row Level Security and restricts each member to their own profile and trade journal. Wallet ledger tables are intentionally not exposed for client-side balance editing. Real payment/trading operations require a trusted backend, verified provider webhooks, reconciliation, access controls, and applicable legal/regulatory approvals.

## GitHub upload
Upload the project contents (not the outer folder) to your GitHub repository. Ensure `package.json`, `index.html`, `src/` and `supabase/` are at repository root.

## Cloudflare Pages
Connect the GitHub repository in Cloudflare Pages:
- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: select the branch that contains this project (for your earlier repo, `cd-tradewithme-global`)

Add the Supabase environment variables in Pages > Settings > Environment variables, then redeploy.

## Domain
In Cloudflare Pages > Custom domains, add your domain and follow the DNS setup displayed by Cloudflare. DNS and certificate issuance can take time.

## Included
- Landing page with navy/gold visual style
- Responsive navigation
- Strategy library and filters
- Signup, login, password recovery, logout (Supabase Auth when configured)
- Member dashboard and trade journal
- Profile view
- Deposit/withdrawal request UI (non-payment demo only)
- Supabase schema with RLS
