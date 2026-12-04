const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const { copyFile, lstat, mkdir, readdir, rename, rmdir, unlink, writeFile } = require('node:fs/promises');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const sizes = [
  { name: 'desktop', width: 780, height: 420 },
  { name: 'mobile', width: 360, height: 960 },
  { width: 140, height: 900 },
  { width: 780, height: 420 },
];

// This function runs inside the page and can also be evaluated in another browser.
function checkPage(width) {
  function expect(condition, message) {
    if (!condition) throw new Error(message);
  }
  const samples = [...document.querySelectorAll('svg.sample')];
  expect(samples.length === 3, 'Expected three drawings');
  for (const svg of samples) {
    const box = svg.viewBox.baseVal;
    const physicalWidth = svg.getBoundingClientRect().width;
    expect(physicalWidth > 0, 'Invisible drawing');
    const labels = svg.querySelectorAll('text');
    expect(labels.length === 2, 'Expected both labels');
    for (const label of labels) {
      const bounds = label.getBBox();
      expect(bounds.x >= 0 && bounds.x + bounds.width <= box.width, 'Label outside drawing');
    }
    expect(Math.abs(box.width - Math.max(128, physicalWidth)) < 1, 'Stale drawing width');
  }
  const count = selector => document.querySelectorAll(selector).length;
  expect(count('[data-type="coil"] .filament') === 1, 'Expected one continuous filament');
  for (const type of ['molded', 'metal']) {
    expect(count(`[data-type="${type}"] .tooth`) === 7, `Expected seven ${type} teeth`);
  }
  const rows = new Set([...document.querySelectorAll('figure')].map(figure =>
    Math.round(figure.getBoundingClientRect().top)));
  expect(window.innerWidth === width, 'Unexpected viewport width');
  expect(rows.size === (width <= 680 ? 3 : 1), 'Unexpected figure layout');
  expect(document.documentElement.scrollWidth <= width, 'Page overflows horizontally');
  return `${width}px: three drawings, one filament, seven molded teeth, seven metal teeth, ${rows.size} layout row(s)`;
}

async function saveScreenshots(directory, images) {
  await mkdir(directory, { recursive: true });
  if (!(await lstat(directory)).isDirectory()) throw new Error('Expected a screenshot directory');
  const staging = path.join(directory, '.screenshot-update');
  await mkdir(staging); // Only one writer may replace this pair at a time.
  const backups = new Set();
  const installed = [];
  let failure;
  try {
    for (const { name, png } of images) {
      await writeFile(path.join(staging, name), png);
      const target = path.join(directory, name + '.png');
      try {
        const info = await lstat(target);
        if (!info.isFile()) throw new Error('Expected a regular screenshot file: ' + name + '.png');
        await copyFile(target, path.join(staging, name + '.old'));
        backups.add(name);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
    for (const { name } of images) {
      await rename(path.join(staging, name), path.join(directory, name + '.png'));
      installed.push(name);
    }
  } catch (error) {
    failure = error;
    for (const name of installed) {
      const target = path.join(directory, name + '.png');
      if (backups.has(name)) await rename(path.join(staging, name + '.old'), target);
      else await unlink(target);
    }
  }
  // If restoration itself failed, leave the backups in place.
  for (const file of await readdir(staging)) await unlink(path.join(staging, file));
  await rmdir(staging);
  if (failure) throw failure;
}

async function checkChromiumPage(page, url, screenshotDirectory) {
  const errors = [];
  const images = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const { name, width, height } of sizes) {
    await page.setViewportSize({ width, height });
    if (page.url() !== url) await page.goto(url);
    // Allow layout and ResizeObserver delivery before checking the resized page.
    await page.evaluate(() => new Promise(done =>
      requestAnimationFrame(() => requestAnimationFrame(() => done()))));

    const result = await page.evaluate(checkPage, width);
    if (screenshotDirectory && name) {
      images.push({ name, png: await page.screenshot({ fullPage: true }) });
    }
    console.log(result);
  }
  assert.deepEqual(errors, []);
  if (screenshotDirectory) await saveScreenshots(screenshotDirectory, images);
}

async function check(args) {
  if (args.length > 1 || (args.length === 1 && args[0] !== '--screenshots')) {
    throw new Error('Usage: node tests/check-zipper.cjs [--screenshots]');
  }
  const save = args.length === 1;
  let browser;
  try {
    const { chromium } = require('playwright');
    browser = await chromium.launch();
  } catch (error) {
    if (save || process.platform !== 'darwin') throw error;
    console.warn('Chromium unavailable. Running the drawing checks in system WebKit.');
    const run = spawnSync('/usr/bin/osascript', [
      '-l', 'JavaScript', path.join(__dirname, 'check-webkit.js'),
      path.join(root, 'index.html'), checkPage.toString(), JSON.stringify(sizes),
    ], { stdio: 'inherit', timeout: 30000 });
    if (run.error) throw run.error;
    if (run.status !== 0) throw new Error('WebKit drawing check failed');
    return;
  }
  try {
    const page = await browser.newPage({ offline: true });
    const url = pathToFileURL(path.join(root, 'index.html')).href;
    await checkChromiumPage(page, url, save ? path.join(root, 'screenshots') : undefined);
  } finally {
    await browser.close();
  }
}

module.exports = checkPage;
module.exports.checkChromiumPage = checkChromiumPage;
if (require.main === module) {
  check(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
