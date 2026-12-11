const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("guided canvas uses the NodeList helper for all tool buttons", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /\$\$\(["']\[data-tool\]["']\)\.forEach/);
  assert.doesNotMatch(app, /(?<!\$)\$\(["']\[data-tool\]["']\)\.forEach/);
});

test("guided canvas owns pointer input without swallowing Studio canvas events", () => {
  const app = fs.readFileSync("app.js", "utf8");
  for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
    assert.ok(app.includes('"' + eventName + '"'), "missing " + eventName);
  }
  assert.match(app, /canvas\.addEventListener\("pointerdown",onGuidedPointerDown,\{passive:false\}\)/);
  assert.match(app, /canvas\.addEventListener\("pointermove",onGuidedPointerMove,\{passive:false\}\)/);
  assert.match(app, /\["pointerup","pointercancel","lostpointercapture"\]\.forEach\(name=>canvas\.addEventListener\(name,onGuidedPointerEnd,\{passive:false\}\)\)/);
  assert.match(app, /canvas\.setPointerCapture\(e\.pointerId\)/);
  assert.match(app, /practiceSelectionIsActive\(\)/);
  assert.match(app, /e\.getCoalescedEvents/);
  assert.match(app, /document\.addEventListener\("pointerdown",e=>\{/);
  assert.match(app, /pointIsInsidePracticeCanvas\(e\)/);
  assert.match(app, /eventTargetsPracticeCanvas\(e\)/);
  const handlers = app.slice(app.indexOf("function onGuidedPointerDown"), app.indexOf('$(\"[data-tool]\")'));
  assert.doesNotMatch(handlers, /stopPropagation\(|stopImmediatePropagation\(/);
  assert.match(app, /\(e\.clientX-r\.left\)\*canvas\.width\/r\.width/);
  assert.match(app, /\(e\.clientY-r\.top\)\*canvas\.height\/r\.height/);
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
