// Loopback-only preview. Fixtures never call production, including on checkout.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "../osint-fusion");
const mime = {".js":"application/javascript", ".html":"text/html; charset=utf-8", ".css":"text/css", ".png":"image/png", ".jpg":"image/jpeg", ".svg":"image/svg+xml"};
const port = Number(process.env.FUSION_PREVIEW_PORT || 4178);
const server=http.createServer((req, res) => {
  const route = new URL(req.url, "http://localhost").pathname;
  const json = (code, obj) => { res.writeHead(code, {"Content-Type":"application/json","Cache-Control":"no-store"}); res.end(JSON.stringify(obj)); };
  if (route === "/public-config.js") {
    res.setHeader("Content-Type","application/javascript");
    return res.end("window.ORVEX_API_BASE_URL=location.origin;document.title='Preview | OSINT Fusion';");
  }
  if (route === "/api/v1/capabilities") return json(200,{api_version:3,package_sales:false,guest_billing:false,guest_portal:false});
  if (route === "/api/v1/session/location") return json(200,{available:false});
  if (route === "/api/v1/me") return json(200, {plan:"free",usage:{used:0,limit:1,remaining:1}});
  if (route === "/api/v1/legal/accept") return json(200,{ok:true});
  if (route === "/api/v1/analyze" && req.method==="POST") return json(200, {
    entity_type:"domain", entity_value:"preview.example.invalid", risk_score:0, plan:"free",
    summary:"SIMULATION / SIMULAZIONE: no external sources contacted.",
    osint_data:{entity_type:"domain",domain:"preview.example.invalid",modules:{},
      risk:{risk_score:0,risk_level:"inconclusive", findings:[],collection_gaps:["Offline fixture"]},
      sources_cited:[], coverage:{modules:{dns:"unavailable"},complete:false,collected:0,applicable:1}}
  });
  if (route.startsWith("/api/")) return json(503,{detail:"Offline preview"});
  const file = path.resolve(root, "."+(route === "/" ? "/index.html" : route));
  if (!file.startsWith(root+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return json(404,{});
  res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");
  if (file === path.join(root,"index.html")) return res.end(fs.readFileSync(file,"utf8").replace("connect-src 'self' https://orvex-osint-fusion-api.onrender.com;", "connect-src 'self';").replace("<body>",'<body><style>.local-note{position:fixed;left:14px;bottom:8px;z-index:30;pointer-events:none;padding:2px 12px;border-radius:99px;background:#173449;color:white;font-size:12px}@media(max-width:760px){.local-note{left:auto;right:14px;top:52px;bottom:auto}}</style><div class="local-note">Anteprima locale · dati simulati · pagamenti disattivati</div>'));
  fs.createReadStream(file).pipe(res);
}).listen(port,"127.0.0.1",()=>process.send?.(server.address().port));
