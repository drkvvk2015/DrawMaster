const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json"
};

let server;
let browser;
let origin;

test.before(async () => {
  server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (file !== root && !file.startsWith(root + path.sep)) {
      response.writeHead(403).end("Forbidden");
      return;
    }
    fs.readFile(file, (error, data) => {
      if (error) {
        response.writeHead(404).end("Not found");
        return;
      }
      response.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream" });
      response.end(data);
    });
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
});

test.after(async () => {
  await browser?.close();
  if (server) await new Promise(resolve => server.close(resolve));
});

async function openGuidedLesson(context) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin, { waitUntil: "load" });
  await page.evaluate(() => {
    localStorage.clear();
    current = lessons[0];
    step = 0;
    view("lesson");
    loadDrawing();
    renderLesson();
  });
  await page.waitForFunction(() => {
    const canvas = document.querySelector("#canvas");
    const rect = canvas?.getBoundingClientRect();
    return !document.querySelector("#lesson").hidden && rect && rect.width > 0 && rect.height > 0;
  });
  await page.waitForFunction(() => !!window.DrawMasterLayers);
  return { page, errors };
}

async function countPaintedPixels(page) {
  return page.locator("#canvas").evaluate(canvas => {
    const pixels = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] > 0 && (pixels[i] < 245 || pixels[i + 1] < 245 || pixels[i + 2] < 245)) count++;
    }
    return count;
  });
}



test("Studio tool-panel button labels meet WCAG AA contrast", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const { page, errors } = await openGuidedLesson(context);
  await page.waitForSelector("#projectControls button");
  await page.waitForSelector("#layerPanel button");
  await page.waitForSelector("#dmTransformPanel button");
  await page.waitForSelector("#referenceControls button");

  const controls = await page.evaluate(() => {
    const selectors = [
      "#projectControls button",
      ".project-portability button",
      ".project-import-label",
      "#referenceControls button",
      ".reference-file-label",
      "#layerPanel button",
      "#dmTransformPanel button",
      "#dmSelectionMode",
      "#layerBlendMode"
    ];
    const items = selectors.flatMap(selector => [...document.querySelectorAll(selector)].map(node => {
      const style = getComputedStyle(node);
      return { selector, label: (node.textContent || node.getAttribute("aria-label") || node.id || "").trim(),
        color: style.color, background: style.backgroundColor, backgroundImage: style.backgroundImage };
    }));
    function rgb(value) {
      const parts = value.match(/[0-9.]+/g);
      return parts ? parts.slice(0,3).map(Number) : null;
    }
    function luminance(value) {
      const values = rgb(value);
      if (!values) return null;
      const channels = values.map(v => {
        const c = v / 255;
        return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
      });
      return .2126*channels[0] + .7152*channels[1] + .0722*channels[2];
    }
    return items.map(item => {
      const fg=luminance(item.color),bg=luminance(item.background);
      return {...item,contrast:fg===null||bg===null?null:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)};
    });
  });

  assert.ok(controls.length >= 12, "expected project, reference, layer and transform controls to be present");
  const failures = controls.filter(item => item.contrast === null || item.contrast < 4.5);
  assert.deepEqual(failures, [], "button/control labels must meet 4.5:1 contrast: " + JSON.stringify(failures));
  assert.deepEqual(errors, [], "browser must not throw runtime errors");
  await context.close();
});

test("guided canvas keeps its CSS dot grid visible through a transparent drawing surface", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const { page, errors } = await openGuidedLesson(context);
  const result = await page.locator("#canvas").evaluate(canvas => {
    const style = getComputedStyle(canvas);
    const emptyPixel = canvas.getContext("2d").getImageData(12, 12, 1, 1).data;
    return {
      backgroundImage: style.backgroundImage,
      backgroundSize: style.backgroundSize,
      emptyPixelAlpha: emptyPixel[3]
    };
  });
  assert.match(result.backgroundImage, /radial-gradient/, "the dotted paper grid must be applied to the canvas");
  assert.equal(result.backgroundSize, "20px 20px", "the grid spacing must remain consistent");
  assert.equal(result.emptyPixelAlpha, 0, "empty drawing pixels must remain transparent so the CSS grid/reference image can show through");
  assert.deepEqual(errors, [], "browser must not throw runtime errors");
  await context.close();
});

test("PNG export retains an opaque white page background", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true, serviceWorkers: "block" });
  const { page, errors } = await openGuidedLesson(context);
  await page.evaluate(() => {
    const nativeToBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function(callback, type, quality) {
      if (this !== document.querySelector("#canvas")) {
        window.__dmExportPixel = Array.from(this.getContext("2d").getImageData(0, 0, 1, 1).data);
      }
      return nativeToBlob.call(this, callback, type, quality);
    };
  });
  await page.locator("#savePng").click();
  await page.waitForFunction(() => Array.isArray(window.__dmExportPixel));
  assert.deepEqual(await page.evaluate(() => window.__dmExportPixel), [255, 255, 255, 255],
    "PNG export should composite the transparent drawing over white");
  assert.deepEqual(errors, [], "browser must not throw runtime errors");
  await context.close();
});

