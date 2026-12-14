import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'learning-store.json');
const BACKUP_FILE = path.join(DATA_DIR, 'learning-store.backup.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function getLanAddresses(): string[] {
  const nets = os.networkInterfaces();
  const addresses: string[] = [];
  for (const iface of Object.values(nets)) {
    if (!iface) continue;
    for (const entry of iface) {
      if (entry.family === 'IPv4' && !entry.internal) {
        addresses.push(entry.address);
      }
    }
  }
  return addresses;
}

export function readStoreFile(): string | null {
  ensureDataDir();
  if (!fs.existsSync(STORE_FILE)) {
    return null;
  }
  return fs.readFileSync(STORE_FILE, 'utf-8');
}

export function writeStoreFile(rawJson: string): void {
  ensureDataDir();
  // Validate JSON before touching disk
  JSON.parse(rawJson);
  if (fs.existsSync(STORE_FILE)) {
    fs.copyFileSync(STORE_FILE, BACKUP_FILE);
  }
  const tmpFile = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, rawJson, 'utf-8');
  fs.renameSync(tmpFile, STORE_FILE);
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

export function handleApiRequest(
  req: IncomingMessage,
  res: ServerResponse,
  port: number
): boolean {
  const url = (req.url || '').split('?')[0];

  if (url === '/api/network-info' && req.method === 'GET') {
    const ips = getLanAddresses();
    sendJson(res, 200, {
      port,
      localUrl: `http://localhost:${port}`,
      lanUrls: ips.map((ip) => `http://${ip}:${port}`),
      storePath: STORE_FILE,
    });
    return true;
  }

  if (url === '/api/store' && req.method === 'GET') {
    try {
      const content = readStoreFile();
      if (!content) {
        sendJson(res, 200, { exists: false, data: null });
        return true;
      }
      sendJson(res, 200, { exists: true, data: JSON.parse(content) });
    } catch (err) {
      sendJson(res, 500, { error: String(err) });
    }
    return true;
  }

  if (url === '/api/store' && req.method === 'PUT') {
    readBody(req)
      .then((body) => {
        writeStoreFile(body);
        sendJson(res, 200, { ok: true, savedAt: new Date().toISOString() });
      })
      .catch((err) => {
        sendJson(res, 400, { ok: false, error: String(err) });
      });
    return true;
  }

  return false;
}

export function localStoreVitePlugin(): Plugin {
  return {
    name: 'grade3-math-local-store',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const address = server.httpServer?.address();
        const port = typeof address === 'object' && address ? address.port : 5173;
        if (!handleApiRequest(req, res, port)) {
          next();
        }
      });
    },
  };
}
