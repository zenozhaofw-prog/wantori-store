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

const PAGES = [
  { id: '01_home', group: '1. 核心门面', path: '/' },
  { id: '02_nails', group: '2. 品类频道', path: '/pages/nails' },
  { id: '03_lenses', group: '2. 品类频道', path: '/pages/lenses' },
  { id: '04_lashes', group: '2. 品类频道', path: '/pages/lashes' },
  { id: '05_fragrance', group: '2. 品类频道', path: '/pages/fragrance' },
  { id: '06_collection_all', group: '3. 购物转化', path: '/collections/all' },
  { id: '07_collection_nails', group: '3. 购物转化', path: '/collections/nails', skipOn404: true },
  { id: '08_pdp', group: '3. 购物转化', path: null, dynamicPdp: true },
  { id: '09_cart_drawer', group: '3. 购物转化', path: null, cartDrawer: true, fullPage: false },
  { id: '10_editorial', group: '4. 品牌内容', path: '/blogs/editorial' },
  { id: '11_about', group: '4. 品牌内容', path: '/pages/about' },
  { id: '12_contact', group: '4. 品牌内容', path: '/pages/contact' },
  { id: '13_faq', group: '5. 帮助政策', path: '/pages/faq' },
  { id: '14_policy_shipping', group: '5. 帮助政策', path: '/policies/shipping-policy' },
  { id: '15_policy_refund', group: '5. 帮助政策', path: '/policies/refund-policy' },
  { id: '16_policy_privacy', group: '5. 帮助政策', path: '/policies/privacy-policy' },
  { id: '17_policy_terms', group: '5. 帮助政策', path: '/policies/terms-of-service' },
  { id: '18_track_order', group: '5. 帮助政策', path: '/pages/track-order' },
  { id: '19_member_perks', group: '5. 帮助政策', path: '/pages/member-perks' },
  { id: '20_search', group: '5. 帮助政策', path: '/search?q=nails' },
  { id: '21_404', group: '5. 帮助政策', path: '/this-page-does-not-exist-qa', expect404: true },
];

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
      this.ws.addEventListener('error', (e) => reject(new Error('WS error: ' + (e.message || 'unknown'))), { once: true });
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
        if (handlers) {
          for (const fn of [...handlers]) fn(msg.params);
        }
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

  waitForEvent(method, timeoutMs = 35000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        off();
        reject(new Error(`Timeout waiting for ${method}`));
      }, timeoutMs);
      const off = this.on(method, (params) => {
        clearTimeout(timer);
        off();
        resolve(params);
      });
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error('Eval exception: ' + JSON.stringify(res.exceptionDetails));
    }
    return res.result?.value;
  }

  close() {
    try {
      this.ws?.close();
    } catch {}
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launchChrome() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wt-qa-batch-'));
  const proc = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-background-networking',
      '--disable-extensions',
      '--hide-scrollbars',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const port = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error('Chrome launch timeout. stderr=' + stderr)), 20000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//);
      if (m) {
        clearTimeout(timer);
        resolve(Number(m[1]));
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early with code ${code}. stderr=${stderr}`));
    });
  });

  return { proc, port, userDataDir };
}

function runDomAuditInPage() {
  const innerWidth = window.innerWidth;
  const docScrollWidth = document.documentElement.scrollWidth;
  const hasOverflow = docScrollWidth > innerWidth;

  function cssPath(el) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id) return '#' + el.id;
    const parts = [];
    let cur = el;
    let depth = 0;
    while (cur && cur.nodeType === 1 && depth < 4) {
      let seg = cur.tagName.toLowerCase();
      if (cur.id) {
        seg = '#' + cur.id;
        parts.unshift(seg);
        break;
      }
      if (cur.className && typeof cur.className === 'string') {
        const cls = cur.className.trim().split(/\s+/).filter(Boolean).slice(0, 2);
        if (cls.length) seg += '.' + cls.join('.');
      }
      parts.unshift(seg);
      cur = cur.parentElement;
      depth++;
    }
    return parts.join(' > ');
  }

  function isClippedByAncestor(el) {
    let p = el.parentElement;
    while (p && p !== document.documentElement) {
      const cs = getComputedStyle(p);
      const ox = cs.overflowX;
      if (ox === 'hidden' || ox === 'clip' || ox === 'auto' || ox === 'scroll') {
        const pr = p.getBoundingClientRect();
        if (pr.right <= innerWidth + 0.5 && pr.left >= -0.5) return true;
      }
      p = p.parentElement;
    }
    return false;
  }

  const overflowOffenders = [];
  if (hasOverflow) {
    for (const el of document.querySelectorAll('*')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if ((r.right > innerWidth + 0.5 || r.left < -0.5) && !isClippedByAncestor(el)) {
        overflowOffenders.push({
          selector: cssPath(el),
          rightOverflowPx: Math.round((r.right - innerWidth) * 10) / 10,
          leftOverflowPx: Math.round(-r.left * 10) / 10,
        });
      }
    }
  }

  // Broken images
  const allImgs = Array.from(document.querySelectorAll('img'));
  const brokenImgs = [];
  const incompleteImgs = [];
  for (const img of allImgs) {
    const cs = getComputedStyle(img);
    const hidden = cs.display === 'none' || cs.visibility === 'hidden';
    if (img.complete && img.naturalWidth === 0) {
      brokenImgs.push({
        src: img.currentSrc || img.getAttribute('src') || '(empty)',
        alt: img.alt || '',
        hidden,
        selector: cssPath(img),
      });
    } else if (!img.complete && !hidden) {
      incompleteImgs.push({
        src: img.currentSrc || img.getAttribute('src') || '(empty)',
        selector: cssPath(img),
      });
    }
  }

  // Redline 1: Star ratings & reviews
  const bodyText = document.body.innerText || '';
  const filledStarsCount = (bodyText.match(/★/g) || []).length;
  const ratingNumberPatterns = bodyText.match(/\b[1-5]\.\d\s*\(\d+\)/g) || [];
  const ratingDomMatches = [];
  for (const el of document.querySelectorAll('*')) {
    const cls = typeof el.className === 'string' ? el.className : '';
    const aria = el.getAttribute('aria-label') || '';
    const isRatingClass =
      /\b(rating|ratings|review|reviews|star-rating|stars|jdgm|spr-badge|stamped-product-reviews)\b/i.test(cls) ||
      /out of 5|stars/i.test(aria);
    if (!isRatingClass) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const txt = (el.innerText || '').trim();
    if (!txt) continue;
    ratingDomMatches.push({ selector: cssPath(el), text: txt.slice(0, 60) });
  }

  // Redline 2: Large serif headings with hyphens: auto
  const hyphenViolations = [];
  for (const el of document.querySelectorAll('h1, h2, h3, [class*="heading"], [class*="title"]')) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const fs = parseFloat(cs.fontSize);
    if (fs >= 22 && (cs.hyphens === 'auto' || cs.webkitHyphens === 'auto' || cs.wordBreak === 'break-all')) {
      hyphenViolations.push({
        selector: cssPath(el),
        text: (el.innerText || '').trim().slice(0, 50),
        fontSize: cs.fontSize,
        hyphens: cs.hyphens,
        wordBreak: cs.wordBreak,
      });
    }
  }

  // Fonts check
  const loadedFamilies = [
    ...new Set(
      Array.from(document.fonts || [])
        .filter((f) => f.status === 'loaded')
        .map((f) => f.family.replace(/['"]/g, ''))
    ),
  ];
  const bodyFont = getComputedStyle(document.body).fontFamily;
  const mainHeading = document.querySelector('main h1') || document.querySelector('main h2') || document.querySelector('h1');
  const headingFont = mainHeading ? getComputedStyle(mainHeading).fontFamily : '';

  return {
    title: document.title,
    url: location.href,
    innerWidth,
    docScrollWidth,
    docScrollHeight: document.documentElement.scrollHeight,
    overflowPx: Math.max(0, docScrollWidth - innerWidth),
    hasOverflow,
    overflowOffenders: overflowOffenders.slice(0, 8),
    imgTotal: allImgs.length,
    brokenCount: brokenImgs.length,
    brokenImgs: brokenImgs.slice(0, 10),
    incompleteCount: incompleteImgs.length,
    filledStarsCount,
    ratingNumberPatterns,
    ratingDomMatches: ratingDomMatches.slice(0, 5),
    hyphenViolations: hyphenViolations.slice(0, 5),
    loadedFamilies,
    hasPlayfair: loadedFamilies.some((f) => /Playfair Display/i.test(f)),
    hasDMSans: loadedFamilies.some((f) => /DM Sans/i.test(f)),
    bodyFont,
    headingFont,
  };
}

async function scrollAndWait(cdp) {
  await cdp.eval(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
    let y = 0;
    let maxH = document.documentElement.scrollHeight;
    let steps = 0;
    while (y < maxH && steps < 100) {
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
      await sleep(120);
      y += step;
      maxH = document.documentElement.scrollHeight;
      steps++;
    }
    window.scrollTo({ top: maxH, left: 0, behavior: 'instant' });
    await sleep(1500);

    // Wait for visible images to load & decode (up to 10s)
    const start = Date.now();
    while (Date.now() - start < 10000) {
      const pending = Array.from(document.querySelectorAll('img')).filter(img => {
        const cs = getComputedStyle(img);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        return !img.complete;
      });
      if (pending.length === 0) break;
      await sleep(200);
    }

    // Ensure loaded images are decoded
    await Promise.all(
      Array.from(document.querySelectorAll('img')).map(img =>
        img.complete && img.naturalWidth > 0 && img.decode ? img.decode().catch(() => {}) : Promise.resolve()
      )
    );

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    await sleep(450);
    return { scrollY: window.scrollY };
  })()`);
}

