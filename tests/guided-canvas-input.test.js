const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("guided canvas uses the NodeList helper for all tool buttons", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /\$\$\(["']\[data-tool\]["']\)\.forEach/);
  assert.doesNotMatch(app, /(?<!\$)\$\(["']\[data-tool\]["']\)\.forEach/);
});

test("guided canvas captures touch and stylus pointers and ends cancelled strokes", () => {
  const app = fs.readFileSync("app.js", "utf8");
  for (const eventName of ["pointerdown", "pointermove", "pointerup", "pointercancel", "lostpointercapture"]) {
    assert.ok(app.includes('"' + eventName + '"'), "missing " + eventName);
  }
  assert.match(app, /canvas\.setPointerCapture\(e\.pointerId\)/);
  assert.match(app, /\{passive:false\}/);
  assert.match(app, /e\.getCoalescedEvents/);
});

test("guided canvas retains pressure and tilt metadata for pen input", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /e\.pointerType==="pen"&&pressure>0/);
  assert.match(app, /tiltX:Number\(e\.tiltX\)/);
  assert.match(app, /tiltY:Number\(e\.tiltY\)/);
  assert.match(app, /pressureSupported:supported/);
});

test("guided canvas CSS allows direct touch drawing without browser gesture interception", () => {
  const css = fs.readFileSync("styles.css", "utf8");
  assert.match(css, /aside canvas[^}]*touch-action:none/);
});
