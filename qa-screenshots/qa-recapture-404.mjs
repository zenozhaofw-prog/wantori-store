import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://127.0.0.1:9292';
const OUT_ROOT = path.resolve(__dirname, 'full-site-live');

const VIEWPORTS = {
  desktop_1440: {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  },
  desktop_1200: {
    width: 1200,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  },
  mobile_390: {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
  },
};

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', (e) => reject(new Error('WS error')), { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.code}: ${msg.error.message}`));
        else resolve(msg.result);
      } else if (msg.method) {
        const handlers = this.listeners.get(msg.method);
        if (handlers) for (const fn of [...handlers]) fn(msg.params);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, new Set());
    this.listeners.get(method).add(fn);
    return () => this.listeners.get(method)?.delete(fn);
  }
  waitForEvent(method, timeoutMs = 30000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { off(); reject(new Error(`Timeout waiting for ${method}`)); }, timeoutMs);
      const off = this.on(method, (params) => { clearTimeout(timer); off(); resolve(params); });
    });
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) throw new Error('Eval exception: ' + JSON.stringify(res.exceptionDetails));
    return res.result?.value;
  }
  close() { try { this.ws?.close(); } catch {} }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launchChrome() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-qa-404-'));
  const proc = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );
  const port = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error('Chrome launch timeout')), 15000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (m) { clearTimeout(timer); resolve(Number(m[1])); }
    });
  });
  return { proc, port, userDataDir };
}

async function capture404(port, vpName, vp, outPath) {
  const targetUrl = BASE_URL + '/this-page-does-not-exist-qa';
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
    const target = await res.json();
    const cdp = new CDPClient(target.webSocketDebuggerUrl);
    await cdp.connect();
    let httpStatus = null;
    let mainFrameId = null;
    const consoleErrors = [];
    try {
      await cdp.send('Page.enable');
      await cdp.send('Runtime.enable');
      await cdp.send('Network.enable');
      cdp.on('Runtime.consoleAPICalled', (p) => {
        if (p.type === 'error') consoleErrors.push(p.args.map((a) => a.value ?? a.description ?? '').join(' '));
      });
      cdp.on('Network.responseReceived', (p) => {
        if (p.type === 'Document' && (!mainFrameId || p.frameId === mainFrameId) && p.response?.url?.startsWith(BASE_URL)) {
          httpStatus = p.response.status;
        }
      });
      await cdp.send('Emulation.setUserAgentOverride', { userAgent: vp.userAgent });
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: vp.deviceScaleFactor,
        mobile: vp.mobile,
      });
      if (vp.mobile) await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });

      const loadP = cdp.waitForEvent('Page.loadEventFired', 30000);
      const nav = await cdp.send('Page.navigate', { url: targetUrl });
      mainFrameId = nav.frameId;
      await loadP;

      if (httpStatus === 502 && attempt < 3) {
        cdp.close();
        await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
        await sleep(1000);
        continue;
      }

      await cdp.eval(`(async () => {
        const sleep = ms => new Promise(r => setTimeout(r, ms));
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        window.scrollTo({ top: document.documentElement.scrollHeight, left: 0, behavior: 'instant' });
        await sleep(1200);
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        await sleep(350);
      })()`);

      const audit = await cdp.eval(`(() => {
        const innerWidth = window.innerWidth;
        const docScrollWidth = document.documentElement.scrollWidth;
        const allImgs = Array.from(document.querySelectorAll('img'));
        const brokenCount = allImgs.filter(i => i.complete && i.naturalWidth === 0).length;
        const bodyText = document.body.innerText || '';
        const filledStars = (bodyText.match(/★/g) || []).length;
        const loadedFamilies = [...new Set(Array.from(document.fonts || []).filter(f => f.status === 'loaded').map(f => f.family.replace(/['"]/g, '')))];
        const hyphenViolations = Array.from(document.querySelectorAll('h1, h2, h3')).filter(el => {
          const cs = getComputedStyle(el);
          return parseFloat(cs.fontSize) >= 22 && (cs.hyphens === 'auto' || cs.wordBreak === 'break-all');
        }).length;
        return {
          httpTitle: document.title,
          innerWidth,
          docScrollWidth,
          docScrollHeight: document.documentElement.scrollHeight,
          hasOverflow: docScrollWidth > innerWidth,
          overflowPx: Math.max(0, docScrollWidth - innerWidth),
          imgTotal: allImgs.length,
          brokenCount,
          filledStars,
          hyphenViolations,
          loadedFamilies,
          hasPlayfair: loadedFamilies.some(f => /Playfair Display/i.test(f)),
          hasDMSans: loadedFamilies.some(f => /DM Sans/i.test(f)),
        };
      })()`);

      let captureDims = null;
      if (outPath && (vpName !== 'desktop_1200' || audit.hasOverflow)) {
        const metrics = await cdp.send('Page.getLayoutMetrics');
        const contentHeight = Math.ceil(metrics.cssContentSize?.height || audit.docScrollHeight);
        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
          captureBeyondViewport: true,
          clip: { x: 0, y: 0, width: vp.width, height: contentHeight, scale: 1 },
        });
        fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
        captureDims = { width: vp.width * vp.deviceScaleFactor, height: contentHeight * vp.deviceScaleFactor };
      }
      return { httpStatus, audit, captureDims, consoleErrors };
    } finally {
      cdp.close();
      await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
    }
  }
}

async function main() {
  const { proc, port, userDataDir } = await launchChrome();
  const out = {};
  try {
    out.desktop_1440 = await capture404(port, 'desktop_1440', VIEWPORTS.desktop_1440, path.join(OUT_ROOT, 'desktop_1440', '21_404.png'));
    out.desktop_1200 = await capture404(port, 'desktop_1200', VIEWPORTS.desktop_1200, path.join(OUT_ROOT, 'overflow_1200', '21_404.png'));
    out.mobile_390 = await capture404(port, 'mobile_390', VIEWPORTS.mobile_390, path.join(OUT_ROOT, 'mobile_390', '21_404.png'));
  } finally {
    proc.kill();
    await sleep(300);
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }
  console.log(JSON.stringify(out, null, 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
