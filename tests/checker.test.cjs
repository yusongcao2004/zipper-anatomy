const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdir, mkdtemp, readdir, readFile, rmdir, symlink, unlink, writeFile } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { checkChromiumPage } = require('./check-zipper.cjs');

test('a misspelled screenshot option reports usage and fails', () => {
  const script = path.join(__dirname, 'check-zipper.cjs');
  const run = spawnSync(process.execPath, [script, '--screenshot'], { encoding: 'utf8' });
  assert.ifError(run.error);
  assert.equal(run.status, 1);
  assert.match(run.stderr, /Usage: .*\[--screenshots\]/);
  assert.equal(run.stdout, '');
});

test('failed checks or invalid screenshot destinations preserve the originals', async t => {
  const directory = await mkdtemp(path.join(tmpdir(), 'zipper screenshots '));
  t.after(async () => {
    for (const name of await readdir(directory)) await unlink(path.join(directory, name));
    await rmdir(directory);
  });
  const desktop = path.join(directory, 'desktop.png');
  const mobile = path.join(directory, 'mobile.png');
  await writeFile(desktop, 'old desktop');
  await writeFile(mobile, 'old mobile');

  const url = 'file:///index.html';
  let width;
  let failMobile = true;
  const page = {
    on() {},
    url: () => url,
    setViewportSize(size) { width = size.width; },
    evaluate(_script, checkedWidth) {
      if (failMobile && checkedWidth === 360) throw new Error('Mobile check failed');
      return checkedWidth && `${checkedWidth}px`;
    },
    async screenshot({ path: destination }) {
      const bytes = Buffer.from(`capture at ${width}`);
      if (destination) await writeFile(destination, bytes);
      return bytes;
    },
  };

  await assert.rejects(checkChromiumPage(page, url, directory), /Mobile check failed/);
  assert.equal(await readFile(desktop, 'utf8'), 'old desktop');
  assert.equal(await readFile(mobile, 'utf8'), 'old mobile');

  failMobile = false;
  await unlink(mobile);
  await mkdir(mobile);
  try {
    await assert.rejects(checkChromiumPage(page, url, directory));
    assert.equal(await readFile(desktop, 'utf8'), 'old desktop');
    assert.deepEqual(await readdir(mobile), []);
  } finally {
    await rmdir(mobile);
  }

  await writeFile(mobile, 'old mobile');
  const alias = path.join(directory, 'linked-output');
  await symlink(directory, alias, 'junction');
  try {
    await assert.rejects(checkChromiumPage(page, url, alias), /Expected a screenshot directory/);
    assert.equal(await readFile(desktop, 'utf8'), 'old desktop');
    assert.equal(await readFile(mobile, 'utf8'), 'old mobile');
  } finally {
    await unlink(alias);
  }
  await checkChromiumPage(page, url, directory);
  assert.equal(await readFile(desktop, 'utf8'), 'capture at 780');
  assert.equal(await readFile(mobile, 'utf8'), 'capture at 360');
  assert.deepEqual((await readdir(directory)).sort(), ['desktop.png', 'mobile.png']);
});
