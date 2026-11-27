// Dev server for Turkey Run: serves game/ on http://localhost:8080 so the game can be
// play-tested in a desktop browser. Static files only, no build step.
//   node serve.ts

import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const gameDir = join(here, 'game');
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const path = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const file = join(gameDir, path);
  if (!existsSync(file) || !file.startsWith(gameDir)) {
    res.writeHead(404);
    res.end('not found');
    return;
  }
  try {
    const body = readFileSync(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end('not found');
  }
});

const port = Number(process.env.PORT || 8080);
server.listen(port, () => {
  console.log(`Turkey Run at http://localhost:${port}`);
});