async function openCartDrawerFromPdp(cdp) {
  // Clear cart first so each viewport starts clean with 1 item
  await cdp.eval(`(async () => {
    try {
      await fetch('/cart/clear.js', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
    } catch {}
    return true;
  })()`);

  // Find and click Add to Bag button
  const clicked = await cdp.eval(`(() => {
    const selectors = [
      'main button[type="submit"][name="add"]',
      'main .wt-pdp__submit',
      'main [data-wt-pdp-submit]',
      'main button[data-wt-quick-add]',
      'button[name="add"]'
    ];
    for (const sel of selectors) {
      const btn = document.querySelector(sel);
      if (btn && !btn.disabled) {
        btn.scrollIntoView({ behavior: 'instant', block: 'center' });
        btn.click();
        return { clicked: true, selector: sel, text: (btn.innerText || '').trim() };
      }
    }
    // Fallback by text
    for (const btn of document.querySelectorAll('main button')) {
      const t = (btn.innerText || '').trim();
      if (/add to (bag|cart)/i.test(t) && !btn.disabled) {
        btn.scrollIntoView({ behavior: 'instant', block: 'center' });
        btn.click();
        return { clicked: true, selector: 'text-match', text: t };
      }
    }
    return { clicked: false };
  })()`);

  if (!clicked.clicked) {
    throw new Error('Could not find Add to Bag button on PDP');
  }

  // Wait for cart drawer <dialog open> or .active
  const drawerState = await cdp.eval(`(async () => {
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    const start = Date.now();
    while (Date.now() - start < 8000) {
      const dlg = document.querySelector('cart-drawer dialog[open], #CartDrawer[open], dialog.wt-cart-drawer[open], dialog[open]');
      if (dlg) {
        await sleep(800);
        return { open: true, id: dlg.id || dlg.className, textLen: (dlg.innerText || '').trim().length };
      }
      await sleep(150);
    }
    return { open: false };
  })()`);

  return { clicked, drawerState };
}

