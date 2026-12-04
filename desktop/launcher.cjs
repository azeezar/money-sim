// Money Sim test launcher: serves the one-file app on this computer only and opens it in the default browser.
// Built into MoneySim.exe by build.sh. The port is fixed so the browser keeps the same save between runs.
const http = require('node:http');
const { exec } = require('node:child_process');
const sea = require('node:sea');

const PORT = 47821;
const URL = `http://127.0.0.1:${PORT}/`;
const page = sea.isSea() ? sea.getAsset('index.html', 'utf8') : require('node:fs').readFileSync(__dirname + '/../dist-single/index.html', 'utf8');

const open = () => {
  const cmd = process.platform === 'win32' ? `start "" "${URL}"` : process.platform === 'darwin' ? `open "${URL}"` : `xdg-open "${URL}"`;
  exec(cmd);
};

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(page);
});

server.on('error', (e) => {
  // Already running from an earlier double-click: just open another tab on it.
  if (e.code === 'EADDRINUSE') {
    open();
    setTimeout(() => process.exit(0), 500);
  } else {
    console.error(e);
    process.exit(1);
  }
});

// 127.0.0.1 only: nothing else on the network can reach it.
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Money Sim is running at ${URL}`);
  console.log('Keep this window open while you play. Close it to quit.');
  open();
});
