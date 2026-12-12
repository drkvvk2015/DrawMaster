const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("guided canvas uses the NodeList helper for all tool buttons", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /\$\$\(["']\[data-tool\]["']\)\.forEach/);
  assert.doesNotMatch(app, /(?<!\$)\$\(["']\[data-tool\]["']\)\.forEach/);
});

test("guided canvas uses a standalone input controller with legacy fallbacks", () => {
  const app = fs.readFileSync("app.js", "utf8");
  const controller = fs.readFileSync("guided-canvas.js", "utf8");
  assert.doesNotMatch(app, /document\\.addEventListener\\("pointerdown"/);
  assert.match(app, /window\\.DrawMasterPracticeCanvasModel=/);
  assert.match(controller, /document\\.addEventListener\\("pointerdown"/);
  assert.match(controller, /document\\.addEventListener\\("mousedown"/);
  assert.match(controller, /document\\.addEventListener\\("touchstart"/);
  assert.match(controller, /document\\.addEventListener\\("click"/);
  assert.match(controller, /getBoundingClientRect/);
  assert.match(controller, /DrawMasterLayers\\?\\.beginGuidedStroke/);
  assert.match(controller, /DrawMasterLayers\\?\\.commitGuidedStroke/);
  const html = fs.readFileSync("index.html", "utf8");
  assert.ok(html.indexOf('src="guided-canvas.js"') > html.indexOf('src="reference-image-studio.js"'));
  const sw = fs.readFileSync("sw.js", "utf8");
  assert.match(sw, /drawmaster-studio-v31/);
  assert.match(sw, /guided-canvas\\.js/);
});

test("project and reference Studio controls resolve the toolbar after the trace wrapper is added", () => {
  const project = fs.readFileSync("project-studio.js", "utf8");
  const reference = fs.readFileSync("reference-image-studio.js", "utf8");
  assert.match(project, /\$\("#canvas"\)\?\.closest\("aside"\)\?\.querySelector\("\.canvas-actions"\)/);
  assert.match(reference, /\$\("#canvas"\)\?\.closest\("aside"\)\?\.querySelector\("\.canvas-actions"\)/);
  const layers = fs.readFileSync("studio-layers.js", "utf8");
  assert.match(layers, /beginGuidedStroke,commitGuidedStroke/);
});

test("guided canvas retains pressure and tilt metadata for pen input", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /e\.pointerType==="pen"&&pressure>0/);
  assert.match(app, /tiltX:Number\(e\.tiltX\)/);
  assert.match(app, /tiltY:Number\(e\.tiltY\)/);
  assert.match(app, /pressureSupported:supported/);
});

test("guided canvas wrappers disable browser gestures and decorative overlays are click-through", () => {
  const css = fs.readFileSync("styles.css", "utf8");
  assert.match(css, /#canvas,\.trace-wrap,\.reference-canvas-wrap\{[^}]*touch-action:none/);
  assert.match(css, /\.trace-layer,\.dm-guides-overlay,\.dm-selection-overlay,#referenceImageLayer\{pointer-events:none!important\}/);
});