async function captureViewportPage(port, item, url, vpName, vp, outPath) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const result = await captureViewportPageOnce(port, item, url, vpName, vp, outPath);
    if (result.httpStatus === 502 && attempt < 3) {
      console.error(`[QA] Retry ${item.id} (${vpName}) after transient 502 (attempt ${attempt})`);
      await sleep(1000);
      continue;
    }
    return result;
  }
}

async function captureViewportPageOnce(port, item, url, vpName, vp, outPath) {
  const res = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' });
  const target = await res.json();
  const cdp = new CDPClient(target.webSocketDebuggerUrl);
  await cdp.connect();

  let mainHttpStatus = null;
  let mainFrameId = null;
  const consoleErrors = [];
  const pageExceptions = [];

  try {
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    cdp.on('Runtime.consoleAPICalled', (p) => {
      if (p.type === 'error') {
        consoleErrors.push(p.args.map((a) => a.value ?? a.description ?? '').join(' '));
      }
    });
    cdp.on('Runtime.exceptionThrown', (p) => {
      pageExceptions.push(p.exceptionDetails?.text || 'exception');
    });
    cdp.on('Network.responseReceived', (p) => {
      if (p.type === 'Document' && (!mainFrameId || p.frameId === mainFrameId)) {
        if (p.response?.url?.startsWith(BASE_URL)) {
          mainHttpStatus = p.response.status;
        }
      }
    });

    await cdp.send('Emulation.setUserAgentOverride', { userAgent: vp.userAgent });
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.deviceScaleFactor,
      mobile: vp.mobile,
    });
    if (vp.mobile) {
      await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    }

    const loadPromise = cdp.waitForEvent('Page.loadEventFired', 35000);
    const nav = await cdp.send('Page.navigate', { url });
    mainFrameId = nav.frameId;
    await loadPromise;

    if (item.skipOn404 && mainHttpStatus === 404) {
      return { skipped404: true, httpStatus: 404 };
    }

    let drawerInfo = null;
    if (item.cartDrawer) {
      await cdp.eval(`(async () => { if (document.fonts && document.fonts.ready) await document.fonts.ready; })()`);
      await sleep(500);
      drawerInfo = await openCartDrawerFromPdp(cdp);
      // Scroll top behind dialog not needed; keep viewport crisp
    } else {
      await scrollAndWait(cdp);
    }

    const audit = await cdp.eval(`(${runDomAuditInPage.toString()})()`);

    let firstProductPath = null;
    if (item.id === '06_collection_all') {
      firstProductPath = await cdp.eval(`(() => {
        const links = Array.from(document.querySelectorAll('main a[href*="/products/"]'));
        for (const a of links) {
          const href = a.getAttribute('href');
          if (href && /^(\\/collections\\/[^/]+)?\\/products\\/[^?#]+/.test(href)) {
            const m = href.match(/(\\/products\\/[^?#]+)/);
            if (m) return m[1];
          }
        }
        return null;
      })()`);
    }

    let savedFile = null;
    let captureDims = null;
    let captureNote = null;

    const shouldCapture =
      vpName === 'desktop_1440' ||
      vpName === 'mobile_390' ||
      (vpName === 'desktop_1200' && audit.hasOverflow);

    if (shouldCapture && outPath) {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      if (item.fullPage === false) {
        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
        });
        fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
        savedFile = outPath;
        captureDims = { width: vp.width * vp.deviceScaleFactor, height: vp.height * vp.deviceScaleFactor };
      } else {
        const metrics = await cdp.send('Page.getLayoutMetrics');
        const contentHeight = Math.ceil(metrics.cssContentSize?.height || audit.docScrollHeight);
        // Guard against extreme canvas height (> 32000px physical pixels)
        let scale = 1;
        if (contentHeight * vp.deviceScaleFactor > 30000) {
          scale = Math.max(0.5, Math.floor((30000 / (contentHeight * vp.deviceScaleFactor)) * 100) / 100);
          captureNote = `超长页自动缩放 scale=${scale}`;
        }
        const shot = await cdp.send('Page.captureScreenshot', {
          format: 'png',
          fromSurface: true,
          captureBeyondViewport: true,
          clip: {
            x: 0,
            y: 0,
            width: vp.width,
            height: contentHeight,
            scale,
          },
        });
        fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
        savedFile = outPath;
        captureDims = {
          width: Math.round(vp.width * vp.deviceScaleFactor * scale),
          height: Math.round(contentHeight * vp.deviceScaleFactor * scale),
        };
      }
    }

    return {
      httpStatus: mainHttpStatus,
      audit,
      consoleErrors,
      pageExceptions,
      drawerInfo,
      firstProductPath,
      savedFile,
      captureDims,
      captureNote,
    };
  } finally {
    cdp.close();
    await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
  }
}

