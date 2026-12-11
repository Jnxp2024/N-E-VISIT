# N-E-VISIT

Store-visit page for the Sharjah and Northern Emirates key-account journey plan.

- `index.html` is the whole site. Its content is encrypted and opens with the passcode.
- Turn on GitHub Pages (Settings, Pages, branch `main`, folder `/root`) to serve it.
- Without a backend, visits and photos stay on the phone that saved them.

## Optional backend (so visits show on every device)

`worker/` is a Cloudflare Worker that keeps visits in D1 and photos in R2.

```
cd worker
npx wrangler d1 create ne-visit            # put the id in wrangler.toml
npx wrangler d1 execute ne-visit --remote --file schema.sql
npx wrangler r2 bucket create ne-visit-photos
npx wrangler secret put PASSCODE           # same passcode as the page
npx wrangler deploy
```

Then the Worker URL goes into the page's `API` setting and the page is rebuilt.