test("guided practice canvas records and renders a mouse stroke", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const { page, errors } = await openGuidedLesson(context);
  const box = await page.locator("#canvas").boundingBox();
  assert.ok(box && box.width > 100 && box.height > 100, "practice canvas must have a visible hit area");

  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.45, box.y + box.height * 0.38, { steps: 8 });
  await page.mouse.up();

  await page.waitForFunction(() => /Mouse stroke saved/.test(document.querySelector("#pencilStatus").textContent));
  const result = await page.evaluate(() => {
    const keys = Object.keys(localStorage).filter(key => key.startsWith("dm-drawing-"));
    return { keys, saved: keys.map(key => JSON.parse(localStorage.getItem(key) || "[]")) };
  });
  assert.ok(result.keys.length > 0, "drawing data must be persisted");
  assert.ok(result.saved.some(strokes => strokes.length > 0 && strokes[0].points.length >= 2),
    "at least two pointer samples must be saved");
  assert.ok(await countPaintedPixels(page) > 0, "the canvas compositor must render non-white pixels");
  assert.deepEqual(errors, [], "browser must not throw runtime errors");

  await context.close();
});

test("guided canvas renders a visible dot from a single mouse click", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const { page, errors } = await openGuidedLesson(context);
  const box = await page.locator("#canvas").boundingBox();
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.waitForFunction(() => /Mouse stroke saved · 1 point/.test(document.querySelector("#pencilStatus").textContent));
  const result = await page.evaluate(() => {
    const layers = window.DrawMasterLayers.getDocument().layers;
    return {
      strokeCount: layers.reduce((n, layer) => n + layer.strokes.length, 0),
      pointCount: layers.reduce((n, layer) => n + layer.strokes.reduce((m, stroke) => m + stroke.points.length, 0), 0)
    };
  });
  assert.equal(result.strokeCount, 1, "one click must create one stroke");
  assert.equal(result.pointCount, 1, "one click must create one point");
  assert.ok(await countPaintedPixels(page) > 0, "single click must render a visible dot");
  assert.deepEqual(errors, [], "browser must not throw runtime errors");
  await context.close();
});

test("guided canvas draws even when a sibling overlay receives the pointer target", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const { page, errors } = await openGuidedLesson(context);
  await page.evaluate(() => {
    const canvas = document.querySelector("#canvas");
    const cover = document.createElement("div");
    cover.id = "test-pointer-cover";
    Object.assign(cover.style, {
      position: "absolute",
      inset: "0",
      zIndex: "9999",
      pointerEvents: "auto",
      touchAction: "none",
      background: "transparent"
    });
    canvas.parentElement.append(cover);
  });
  const box = await page.locator("#canvas").boundingBox();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.25);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.5, { steps: 6 });
  await page.mouse.up();
  await page.waitForFunction(() => /Mouse stroke saved/.test(document.querySelector("#pencilStatus").textContent));
  const result = await page.evaluate(() => ({
    targetWasCover: document.elementFromPoint(
      document.querySelector("#canvas").getBoundingClientRect().left + 20,
      document.querySelector("#canvas").getBoundingClientRect().top + 20
    )?.id === "test-pointer-cover",
    layerStrokes: window.DrawMasterLayers.getDocument().layers.reduce((n, layer) => n + layer.strokes.length, 0),
    status: document.querySelector("#pencilStatus").textContent
  }));
  assert.ok(result.targetWasCover, "test overlay must intercept hit testing");
  assert.ok(result.layerStrokes > 0, "central controller must persist strokes into the active Studio layer");
  assert.match(result.status, /Mouse stroke saved/);
  assert.ok(await countPaintedPixels(page) > 0, "stroke must be rendered below the overlay");
  assert.deepEqual(errors, [], "browser must not throw runtime errors");
  await context.close();
});

test("guided practice canvas accepts a real touch pointer tap and drag", async () => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: "block"
  });
  const { page, errors } = await openGuidedLesson(context);
  await page.locator("#canvas").scrollIntoViewIfNeeded();
  const box = await page.locator("#canvas").boundingBox();
  assert.ok(box && box.width > 100 && box.height > 100, "mobile practice canvas must be visible");
  const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
  assert.ok(box.y < viewport.height, "touch test point must be inside the mobile viewport");

  await page.evaluate(() => {
    window.__dmPointerEvents = [];
    for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel", "touchstart", "touchmove", "touchend"]) {
      document.addEventListener(type, event => window.__dmPointerEvents.push({
        type, pointerType: event.pointerType, target: event.target?.id || event.target?.className || event.target?.tagName,
        x: event.clientX, y: event.clientY
      }), true);
    }
  });
  const cdp = await context.newCDPSession(page);
  const x = box.x + box.width * 0.22;
  const y = box.y + box.height * 0.22;
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x, y, radiusX: 3, radiusY: 3, force: 1 }]
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: x + 35, y: y + 28, radiusX: 3, radiusY: 3, force: 1 }]
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: x + 70, y: y + 52, radiusX: 3, radiusY: 3, force: 1 }]
  });
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });

  await page.waitForTimeout(250);
  const result = await page.evaluate(() => {
    const keys = Object.keys(localStorage).filter(key => key.startsWith("dm-drawing-"));
    return {
      status: document.querySelector("#pencilStatus").textContent,
      events: window.__dmPointerEvents,
      saved: keys.map(key => JSON.parse(localStorage.getItem(key) || "[]"))
    };
  });
  assert.match(result.status, /Finger stroke saved/,
    "touch events should finish the practice stroke; diagnostics: " + JSON.stringify({ status: result.status, events: result.events }));
  assert.ok(result.saved.some(strokes => strokes.length > 0 && strokes[0].points.length >= 2),
    "touch drag must save multiple points");
  assert.ok(await countPaintedPixels(page) > 0, "touch stroke must appear on the canvas");
  assert.deepEqual(errors, [], "mobile browser must not throw runtime errors");

  await context.close();
});
