// Run by osascript on macOS when Chromium is unavailable.
ObjC.import('AppKit');
ObjC.import('WebKit');

// Attach the error listeners before the page's inline drawing script runs.
ObjC.registerSubclass({
  name: 'DrawingFrameDelegate',
  methods: {
    'webView:didClearWindowObject:forFrame:': {
      types: ['void', ['id', 'id', 'id']],
      implementation(web, windowObject, frame) {
        windowObject.evaluateWebScript(`
          window.drawingErrors = [];
          addEventListener('error', event => drawingErrors.push(event.message));
          addEventListener('unhandledrejection', event => drawingErrors.push(String(event.reason)));`);
      },
    },
  },
});

function run([file, check, sizes]) {
  const viewports = JSON.parse(sizes);
  const first = viewports[0];
  $.NSApplication.sharedApplication.setActivationPolicy($.NSApplicationActivationPolicyProhibited);
  const web = $.WebView.alloc.initWithFrameFrameNameGroupName(
    $.NSMakeRect(0, 0, first.width, first.height), '', '');
  const delegate = $.DrawingFrameDelegate.alloc.init;
  web.setFrameLoadDelegate(delegate);
  web.setShouldUpdateWhileOffscreen(true);
  const evaluate = script => ObjC.unwrap(web.stringByEvaluatingJavaScriptFromString(script));

  const url = $.NSURL.fileURLWithPath(file);
  const bytes = $.NSData.dataWithContentsOfURL(url);
  if (bytes.isNil()) throw new Error('Cannot read the local drawing page');
  web.mainFrame.loadDataMIMETypeTextEncodingNameBaseURL(bytes, 'text/html', 'utf-8', url);
  for (const { width, height } of viewports) {
    web.setFrameSize($.NSMakeSize(width, height));
    const script = `(() => { try { return JSON.stringify({ ok: (${check})(${width}) }) }
      catch (error) { return JSON.stringify({ error: error.message }) } })()`;
    const deadline = Date.now() + 5000;
    let report;
    do {
      $.NSRunLoop.currentRunLoop.runUntilDate($.NSDate.dateWithTimeIntervalSinceNow(0.02));
      const errors = JSON.parse(evaluate('JSON.stringify(window.drawingErrors || [])') || '[]');
      if (errors.length) throw new Error(errors.join('\n'));
      const result = evaluate(script);
      report = result ? JSON.parse(result) : {};
    } while (!report.ok && Date.now() < deadline);
    if (!report.ok) throw new Error(`${width}px: ${report.error || 'Page did not load'}`);
    console.log(report.ok);
  }
}
