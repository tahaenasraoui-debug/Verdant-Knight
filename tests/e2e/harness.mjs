/**
 * Zero-dependency browser harness: serves the static site and drives a local
 * Chrome over the DevTools Protocol using Node's built-in WebSocket.
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('../../', import.meta.url));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/usr/bin/google-chrome-stable',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

export function findChrome() {
  return CHROME_CANDIDATES.find((p) => p && existsSync(p)) || null;
}

export async function serve(root = ROOT) {
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(root, path.endsWith('/') ? `${path}index.html` : path));
    if (!file.startsWith(normalize(root + sep))) {
      res.writeHead(403).end();
      return;
    }
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return {
    url: `http://127.0.0.1:${server.address().port}/`,
    close: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }),
  };
}

export async function launch({ args = [] } = {}) {
  const chrome = findChrome();
  if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.');
  const profile = await mkdtemp(join(tmpdir(), 'vk-e2e-'));
  const proc = spawn(chrome, [
    '--headless=new', '--no-first-run', '--no-default-browser-check', '--no-sandbox', '--mute-audio',
    '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, ...args, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => reject(new Error(`Chrome did not start: ${buf}`)), 20000);
    proc.stderr.on('data', (d) => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\S+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    proc.on('exit', () => reject(new Error(`Chrome exited early: ${buf}`)));
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let nextId = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(`${p.method}: ${msg.error.message}`));
      else p.resolve(msg.result);
    } else {
      for (const fn of listeners) fn(msg);
    }
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject, method });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  async function newPage({ width = 390, height = 844, blockExternal = true, touch = width < 700 } = {}) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const cmd = (m, p) => send(m, p, sessionId);
    const errors = [];
    const requests = [];
    listeners.add((msg) => {
      if (msg.sessionId !== sessionId) return;
      if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params.exceptionDetails;
        errors.push(d.exception?.description || d.text);
      }
      if (msg.method === 'Network.requestWillBeSent') requests.push(msg.params.request.url);
    });
    await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable'].map((m) => cmd(m)));
    await cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: touch });
    // Tests share one browser, so each page must behave as if it were in front.
    await cmd('Emulation.setFocusEmulationEnabled', { enabled: true });
    if (blockExternal) {
      await cmd('Network.setBlockedURLs', { urls: ['*cdn.jsdelivr.net*', '*huggingface.co*', '*hf.co*'] });
    }

    const evaluate = async (expression) => {
      const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    const waitFor = async (expression, { timeout = 8000, label = expression } = {}) => {
      const end = Date.now() + timeout;
      while (Date.now() < end) {
        if (await evaluate(`Boolean(${expression})`).catch(() => false)) return;
        await new Promise((r) => setTimeout(r, 50));
      }
      throw new Error(`Timed out waiting for: ${label}`);
    };
    const visible = (sel) => `(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e && e.getClientRects().length > 0; })()`;
    /** Clicks with real mouse events so overlays and re-renders are exercised. */
    const click = async (sel) => {
      await waitFor(visible(sel), { label: `${sel} visible` });
      const pt = await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
      const base = { ...pt, button: 'left', clickCount: 1 };
      await cmd('Input.dispatchMouseEvent', { type: 'mousePressed', ...base });
      await cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', ...base });
    };
    return {
      cmd, errors, requests, evaluate, waitFor, click,
      isVisible: (sel) => evaluate(`Boolean(${visible(sel)})`),
      text: (sel) => evaluate(`document.querySelector(${JSON.stringify(sel)})?.innerText ?? null`),
      goto: async (url) => {
        await cmd('Page.navigate', { url });
        await waitFor(`document.readyState === 'complete' && location.href !== 'about:blank'`);
      },
      key: async (key, { shift = false, code = key, keyCode = { Tab: 9, Escape: 27, Enter: 13, ArrowRight: 39, ArrowLeft: 37 }[key] } = {}) => {
        const k = { key, code, windowsVirtualKeyCode: keyCode, modifiers: shift ? 8 : 0 };
        await cmd('Input.dispatchKeyEvent', { type: 'keyDown', ...k, ...(key === 'Enter' && { text: '\r' }) });
        await cmd('Input.dispatchKeyEvent', { type: 'keyUp', ...k });
      },
      type: (text) => cmd('Input.insertText', { text }),
      screenshot: async ({ full = false } = {}) => {
        const r = await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full });
        return Buffer.from(r.data, 'base64');
      },
      close: () => send('Target.closeTarget', { targetId }),
    };
  }

  return {
    newPage,
    close: async () => {
      const exited = new Promise((r) => proc.once('exit', r));
      await send('Browser.close').catch(() => {});
      await Promise.race([exited, new Promise((r) => setTimeout(r, 3000))]);
      if (proc.exitCode === null) { proc.kill('SIGKILL'); await exited; }
      ws.close();
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    },
  };
}
