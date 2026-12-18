const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("guided canvas uses the NodeList helper for all tool buttons", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /\$\$\(["']\[data-tool\]["']\)\.forEach/);
  assert.doesNotMatch(app, /(?<!\$)\$\(["']\[data-tool\]["']\)\.forEach/);
});

test("guided canvas input is captured at window and canvas fallback levels", () => {
  const app = fs.readFileSync("app.js", "utf8");
  for (const eventName of ["pointerup", "pointercancel", "lostpointercapture"]) {
    assert.ok(app.includes('"' + eventName + '"'), "missing " + eventName);
  }
  assert.match(app, /window\.addEventListener\("pointerdown"/);
  assert.match(app, /window\.addEventListener\("pointermove"/);
  assert.match(app, /canvas\.addEventListener\("pointerdown"/);
  assert.match(app, /eventHitsPracticeCanvas\(e\)/);
  assert.match(app, /window\.DrawMasterLayers\?\.beginGuidedStroke\?\.\(\)/);
  assert.match(app, /window\.DrawMasterLayers\?\.commitGuidedStroke\?\.\(\)/);
  assert.match(app, /canvas\.setPointerCapture\(e\.pointerId\)/);
  assert.match(app, /practiceSelectionIsActive\(\)/);
  assert.match(app, /e\.getCoalescedEvents/);
  assert.match(app, /Number\.isFinite\(rawX\)/);
  assert.match(app, /Number\.isFinite\(rawY\)/);
});

test("guided input releases stuck pointers on blur, pagehide, hidden document, and idle timeout", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /function finishActiveGuidedStroke\(reason\)/);
  assert.match(app, /window\.addEventListener\("blur"/);
  assert.match(app, /A new pointerdown arrived before the previous pointer ended/);
  assert.match(app, /window\.addEventListener\("pagehide"/);
  assert.match(app, /document\.addEventListener\("visibilitychange"/);
  assert.match(app, /setTimeout\(\(\)=>\{/);
  assert.match(app, /No pointer activity for 45 seconds/);
  assert.match(app, /A new pointerdown arrived before the previous pointer ended/);
});

test("the guided input diagnostic visibly reports pointer receipt and reset reasons", () => {
  const app = fs.readFileSync("app.js", "utf8");
  const html = fs.readFileSync("index.html", "utf8");
  assert.match(app, /function setGuidedInputDebug\(message\)/);
  assert.match(app, /DOWN received/);
  assert.match(app, /Input released/);
  assert.match(html, /id="guidedInputDebug"/);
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

test("guided canvas and all canvas wrappers disable browser gestures and overlays are click-through", () => {
  const css = fs.readFileSync("styles.css", "utf8");
  assert.match(css, /#canvas,\.trace-wrap,\.reference-canvas-wrap\{[^}]*touch-action:none/);
  assert.match(css, /#canvas\{[^}]*touch-action:none!important/);
  assert.match(css, /\.trace-layer,\.dm-guides-overlay,\.dm-selection-overlay,#referenceImageLayer\{pointer-events:none!important\}/);
});

test("service worker rotates the cache when guided canvas input code changes", () => {
  const sw = fs.readFileSync("sw.js", "utf8");
  assert.match(sw, /drawmaster-studio-v35/);
  assert.match(sw, /procraft-wasm\/pkg\/drawmaster_procraft_wasm_bg\.wasm/);
  assert.match(sw, /OPTIONAL_FILES\.map\(file=>cache\.add\(file\)\.catch\(\(\)=>null\)\)/);
});

test("Android Touch Events fallback remains available when PointerEvent exists",()=>{
 const app=fs.readFileSync("app.js","utf8");
 assert.match(app,/window\.addEventListener\("touchstart"/);
 assert.match(app,/window\.addEventListener\("touchmove"/);
 assert.match(app,/\["touchend","touchcancel"\]\.forEach/);
 assert.match(app,/touch-event-fallback/);
 assert.doesNotMatch(app,/if\(!\("PointerEvent" in window\)\)\{/);
});
test("mouse fallback and explicit selection-mode recovery are available",()=>{
 const app=fs.readFileSync("app.js","utf8");
 const transform=fs.readFileSync("studio-transform.js","utf8");
 assert.match(app,/window\.addEventListener\("mousedown"/);
 assert.match(app,/window\.addEventListener\("mousemove"/);
 assert.match(app,/window\.addEventListener\("mouseup"/);
 assert.match(app,/DrawMasterSelectionMode\?\.setEnabled\(false\)/);
 assert.match(transform,/root\.DrawMasterSelectionMode=/);
 assert.match(transform,/select\.setAttribute\("aria-pressed","false"\)/);
 assert.match(transform,/Selection mode active/);
});


test("practice toolbar is compact, grouped and touch accessible", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const css = fs.readFileSync("studio.css", "utf8");
  assert.match(html, /role="toolbar" aria-label="Practice drawing tools"/);
  assert.match(html, /class="canvas-tool-group canvas-tool-primary"/);
  assert.match(html, /data-tool="pen" aria-pressed="true"/);
  assert.match(css, /\.canvas-actions\{[^}]*overflow-x:auto/);
  assert.match(css, /min-height:42px/);
});

test("guided canvas provides hybrid pointer plus raw Touch Events recovery", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(app, /active\?\.pointerType==="touch"/);
  assert.match(app, /Date\.now\(\)-lastNativePointerMoveAt>35/);
  assert.match(app, /canvas-capture-fallback/);
  assert.match(app, /Click fallback received/);
  assert.match(app, /lastGuidedStrokeAt/);
});


test("guided canvas has one consistent 4:3 layout and no legacy 900:650 override", () => {
  const css = fs.readFileSync("styles.css", "utf8");
  assert.doesNotMatch(css, /aspect-ratio\s*:\s*900\s*\/\s*650/);
  assert.match(css, /@media\s*\(hover:hover\)\s*and\s*\(pointer:fine\)\s*\{#canvas\{cursor:crosshair\}\}/);
  assert.match(css, /#canvas\{[^}]*touch-action:none!important/);
  assert.match(css, /#canvas\{[^}]*pointer-events:auto!important/);
});
