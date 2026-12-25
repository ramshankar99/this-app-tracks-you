// Plays the web version and makes the store images. See store/README.md for how to run it.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const load = () => {
  for (const name of ['playwright-core', 'playwright']) {
    try {
      return { name, ...require(name) };
    } catch {}
  }
  throw new Error('Run "npm install --no-save playwright-core" first.');
};

const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'out');
// So the opening screen names a phone, as it does in the real app.
const PHONES = {
  'app-store': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  'google-play': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36',
};
const SIZES = { 'app-store': [1320, 2868], 'google-play': [1080, 1920] };
const EYE = `<svg viewBox="0 0 100 64"><path d="M0 32Q50-32 100 32Q50 96 0 32Z" fill="#E4FF1A"/><circle cx="50" cy="32" r="17" fill="#0B0C0A"/></svg>`;

function serve(dir) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
  const server = http.createServer((req, res) => {
    let file = path.join(dir, path.normalize(decodeURIComponent(req.url.split('?')[0])));
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dir, 'index.html');
    res.setHeader('content-type', types[path.extname(file)] ?? 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/** Plays the app once and returns [caption, picture] pairs, in store order. */
async function play(browser, url, viewport, userAgent) {
  const context = await browser.newContext({ viewport, userAgent, deviceScaleFactor: 3, locale: 'en-GB', timezoneId: 'Europe/London', reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.clock.install({ time: new Date('2027-01-14T19:30:00Z') }); // the same evening every time
  await page.goto(url);
  const button = (name) => page.getByRole('button', { name }).filter({ visible: true }).first();
  const pause = (ms = 450) => page.waitForTimeout(ms);
  const shot = async (caption) => [caption, await page.screenshot()];
  const okay = async () => {
    await pause(200);
    while (await button('Okay').isVisible()) {
      await pause(350); // a chip ignores taps when it has just opened
      await button('Okay').click();
      await pause(100);
    }
    await pause(400);
  };
  const tap = async (...names) => {
    for (const name of names) {
      await button(name).click();
      await okay();
    }
  };
  const open = async (name) => {
    await button(name).click();
    await pause();
  };

  await button('Try all seven').waitFor();
  await pause(300);
  const noticed = await shot('It notices before you do anything');
  await open('Try all seven');
  await open(/^Joinish/);
  await okay();
  await page.getByLabel('First name').fill('Sam');
  await tap('Next', '25–39', 'Continue with');

  await open('All apps');
  await open(/^Mapish/);
  const map = await shot('Four taps reveal your whole week');
  await tap(/^Office Park$/, /^Gym$/, /^Hill Houses$/, /^Park$/);
  await open('Next: Buyish');
  await tap(/^City/, 'Dog bed', 'Buy now');
  await open('All apps');

  await open(/^Snapish/);
  await tap('Only the ones');
  for (const photo of ['Dog walk', 'Workout', 'Sunset']) await page.getByRole('checkbox', { name: photo }).click();
  const photos = await shot('Photos say more than the picture');
  await tap('Share these', 'Friends');
  const knows = await shot('Small answers add up');
  await open('See my profile');
  await pause(2500);
  const profile = await shot('Meet the copy apps make of you');

  await open('Who wants this?');
  const who = await shot('See what it is used for');
  await context.close();
  return [profile, noticed, map, photos, knows, who];
}

async function render(browser, [width, height], html, file) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>*{margin:0;box-sizing:border-box}body{width:${width}px;height:${height}px;overflow:hidden;background:#0B0C0A;color:#F4F5EF;font-family:-apple-system,Inter,"Helvetica Neue",Arial,sans-serif;font-weight:800}</style>${html}`);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.screenshot({ path: file });
  await page.close();
}

async function main() {
  const { name, chromium } = load();
  const web = fs.mkdtempSync(path.join(os.tmpdir(), 'store-web-'));
  execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', web], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
  const server = await serve(web);
  const browser = await chromium.launch(name === 'playwright-core' ? { channel: 'chrome' } : {});
  try {
    fs.rmSync(OUT, { recursive: true, force: true });
    await Promise.all(Object.entries(SIZES).map(async ([store, size]) => {
      const [w, h] = size;
      const bar = Math.round(h * 0.17); // room for the caption
      const inner = Math.round(w * 0.86);
      const view = { width: 390, height: Math.round((390 * (h - bar)) / inner) };
      const shots = await play(browser, `http://127.0.0.1:${server.address().port}/`, view, PHONES[store]);
      fs.mkdirSync(path.join(OUT, store), { recursive: true });
      for (const [i, [caption, png]] of shots.entries()) {
        await render(browser, size, `
          <div style="height:${bar}px;display:flex;align-items:center;justify-content:center;text-align:center;text-wrap:balance;padding:0 ${w * 0.08}px;font-size:${w * 0.07}px;line-height:1.12;letter-spacing:-.02em">${caption}</div>
          <img src="data:image/png;base64,${png.toString('base64')}" style="display:block;margin:0 auto;width:${inner}px;border-radius:${w * 0.06}px ${w * 0.06}px 0 0;border:${w * 0.004}px solid #3A3D36;border-bottom:0">`,
        path.join(OUT, store, `${i + 1}.png`));
      }
    }));
    const assets = path.join(__dirname, 'assets');
    fs.mkdirSync(assets, { recursive: true });
    await render(browser, [512, 512], `<div style="width:512px;height:512px;display:grid;place-items:center"><div style="width:320px">${EYE}</div></div>`, path.join(assets, 'play-icon.png'));
    await render(browser, [1024, 500], `<div style="height:500px;display:flex;align-items:center;gap:56px;padding:0 80px"><div style="width:300px;flex:none">${EYE}</div><div><div style="font-size:72px;line-height:1.05;letter-spacing:-.03em">This app tracks&nbsp;you.</div><div style="font-size:32px;font-weight:500;color:#E4FF1A;margin-top:18px">Not really. But others could.</div></div></div>`, path.join(assets, 'feature-graphic.png'));
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(web, { recursive: true, force: true });
  }
  console.log(`Store images are in ${path.relative(ROOT, OUT)} and store/assets.`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
