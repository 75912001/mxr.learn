import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { getLanAddresses } from './shared/lanAddresses.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const labs = [
  { name: '数学', directory: join(root, 'grade3-math'), port: 5173 },
  { name: '英语', directory: join(root, 'grade3-english'), port: 5174 },
];
const children = new Set();

function runNode(lab, args) {
  const child = spawn(process.execPath, args, { cwd: lab.directory, stdio: 'inherit', windowsHide: true });
  children.add(child);

  const finished = new Promise((settle) => {
    child.once('error', (error) => settle(error));
    child.once('close', (code) => settle(code === 0 ? null : new Error(`退出码 ${code}`)));
  }).finally(() => children.delete(child));

  return { child, finished };
}

async function isLabReady(lab, host = 'localhost') {
  try {
    const response = await fetch(`http://${host}:${lab.port}/api/network-info`, {
      redirect: 'error',
      signal: AbortSignal.timeout(1000),
    });
    if (!response.ok) return false;

    const { port, storePath } = await response.json();
    const expectedStore = join(lab.directory, 'data', 'learning-store.json');
    return port === lab.port && typeof storePath === 'string'
      && resolve(storePath).toLowerCase() === expectedStore.toLowerCase();
  } catch {
    return false;
  }
}

async function startLab(lab) {
  if (await isLabReady(lab)) {
    console.log(`${lab.name}实验室已在运行。`);
    return null;
  }

  const vite = join(lab.directory, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!existsSync(vite)) {
    const npm = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
    if (!existsSync(npm)) throw new Error('找不到 npm。请安装包含 npm 的 Node.js。');
    console.log(`正在安装${lab.name}实验室依赖……`);
    const error = await runNode(lab, [npm, 'ci', '--no-audit', '--no-fund']).finished;
    if (error) throw new Error(`${lab.name}实验室依赖安装失败。`, { cause: error });
  }

  console.log(`正在启动${lab.name}实验室……`);
  const server = runNode(lab, [vite, '--host', '--port', String(lab.port), '--strictPort', '--logLevel', 'warn']);
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (await isLabReady(lab)) return server;
    if (server.child.exitCode !== null || server.child.signalCode !== null || !server.child.pid) {
      const error = await server.finished;
      throw new Error(`${lab.name}实验室未能启动，请检查上方提示。`, { cause: error });
    }
    await delay(300);
  }
  throw new Error(`${lab.name}实验室启动超时，请检查端口 ${lab.port}。`);
}

function stopChildren() {
  for (const child of children) child.kill();
}

for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.once(signal, () => {
    stopChildren();
    process.exit(0);
  });
}

try {
  const servers = [];
  for (const lab of labs) {
    const server = await startLab(lab);
    if (server) servers.push({ lab, server });
  }

  const addresses = getLanAddresses();
  console.log('\n平板和电脑连接同一个 Wi-Fi 后，打开下方平板地址。');
  for (const lab of labs) {
    console.log(`\n${lab.name}实验室  电脑  http://localhost:${lab.port}`);
    let hasTabletAddress = false;
    for (const address of addresses) {
      if (await isLabReady(lab, address)) {
        console.log(`            平板  http://${address}:${lab.port}`);
        hasTabletAddress = true;
      }
    }
    if (!hasTabletAddress) console.log('            暂无可访问的平板地址，请检查电脑的 Wi-Fi 和服务监听。');
  }

  if (servers.length > 0) {
    console.log('\n请保留此窗口。按 Ctrl+C 可以停止本次启动的服务。');
    const { lab, error } = await Promise.race(servers.map(async ({ lab, server }) => ({
      lab,
      error: await server.finished,
    })));
    if (error) throw new Error(`${lab.name}实验室已停止。`, { cause: error });
  }
} catch (error) {
  console.error(error.message);
  if (error.cause) console.error(error.cause.message);
  process.exitCode = 1;
} finally {
  stopChildren();
}
