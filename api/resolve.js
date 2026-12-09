module.exports = async (req, res) => {
  const u = req.query.u;
  res.setHeader("Content-Type", "application/json");
  let h;
  try { h = new URL(u).hostname; } catch (e) { res.statusCode = 400; return res.end("{}"); }
  if (!/(^|\.)tiktok\.com$/.test(h)) { res.statusCode = 400; return res.end("{}"); }
  if (!((req.headers.referer || "").includes(req.headers.host) || /^https?:\/\/localhost/.test(req.headers.referer || ""))) { res.statusCode = 401; return res.end("{}"); }
  try {
    const r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(8000), headers: { "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36" } });
    const m = /\/video\/(\d+)/.exec(r.url);
    res.end(JSON.stringify({ id: m ? m[1] : null }));
  } catch (e) { res.statusCode = 504; res.end("{}"); }
};