function fmtStatus(r, expect404) {
  if (!r) return '-';
  if (r.skipped404) return '404 (跳过)';
  const s = r.httpStatus ?? '?';
  if (expect404 && s === 404) return '404 (预期)';
  return String(s);
}

function fmtOverflow(vpResults) {
  const issues = [];
  for (const [k, label] of [
    ['desktop_1440', '1440'],
    ['desktop_1200', '1200'],
    ['mobile_390', '390'],
  ]) {
    const a = vpResults[k]?.audit;
    if (a?.hasOverflow) {
      const top = a.overflowOffenders?.[0]?.selector || 'unknown';
      issues.push(`${label}:+${a.overflowPx}px(${top})`);
    }
  }
  return issues.length ? `❌ ${issues.join('; ')}` : '✅ 0px (全三视口)';
}

function fmtBroken(vpResults) {
  const d = vpResults.desktop_1440?.audit;
  const m = vpResults.mobile_390?.audit;
  const broken = new Set();
  for (const a of [d, vpResults.desktop_1200?.audit, m]) {
    for (const b of a?.brokenImgs || []) broken.add(b.src);
  }
  const maxImgs = Math.max(d?.imgTotal || 0, m?.imgTotal || 0);
  if (broken.size > 0) return `❌ ${broken.size}/${maxImgs}`;
  return `✅ 0/${maxImgs}`;
}

