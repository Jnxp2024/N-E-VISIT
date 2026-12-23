# N-E-VISIT

Store-visit page for the Sharjah and Northern Emirates key-account journey plan.

- `index.html` is the whole site. Its content is encrypted and opens with the passcode.
- Turn on GitHub Pages (Settings, Pages, branch `main`, folder `/root`) to serve it.
- Visits and photos are always saved on the phone first, then copied to the backend. The page shows an "Upload visits" bar with what is still waiting.

## Backend (the online copy)

`wrangler.toml` + `worker/index.js` are a Cloudflare Worker (`n-e-visit`) that keeps visits in D1 (`ne-visit`) and photos in R2 (`ne-visit-photos`).
Both already exist on the Cloudflare account. Deploy the Worker by importing this repo in Cloudflare (Workers & Pages, Create, Import a repository) or with `npx wrangler deploy`.

The page sends an upload key that only exists inside the passcode-locked page; the Worker checks it against `TOKEN_HASH`.
