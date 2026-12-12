const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("guided canvas uses the NodeList helper for all tool buttons", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /\$\$\(["']\[data-tool\]["']\)\.forEach/);
  assert.doesNotMatch(app, /(?<!\$)\$\(["']\[data-tool\]["']\)\.forEach/);
});

test("guided canvas input is centrally routed before canvas plug-ins", () => {
  const app = fs.readFileSync("app.js", "utf8");
  for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
    assert.ok(app.includes('"' + eventName + '"'), "missing " + eventName);
  }
  assert.match(app, /document\.addEventListener\("pointerdown",e=>\{/);
  assert.match(app, /document\.addEventListener\("pointermove",e=>\{/);
  assert.match(app, /pointIsInsidePracticeCanvas\(e\)/);
  assert.match(app, /window\.DrawMasterLayers\?\.beginGuidedStroke\?\.\(\)/);
  assert.match(app, /window\.DrawMasterLayers\?\.commitGuidedStroke\?\.\(\)/);
  assert.doesNotMatch(app, /canvas\.addEventListener\("pointerdown",onGuidedPointerDown/);
  assert.match(app, /canvas\.setPointerCapture\(e\.pointerId\)/);
  assert.match(app, /practiceSelectionIsActive\(\)/);
  assert.match(app, /e\.getCoalescedEvents/);
  assert.match(app, /\(e\.clientX-r\.left\)\*canvas\.width\/r\.width/);
  assert.match(app, /\(e\.clientY-r\.top\)\*canvas\.height\/r\.height/);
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
