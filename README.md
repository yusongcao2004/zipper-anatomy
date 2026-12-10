# Zipper anatomy

English · [简体中文](README.zh-CN.md) · [Deutsch](README.de.md)

I drew one edge of three zippers to show how a continuous coil differs from separate teeth. I kept the labels in Chinese so I can match the drawings to the terms in product descriptions.

## Open the page

I open `index.html` directly in a browser with JavaScript enabled. The file contains all three drawings and works offline. On a wide screen I see them side by side. On a narrow screen I read them from top to bottom.

## Read one example

In **螺旋齿** (coil), I can trace the green line for two turns and stay on one strand. In **注塑树脂齿** (molded plastic), I have to cross a gap to reach the next tooth. In **金属齿** (metal), I can see where each tooth grips the tape.

I drew flat, simplified outlines. The other half of the zipper and the slider are outside the picture, so it cannot show how the two sides mesh or predict which zipper will last longer.

[Desktop view](screenshots/desktop.png) · [Narrow view](screenshots/mobile.png)

## Check the drawings

I ran these checks from the repository directory with Node.js 24. The browser check uses Playwright and its matching Chromium when available. On macOS it can also use the system's WebKit. On other platforms it needs the `playwright` package and its Chromium installation.

```sh
node tests/check-zipper.cjs
node --test tests/checker.test.cjs
```

I check the labels, filament, teeth and layout while resizing the same page from 780 to 360 to 140 pixels and back to 780. The second command tests how the checker handles a misspelled option and an interrupted screenshot update. When I use the optional `--screenshots` flag, the checker requires Playwright and Chromium.
