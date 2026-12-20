"use strict";
// ChainlyJobs backend: serves the static demo and mirrors job/application APIs.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { createStore } = require("./src/store");

const store = createStore();
const PORT = process.env.PORT || 4174;
const INDEX = path.join(__dirname, "public", "index.html");

function json(res, code, obj) {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}
function body(req) {
  return new Promise((resolve) => {
    let d = "";
    req.on("data", (c) => { d += c; if (d.length > 1e6) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(d || "{}")); } catch { resolve({}); } });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const user = req.headers["x-chainly-user"] || "guest";
  try {
    if (url.pathname === "/" || url.pathname === "/index.html") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(fs.readFileSync(INDEX));
    }
    if (url.pathname === "/api/health") return json(res, 200, { ok: true, app: "chainlyjobs" });
    if (url.pathname === "/api/jobs" && req.method === "GET") {
      const f = Object.fromEntries(url.searchParams);
      if (f.remote) f.remote = f.remote === "1" || f.remote === "true";
      return json(res, 200, { jobs: store.listJobs(f) });
    }
    if (url.pathname === "/api/jobs" && req.method === "POST") {
      return json(res, 201, { job: store.postJob(await body(req)) });
    }
    if (url.pathname === "/api/saved/toggle" && req.method === "POST") {
      const b = await body(req);
      return json(res, 200, { saved: store.toggleSave(user, b.jobId) });
    }
    if (url.pathname === "/api/applications" && req.method === "GET")
      return json(res, 200, { applications: store.listApps(user), stats: store.stats(user) });
    if (url.pathname === "/api/applications" && req.method === "POST") {
      const b = await body(req);
      return json(res, 201, { application: store.apply(user, b.jobId, b) });
    }
    const m = url.pathname.match(/^\/api\/applications\/([\w-]+)\/(advance|status)$/);
    if (m && req.method === "POST") {
      const app = m[2] === "advance"
        ? store.advance(user, m[1])
        : store.setStatus(user, m[1], (await body(req)).status);
      return app ? json(res, 200, { application: app }) : json(res, 404, { error: "not found" });
    }
    if (url.pathname === "/api/alerts" && req.method === "POST") {
      const b = await body(req);
      return json(res, 201, store.addAlert(user, b.keyword, b.loc || ""));
    }
    return json(res, 404, { error: "not found" });
  } catch (e) {
    return json(res, 400, { error: e.message });
  }
});
if (require.main === module) server.listen(PORT, () => console.log("ChainlyJobs http://localhost:" + PORT));
module.exports = server;
