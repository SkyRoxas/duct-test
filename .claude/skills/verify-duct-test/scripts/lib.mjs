import { createRequire } from 'node:module';
import { mkdirSync, appendFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const TOOL_DIR = process.env.VERIFY_TOOLS || `${process.env.HOME}/.cache/verify-duct-test`;
const { chromium } = require(`${TOOL_DIR}/node_modules/playwright-core`);

export const REPO = resolve(new URL('../../../..', import.meta.url).pathname);
export const PORT = process.env.PORT || '8000';
export const BASE_URL = `http://127.0.0.1:${PORT}`;

export function runDir(name) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dir = join(REPO, 'tmp', 'verify-duct-test', `${stamp}-${name}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

const VIEWPORT = { width: 1280, height: 900 };
const VIDEO_FILE = 'journey.webm';
// 錄影時每個動作後停一下，看影片的人才來得及看清楚。
const CAPTION_PAUSE_MS = 1200;
const FOCUS_PAUSE_MS = 1000;
const END_PAUSE_MS = 1500;
const CLICK_PAUSE_MS = 300;
const CURSOR_STEPS = 20;
const FOCUS_TIMEOUT_MS = 5000;
// 截圖不要游標和字幕，只留聚焦框。
const SCREENSHOT_STYLE = '#__verify-cursor,#__verify-caption{display:none!important}';

// 這個函式會被送進瀏覽器，在每個頁面載入時執行，所以不能用到外面的變數。
// 它在頁面最上層放三個元素：聚焦框、字幕、假游標。全部不擋點擊，也不會出現在 ARIA snapshot。
function installOverlay({ cursor }) {
  if (window.__verify) return;
  const state = { caption: '', focusEl: null, mounted: false };
  const css = `
    #__verify-focus{position:fixed;border:4px solid #ff2d55;border-radius:6px;box-shadow:0 0 0 9999px rgba(0,0,0,.2);pointer-events:none;z-index:2147483645;display:none}
    #__verify-caption{position:fixed;left:50%;bottom:72px;transform:translateX(-50%);max-width:80%;padding:10px 18px;border-radius:8px;background:rgba(0,0,0,.8);color:#fff;font:600 20px/1.4 -apple-system,"PingFang TC","Noto Sans TC",sans-serif;text-align:center;pointer-events:none;z-index:2147483646;display:none}
    #__verify-cursor{position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(255,45,85,.35);border:2px solid #ff2d55;pointer-events:none;z-index:2147483647;display:none;transition:transform .1s,background .1s}
    #__verify-cursor.down{transform:scale(.6);background:rgba(255,45,85,.8)}`;
  const el = (id) => document.getElementById(id);

  const drawCaption = () => {
    const c = el('__verify-caption');
    if (!c) return;
    c.textContent = state.caption;
    c.style.display = state.caption ? 'block' : 'none';
  };
  const drawFocus = () => {
    const f = el('__verify-focus');
    if (!f) return;
    const target = state.focusEl;
    if (!target || !target.isConnected) {
      f.style.display = 'none';
      return;
    }
    const r = target.getBoundingClientRect();
    const pad = 6;
    Object.assign(f.style, {
      display: 'block',
      left: `${r.left - pad}px`,
      top: `${r.top - pad}px`,
      width: `${r.width + pad * 2}px`,
      height: `${r.height + pad * 2}px`,
    });
  };
  const moveCursor = (x, y) => {
    const c = el('__verify-cursor');
    if (!cursor || !c) return;
    c.style.display = 'block';
    c.style.left = `${x}px`;
    c.style.top = `${y}px`;
  };

  const mount = () => {
    if (state.mounted) return;
    state.mounted = true;
    const root = document.createElement('div');
    root.id = '__verify-overlay';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `<style>${css}</style><div id="__verify-focus"></div><div id="__verify-caption"></div><div id="__verify-cursor"></div>`;
    document.documentElement.appendChild(root);
    drawCaption();
    // 頁面捲動或版面改變時，聚焦框要跟著元素走。
    const loop = () => {
      drawFocus();
      requestAnimationFrame(loop);
    };
    loop();
  };

  document.addEventListener('mousemove', (e) => moveCursor(e.clientX, e.clientY), true);
  document.addEventListener('mousedown', () => el('__verify-cursor')?.classList.add('down'), true);
  document.addEventListener('mouseup', () => el('__verify-cursor')?.classList.remove('down'), true);

  window.__verify = {
    caption(text) {
      state.caption = text || '';
      drawCaption();
    },
    focus(target) {
      state.focusEl = target || null;
      drawFocus();
    },
    cursorAt(x, y) {
      moveCursor(x, y);
    },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
}

// login() 這類共用函式用它拿到同一個 session 的 caption、click、fill。
const ACTIONS = new WeakMap();

export async function start(name, {
  headed = !!process.env.HEADED,
  recordVideo = !!process.env.RECORD_VIDEO,
} = {}) {
  const dir = runDir(name);
  const browser = await chromium.launch({ channel: 'chrome', headless: !headed });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    locale: 'zh-TW',
    viewport: VIEWPORT,
    // 設 RECORD_VIDEO=1 時錄下整段操作。影片要等 context 關掉才會寫完。
    ...(recordVideo ? { recordVideo: { dir, size: VIEWPORT } } : {}),
  });
  // 只有錄影時才顯示假游標。headless 的 Chrome 沒有真的游標，影片裡看不到滑鼠。
  await context.addInitScript(installOverlay, { cursor: recordVideo });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));
  page.on('pageerror', (e) => consoleErrors.push(String(e)));

  // 換頁後頁面裡的狀態會不見，所以字幕和游標位置記在這裡，載入後再畫回去。
  let currentCaption = '';
  let mouse = null;
  page.on('domcontentloaded', () => {
    page.evaluate(({ text, at }) => {
      window.__verify?.caption(text);
      if (at) window.__verify?.cursorAt(at.x, at.y);
    }, { text: currentCaption, at: mouse }).catch(() => {});
  });

  const log = (step, extra = {}) => {
    const line = { t: new Date().toISOString(), step, url: page.url(), ...extra };
    appendFileSync(join(dir, 'log.jsonl'), `${JSON.stringify(line)}\n`);
    console.log(`[${step}] ${page.url()}`);
  };

  // 在畫面下方顯示這一步在做什麼。只出現在影片，截圖不會有。
  const caption = async (text) => {
    currentCaption = text;
    await page.evaluate((t) => window.__verify?.caption(t), text).catch(() => {});
    log(`caption:${text}`);
    if (recordVideo) await page.waitForTimeout(CAPTION_PAUSE_MS);
  };

  // 用框線框住這次要驗證的元素，影片和截圖都看得到。傳 null 就拿掉框線。
  const focus = async (locator) => {
    if (!locator) {
      await page.evaluate(() => window.__verify?.focus(null)).catch(() => {});
      return;
    }
    // 同一段文字常常有隱藏的副本，只框看得到的那個。
    const target = locator.filter({ visible: true }).first();
    // 框線只是輔助。框不到就記下來繼續跑，不讓驗證因為它失敗。
    try {
      await target.scrollIntoViewIfNeeded({ timeout: FOCUS_TIMEOUT_MS });
      await target.evaluate((node) => window.__verify?.focus(node), null, { timeout: FOCUS_TIMEOUT_MS });
      if (recordVideo) await page.waitForTimeout(FOCUS_PAUSE_MS);
    } catch (e) {
      log('focus-missed', { message: String(e?.message || e).split('\n')[0] });
    }
  };

  // 錄影時讓游標慢慢移到元素上，影片才看得出要點哪裡。
  const pointAt = async (locator) => {
    const target = locator.filter({ visible: true }).first();
    await target.scrollIntoViewIfNeeded();
    if (!recordVideo) return target;
    const box = await target.boundingBox();
    if (box) {
      const to = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      await page.mouse.move(to.x, to.y, { steps: mouse ? CURSOR_STEPS : 1 });
      mouse = to;
      await page.waitForTimeout(CLICK_PAUSE_MS);
    }
    return target;
  };

  const click = async (locator) => {
    const target = await pointAt(locator);
    await target.click();
  };

  const fill = async (locator, value) => {
    const target = await pointAt(locator);
    await target.click();
    await target.fill(value);
  };

  const proof = async (label) => {
    await page.screenshot({ path: join(dir, `${label}.png`), fullPage: false, style: SCREENSHOT_STYLE });
    const aria = await page.locator('body').ariaSnapshot().catch((e) => `ariaSnapshot failed: ${e}`);
    writeFileSync(join(dir, `${label}.aria.txt`), aria);
    log(`proof:${label}`);
  };

  const finish = async (ok) => {
    writeFileSync(join(dir, 'console-errors.txt'), consoleErrors.join('\n'));
    // 讓影片停在最後的畫面一下，不然最後一步會來不及錄進去。
    if (recordVideo) await page.waitForTimeout(END_PAUSE_MS).catch(() => {});
    await context.close();
    const video = page.video();
    if (video) {
      // Playwright 用亂數當檔名，這裡改成固定的名字，方便找。
      await video.saveAs(join(dir, VIDEO_FILE));
      await video.delete();
      log(`video:${VIDEO_FILE}`);
    }
    await browser.close();
    console.log(`${ok ? 'PASS' : 'FAIL'} evidence: ${dir}`);
    process.exitCode = ok ? 0 : 1;
  };

  const session = { browser, context, page, dir, log, proof, finish, caption, focus, click, fill };
  ACTIONS.set(page, session);
  return session;
}

export function expect(cond, message) {
  if (!cond) throw new Error(`expectation failed: ${message}`);
}

export async function run(name, body) {
  const s = await start(name);
  try {
    await body(s);
    await s.finish(true);
  } catch (e) {
    s.log('error', { message: String(e?.message || e) });
    await s.proof('failure').catch(() => {});
    console.error(e);
    await s.finish(false);
  }
}
