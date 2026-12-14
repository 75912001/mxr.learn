import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const PORT = Number(process.env.PORT || 4173);
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'learning-store.json');
const BACKUP_FILE = path.join(DATA_DIR, 'learning-store.backup.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function getLanAddresses() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const iface of Object.values(nets)) {
    if (!iface) continue;
    for (const entry of iface) {
      if (entry.family === 'IPv4' && !entry.internal) ips.push(entry.address);
    }
  }
  return ips;
}

function sendJson(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/network-info' && req.method === 'GET') {
    const ips = getLanAddresses();
    return sendJson(res, 200, {
      port: PORT,
      localUrl: `http://localhost:${PORT}`,
      lanUrls: ips.map((ip) => `http://${ip}:${PORT}`),
      storePath: STORE_FILE,
    });
  }

  if (urlPath === '/api/store' && req.method === 'GET') {
    ensureDataDir();
    if (!fs.existsSync(STORE_FILE)) {
      return sendJson(res, 200, { exists: false, data: null });
    }
    try {
      return sendJson(res, 200, { exists: true, data: JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8')) });
    } catch (err) {
      return sendJson(res, 500, { error: String(err) });
    }
  }

  if (urlPath === '/api/store' && req.method === 'PUT') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf-8');
        JSON.parse(raw);
        ensureDataDir();
        if (fs.existsSync(STORE_FILE)) fs.copyFileSync(STORE_FILE, BACKUP_FILE);
        const tmp = `${STORE_FILE}.tmp`;
        fs.writeFileSync(tmp, raw, 'utf-8');
        fs.renameSync(tmp, STORE_FILE);
        sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
      } catch (err) {
        sendJson(res, 400, { ok: false, error: String(err) });
      }
    });
    return;
  }

  let filePath = path.join(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('请先运行 npm run build 生成静态文件，或使用 npm run dev 启动开发模式。');
  }

  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n================================================');
  console.log('  MXR · 小学三年级数学互动实验室 已启动！');
  console.log(`  电脑访问: http://localhost:${PORT}`);
  for (const ip of getLanAddresses()) {
    console.log(`  平板访问(同Wi-Fi): http://${ip}:${PORT}`);
  }
  console.log(`  本地存盘路径: ${STORE_FILE}`);
  console.log('================================================\n');
});
