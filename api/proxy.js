module.exports = async (req, res) => {
  const u = req.query.u;
  if (!u || !/^https?:\/\//i.test(u)) { res.statusCode = 400; return res.end("bad url"); }
  if (!((req.headers.referer || "").includes(req.headers.host) || /^https?:\/\/localhost/.test(req.headers.referer || ""))) { res.statusCode = 401; return res.end("referer"); }
  try {
    const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(8000), headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" } });
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (!r.ok) { res.statusCode = r.status; return res.end("upstream " + r.status); }
    const ct = r.headers.get("content-type") || "";
    if (/mpegurl/i.test(ct) || /\.m3u8?(\?|$)/i.test(u)) {
      const t = await r.text();
      const px = (x) => "/api/proxy?u=" + encodeURIComponent(new URL(x, r.url).href);
      const out = t.split("\n").map((l) => {
        const s = l.trim();
        if (!s) return l;
        if (s[0] === "#") return l.replace(/URI="([^"]+)"/g, (m, x) => 'URI="' + px(x) + '"');
        return px(s);
      }).join("\n");
      res.setHeader("Content-Type", "application/vnd.apple.mpegurl");
      return res.end(out);
    }
    res.setHeader("Content-Type", ct || "application/octet-stream");
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.statusCode = 504; res.end("timeout"); }
};
