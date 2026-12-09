const http = require("http"), fs = require("fs"), path = require("path");
const proxy = require("./api/proxy.js");
const resolve = require("./api/resolve.js");
http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/proxy") {
    req.query = { u: url.searchParams.get("u") };
    req.headers.referer = req.headers.referer || ("http://" + req.headers.host + "/");
    return proxy(req, res);
  }
  if (url.pathname === "/api/resolve") {
    req.query = { u: url.searchParams.get("u") };
    req.headers.referer = req.headers.referer || ("http://" + req.headers.host + "/");
    return resolve(req, res);
  }
  fs.readFile(path.join(__dirname, "index.html"), (e, d) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(e ? "index.html tidak ditemukan" : d);
  });
}).listen(3000, "127.0.0.1", () => console.log("Buka http://localhost:3000 di Chrome"));