function fmtRedlines(vpResults) {
  let stars = 0;
  let ratingPatterns = 0;
  let ratingDom = 0;
  let hyphens = 0;
  for (const k of ['desktop_1440', 'desktop_1200', 'mobile_390']) {
    const a = vpResults[k]?.audit;
    if (!a) continue;
    stars = Math.max(stars, a.filledStarsCount || 0);
    ratingPatterns = Math.max(ratingPatterns, (a.ratingNumberPatterns || []).length);
    ratingDom = Math.max(ratingDom, (a.ratingDomMatches || []).length);
    hyphens = Math.max(hyphens, (a.hyphenViolations || []).length);
  }
  const errs = [];
  if (stars > 0 || ratingPatterns > 0 || ratingDom > 0) {
    errs.push(`评分残留(★:${stars}/DOM:${ratingDom})`);
  }
  if (hyphens > 0) {
    errs.push(`断词:${hyphens}处`);
  }
  return errs.length ? `❌ ${errs.join(', ')}` : '✅ 0 评分 / 0 断词';
}

function fmtFonts(vpResults) {
  const a = vpResults.desktop_1440?.audit || vpResults.mobile_390?.audit;
  if (!a) return '-';
  if (a.hasPlayfair && a.hasDMSans) return '✅ Playfair + DM Sans';
  return `⚠️ ${a.loadedFamilies.join(', ') || '无'}`;
}

