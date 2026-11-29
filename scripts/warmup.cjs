// Keep the integrated browser informative during the first native dependency install.
const http = require("node:http");
const fs = require("node:fs");
const html = `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>QSTRide · Development</title><style>*{box-sizing:border-box}body{margin:0;background:#0a0a0b;color:#fff;font:16px system-ui;min-height:100vh;display:grid;place-items:center}main{width:min(100%,540px);padding:32px}img{width:66px;height:66px}h1{letter-spacing:-.06em;font-size:50px;margin:8px 0}small{color:#c5ff38}p{line-height:1.6;color:#babdb5}progress{accent-color:#c5ff38;width:100%}</style><main><img src="/qs-icon" alt=""><h1>QSTRide</h1><small>Every Move Matters.</small><p>Идёт первая установка модулей Expo. Приложение откроется в этой вкладке, когда Metro соберёт интерфейс.</p><progress aria-label="Подготовка предпросмотра"></progress></main><script>setInterval(async()=>{try{const r=await fetch('/status',{cache:'no-store'});if((await r.text()).includes('packager-status:running'))location.reload()}catch{}},2000)</script></html>`;
const server = http.createServer((req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.url === "/qs-icon") {
    res.setHeader("Content-Type", "image/png");
    return fs.createReadStream("assets/icon.png").pipe(res);
  }
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(html);
});
server.on("error", (err) => {
  if (err.code !== "EADDRINUSE") throw err;
  process.exit(0);
});
server.listen(8081, "127.0.0.1");
setInterval(() => {
  if (
    fs.existsSync("node_modules/expo-router/build/index.js") &&
    fs.existsSync("node_modules/react-native-web/dist/index.js")
  )
    server.close(() => process.exit(0));
}, 250);
