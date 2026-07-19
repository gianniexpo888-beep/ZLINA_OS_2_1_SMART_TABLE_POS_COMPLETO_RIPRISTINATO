const http = require('http');
const fs = require('fs');
const path = require('path');

const host = process.env.HOST;
const port = Number(process.env.PORT);
if (!host || !port) throw new Error('HOST and PORT are required');

const root = '/app';
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

http.createServer((req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (requestUrl.pathname === '/') {
    res.writeHead(302, { Location: '/ZLINA_OS_2_0_SHELL.html' });
    res.end();
    return;
  }

  let pathname;
  try { pathname = decodeURIComponent(requestUrl.pathname); }
  catch (_) { res.writeHead(400); res.end('Bad request'); return; }

  const target = path.resolve(root, `.${pathname}`);
  if (!target.startsWith(`${root}${path.sep}`)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }

  fs.stat(target, (statError, stats) => {
    if (statError || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, {
      'Content-Type': mime[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(target).pipe(res);
  });
}).listen(port, host, () => console.log(`ZLINA frontend listening on http://${host}:${port}`));