async function main() {
  fs.mkdirSync(path.join(OUT_ROOT, 'desktop_1440'), { recursive: true });
  fs.mkdirSync(path.join(OUT_ROOT, 'mobile_390'), { recursive: true });
  fs.mkdirSync(path.join(OUT_ROOT, 'overflow_1200'), { recursive: true });

  const { proc, port, userDataDir } = await launchChrome();
  const report = [];
  let discoveredPdpPath = null;
  let totalScreenshots = 0;
  let overflow1200Count = 0;

  try {
    for (const item of PAGES) {
      let targetPath = item.path;
      if (item.dynamicPdp || item.cartDrawer) {
        if (!discoveredPdpPath) {
          throw new Error('Failed to discover PDP URL from /collections/all');
        }
        targetPath = discoveredPdpPath;
      }

      const fullUrl = BASE_URL + targetPath;
      console.error(`[QA] ${item.id} -> ${targetPath}`);

      const vpResults = {};
      let skipped = false;

      for (const vpName of ['desktop_1440', 'desktop_1200', 'mobile_390']) {
        const vp = VIEWPORTS[vpName];
        let outPath = null;
        if (vpName === 'desktop_1440') outPath = path.join(OUT_ROOT, 'desktop_1440', `${item.id}_desktop_1440.png`);
        else if (vpName === 'mobile_390') outPath = path.join(OUT_ROOT, 'mobile_390', `${item.id}_mobile_390.png`);
        else if (vpName === 'desktop_1200') outPath = path.join(OUT_ROOT, 'overflow_1200', `${item.id}_1200.png`);

        const r = await captureViewportPage(port, item, fullUrl, vpName, vp, outPath);
        vpResults[vpName] = r;

        if (r.skipped404) {
          skipped = true;
          break;
        }
        if (r.firstProductPath && !discoveredPdpPath) {
          discoveredPdpPath = r.firstProductPath;
          console.error(`[QA] Discovered PDP: ${discoveredPdpPath}`);
        }
        if (r.savedFile) {
          totalScreenshots++;
          if (vpName === 'desktop_1200') overflow1200Count++;
        }
      }

      report.push({
        id: item.id,
        group: item.group,
        path: targetPath,
        expect404: !!item.expect404,
        fullPage: item.fullPage !== false,
        skipped,
        vpResults,
      });
    }
  } finally {
    proc.kill();
    await sleep(300);
    fs.rmSync(userDataDir, { recursive: true, force: true });
  }

  // Write raw JSON for detailed inspection
  fs.writeFileSync(path.join(OUT_ROOT, 'qa-audit-raw.json'), JSON.stringify(report, null, 2), 'utf8');

  // Build Markdown Summary
  const lines = [];
  lines.push('# WANTORI® 全站视觉验收截图与 DOM 红线巡检汇总（本地同步实图版）');
  lines.push('');
  lines.push(`- **采集来源**：\`${BASE_URL}\`（已从线上主题 \`#190540775491\` 拉取同步全站 JSON 图片配置，本地免密实时渲染）`);
  lines.push(`- **采集时间**：${new Date().toISOString()}`);
  lines.push(`- **截图统计**：共 **${totalScreenshots}** 张（\`desktop_1440/\` ${report.filter((r) => r.vpResults.desktop_1440?.savedFile).length} 张 + \`mobile_390/\` ${report.filter((r) => r.vpResults.mobile_390?.savedFile).length} 张 + \`overflow_1200/\` ${overflow1200Count} 张）`);
  lines.push(`- **自动抓取 PDP 链接**：\`${discoveredPdpPath}\``);
  lines.push('');
  lines.push('## 全站 21 项页面巡检汇总表');
  lines.push('');
  lines.push('| 编号 | 分组 | 路由 | HTTP 状态 | 横向溢出（1440 / 1200 / 390） | 破图检测 | 红线扫描（星级/断词） | 字体渲染 | 备注（尺寸/控制台报错） |');
  lines.push('| :--- | :--- | :--- | :---: | :--- | :---: | :--- | :--- | :--- |');

  for (const r of report) {
    const httpStr = fmtStatus(r.vpResults.desktop_1440, r.expect404);
    if (r.skipped) {
      lines.push(`| \`${r.id}\` | ${r.group} | \`${r.path}\` | ${httpStr} | - | - | - | - | 返回 404 已跳过 |`);
      continue;
    }
    const ovStr = fmtOverflow(r.vpResults);
    const imgStr = fmtBroken(r.vpResults);
    const redStr = fmtRedlines(r.vpResults);
    const fontStr = fmtFonts(r.vpResults);
    const notes = [];
    const dDim = r.vpResults.desktop_1440?.captureDims;
    const mDim = r.vpResults.mobile_390?.captureDims;
    if (dDim && mDim) {
      notes.push(`1440:${dDim.width}×${dDim.height} / 390:${mDim.width}×${mDim.height}`);
    }
    if (r.vpResults.desktop_1440?.captureNote) notes.push(`1440:${r.vpResults.desktop_1440.captureNote}`);
    if (r.vpResults.mobile_390?.captureNote) notes.push(`390:${r.vpResults.mobile_390.captureNote}`);
    if (r.id === '09_cart_drawer') {
      const dOpen = r.vpResults.desktop_1440?.drawerInfo?.drawerState?.open;
      const mOpen = r.vpResults.mobile_390?.drawerInfo?.drawerState?.open;
      notes.push(`抽屉展开: 1440=${dOpen ? '是' : '否'}/390=${mOpen ? '是' : '否'}`);
    }
    const errCount =
      (r.vpResults.desktop_1440?.consoleErrors?.length || 0) +
      (r.vpResults.desktop_1200?.consoleErrors?.length || 0) +
      (r.vpResults.mobile_390?.consoleErrors?.length || 0) +
      (r.vpResults.desktop_1440?.pageExceptions?.length || 0) +
      (r.vpResults.desktop_1200?.pageExceptions?.length || 0) +
      (r.vpResults.mobile_390?.pageExceptions?.length || 0);
    if (errCount > 0) notes.push(`控制台错误:${errCount}`);
    else notes.push('JS 0报错');

    lines.push(
      `| \`${r.id}\` | ${r.group} | \`${r.path}\` | ${httpStr} | ${ovStr} | ${imgStr} | ${redStr} | ${fontStr} | ${notes.join('；')} |`
    );
  }

  // Detail section for any anomalies
  const anomalies = [];
  for (const r of report) {
    if (r.skipped) continue;
    for (const vpName of ['desktop_1440', 'desktop_1200', 'mobile_390']) {
      const vr = r.vpResults[vpName];
      const a = vr?.audit;
      if (!a) continue;
      if (a.hasOverflow) {
        anomalies.push(`- **[横向溢出]** \`${r.id}\` (${vpName}): +${a.overflowPx}px — ${a.overflowOffenders.map((o) => `\`${o.selector}\`(+${o.rightOverflowPx}px)`).join(', ')}`);
      }
      if (a.brokenCount > 0) {
        anomalies.push(`- **[破图]** \`${r.id}\` (${vpName}): ${a.brokenImgs.map((b) => `\`${b.src}\``).join(', ')}`);
      }
      if (a.filledStarsCount > 0 || a.ratingNumberPatterns.length > 0 || a.ratingDomMatches.length > 0) {
        anomalies.push(`- **[星级/评分红线]** \`${r.id}\` (${vpName}): ★=${a.filledStarsCount}, patterns=${JSON.stringify(a.ratingNumberPatterns)}, dom=${JSON.stringify(a.ratingDomMatches)}`);
      }
      if (a.hyphenViolations.length > 0) {
        anomalies.push(`- **[标题断词红线]** \`${r.id}\` (${vpName}): ${JSON.stringify(a.hyphenViolations)}`);
      }
      if ((vr.consoleErrors?.length || 0) > 0 || (vr.pageExceptions?.length || 0) > 0) {
        anomalies.push(`- **[控制台报错]** \`${r.id}\` (${vpName}): ${JSON.stringify([...(vr.consoleErrors || []), ...(vr.pageExceptions || [])])}`);
      }
    }
  }

  lines.push('');
  lines.push('## 异常与控制台详情');
  lines.push('');
  if (anomalies.length === 0) {
    lines.push('全站 21 项页面在 `1440px`、`1200px`、`390px` 三个视口下均 **0 横向溢出、0 破图、0 星级评分残留、0 大标题 `hyphens: auto` 断词、0 JS 控制台报错**。');
  } else {
    lines.push(...anomalies);
  }
  lines.push('');

  const summaryPath = path.join(OUT_ROOT, 'qa-audit-summary.md');
  fs.writeFileSync(summaryPath, lines.join('\n'), 'utf8');

  console.log(
    JSON.stringify(
      {
        summaryPath,
        totalScreenshots,
        overflow1200Count,
        discoveredPdpPath,
        anomaliesCount: anomalies.length,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
