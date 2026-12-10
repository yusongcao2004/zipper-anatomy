# Zipper anatomy

[English](README.md) · 简体中文 · [Deutsch](README.de.md)

我画了三种拉链各自的一侧链边，用来展示连续的螺旋线圈和分开的链齿有什么不同。标签我保留了中文，这样可以把图和商品描述里的术语对上。

## 打开页面

我在启用了 JavaScript 的浏览器里直接打开 `index.html`。这个文件包含全部三幅图，可以离线使用。在宽屏上三幅图并排显示。在窄屏上我从上往下看。

## 读一个例子

在 **螺旋齿**（coil）里，我可以沿着绿线追两圈，始终停留在同一根线上。在 **注塑树脂齿**（molded plastic）里，我必须跨过一个间隙才能到下一个齿。在 **金属齿**（metal）里，我能看到每个齿咬住布带的位置。

我画的是扁平、简化的轮廓。拉链的另一半和拉头不在图里，所以它无法展示两侧如何啮合，也无法预测哪种拉链更耐用。

[Desktop view](screenshots/desktop.png) · [Narrow view](screenshots/mobile.png)

## 检查图形

我在仓库目录下用 Node.js 24 运行了这些检查。浏览器检查在可用时使用 Playwright 及其配套的 Chromium。在 macOS 上它也可以使用系统的 WebKit。在其他平台上它需要 `playwright` 包和对应的 Chromium 安装。

```sh
node tests/check-zipper.cjs
node --test tests/checker.test.cjs
```

我把同一个页面从 780 像素缩到 360、再到 140 像素，再放回 780，过程中检查标签、线圈、链齿和布局。第二条命令测试检查器如何处理拼错的选项和被中断的截图更新。使用可选的 `--screenshots` 参数时，检查器需要 Playwright 和 Chromium。
