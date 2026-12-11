// Backend for the store-visit page: visits in D1, photos in R2.
// Bindings: DB (D1), PHOTOS (R2). Secret: PASSCODE. Var: ORIGIN (the site's origin).
const json = (data, status, cors) =>
  new Response(JSON.stringify(data), { status: status || 200, headers: { "content-type": "application/json", ...cors } });

export default {
  async fetch(req, env) {
    const cors = {
      "access-control-allow-origin": env.ORIGIN || "*",
      "access-control-allow-headers": "content-type,x-pass",
      "access-control-allow-methods": "GET,PUT,POST,DELETE,OPTIONS",
      "access-control-max-age": "86400",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (!env.PASSCODE || req.headers.get("x-pass") !== env.PASSCODE) return json({ error: "unauthorized" }, 401, cors);

    const url = new URL(req.url);
    const path = url.pathname;
    try {
      if (path === "/visits" && req.method === "GET") {
        const date = url.searchParams.get("date");
        const code = url.searchParams.get("code");
        let rows;
        if (date) rows = await env.DB.prepare("SELECT body FROM visits WHERE date = ?").bind(date).all();
        else if (code) rows = await env.DB.prepare("SELECT body FROM visits WHERE code = ? ORDER BY date DESC LIMIT 60").bind(code).all();
        else return json({ error: "date or code is required" }, 400, cors);
        return json(rows.results.map((r) => JSON.parse(r.body)), 200, cors);
      }
      if (path === "/visits" && req.method === "PUT") {
        const b = await req.json();
        if (!b || !/^\d{4}-\d{2}-\d{2}$/.test(b.date || "") || !/^[A-Za-z0-9-]{1,40}$/.test(b.code || "")) return json({ error: "bad visit" }, 400, cors);
        b.k = b.date + "_" + b.code;
        const body = JSON.stringify(b);
        if (body.length > 20000) return json({ error: "too large" }, 413, cors);
        await env.DB.prepare(
          "INSERT INTO visits (date, code, body, updated) VALUES (?, ?, ?, ?) ON CONFLICT(date, code) DO UPDATE SET body = excluded.body, updated = excluded.updated"
        ).bind(b.date, b.code, body, new Date().toISOString()).run();
        return json({ ok: true }, 200, cors);
      }
      if (path === "/photos" && req.method === "POST") {
        const type = req.headers.get("content-type") || "";
        if (!/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: "images only" }, 415, cors);
        const buf = await req.arrayBuffer();
        if (buf.byteLength > 8 * 1024 * 1024) return json({ error: "too large" }, 413, cors);
        const id = crypto.randomUUID();
        await env.PHOTOS.put(id, buf, { httpMetadata: { contentType: type } });
        return json({ id }, 200, cors);
      }
      const m = /^\/photos\/([A-Za-z0-9-]{1,64})$/.exec(path);
      if (m && req.method === "GET") {
        const obj = await env.PHOTOS.get(m[1]);
        if (!obj) return json({ error: "not found" }, 404, cors);
        return new Response(obj.body, { headers: { "content-type": obj.httpMetadata?.contentType || "image/jpeg", "cache-control": "private, max-age=86400", ...cors } });
      }
      if (m && req.method === "DELETE") {
        await env.PHOTOS.delete(m[1]);
        return json({ ok: true }, 200, cors);
      }
      return json({ error: "not found" }, 404, cors);
    } catch (e) {
      return json({ error: "server error" }, 500, cors);
    }
  },
};
