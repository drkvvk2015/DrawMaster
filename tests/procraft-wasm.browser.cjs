const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { chromium } = require("playwright");

const sourceRoot = path.resolve(__dirname, "..");
const packagedRoot = path.join(sourceRoot, "dist");
const root = fs.existsSync(path.join(packagedRoot, "index.html")) ? packagedRoot : sourceRoot;
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json",
  ".wasm": "application/wasm"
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

async function openLesson(context) {
  const page = await context.newPage();
  const errors = [];
  const consoleMessages = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => consoleMessages.push(message.type() + ": " + message.text()));
  await page.goto(origin, { waitUntil: "load" });
  await page.evaluate(() => {
    localStorage.clear();
    current = lessons[0];
    step = 0;
    view("lesson");
    loadDrawing();
    renderLesson();
  });
  await page.waitForFunction(() => !document.querySelector("#lesson").hidden);
  await page.waitForFunction(() => !!window.DrawMasterLayers);
  await page.waitForFunction(() => window.DrawMasterProCraft?.isReady === true, { timeout: 30000 });
  return { page, errors, consoleMessages };
}

async function inspectProCraftStroke(page) {
  return page.evaluate(() => {
    const savedKey = "dm-drawing-" + (activeStudent?.id || "default") + "-" + current.id;
    const savedRaw = localStorage.getItem(savedKey);
    const saved = JSON.parse(savedRaw || "[]");
    const stroke = saved.find(item => item.engine === "procraft");
    const layers = window.DrawMasterLayers.getDocument().layers;
    const layerStrokes = layers.flatMap(layer => layer.strokes);
    const layerStroke = layerStrokes.find(item => item.engine === "procraft");
    const diagnostics = {
      currentId: current.id,
      savedKey,
      localStorageKeys: Object.keys(localStorage).filter(key => key.startsWith("dm-drawing-")),
      savedCount: saved.length,
      savedMeta: saved.map(item => ({engine:item.engine,points:item.points?.length,stamps:item.procraftStamps?.length})),
      liveMeta: strokes.map(item => ({engine:item.engine,points:item.points?.length,stamps:item.procraftStamps?.length})),
      layerMeta: layerStrokes.map(item => ({engine:item.engine,points:item.points?.length,stamps:item.procraftStamps?.length})),
      input: document.querySelector("#guidedInputDebug")?.textContent || ""
    };
    const pixels = document.querySelector("#canvas").getContext("2d")
      .getImageData(0, 0, 1200, 900).data;
    let painted = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] < 245 || pixels[i + 1] < 245 || pixels[i + 2] < 245) painted++;
    }
    return {
      revision: window.DrawMasterProCraft.revision,
      engineStatus: window.DrawMasterProCraft.status,
      engineError: window.DrawMasterProCraft.errorMessage,
      inputDiagnostic: document.querySelector("#guidedInputDebug")?.textContent || "",
      stroke,
      layerStroke,
      diagnostics,
      painted
    };
  });
}

function assertProCraftResult(result, consoleMessages = []) {
  const diagnostics = JSON.stringify({status:result.engineStatus,error:result.engineError,consoleMessages});
  assert.equal(result.revision, "b87e46843b9886d3769586dd6bd41aaba6deb9cd", diagnostics);
  assert.ok(result.stroke, "completed browser stroke must persist the ProCraft engine marker; " + diagnostics + " · actual=" + JSON.stringify(result.diagnostics));
  assert.ok(Array.isArray(result.stroke.procraftStamps));
  assert.ok(result.stroke.procraftStamps.length >= 7);
  assert.equal(result.stroke.procraftStamps.length % 7, 0);
  assert.ok(result.stroke.procraftStamps.every(Number.isFinite));
  assert.ok(result.layerStroke, "ProCraft stroke must reach the active editable layer");
  assert.ok(result.painted > 0, "ProCraft stamps must render visible pixels on the guided canvas");
  assert.match(result.inputDiagnostic, /Input received|stroke ended/,
    "browser pointer delivery must be shown by the packaged app diagnostics");
}

test("ProCraft WASM draws and persists a mouse stroke on the guided canvas", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const { page, errors, consoleMessages } = await openLesson(context);
  const box = await page.locator("#canvas").boundingBox();
  assert.ok(box && box.width > 100 && box.height > 100);
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.42, box.y + box.height * 0.34, { steps: 8 });
  await page.mouse.move(box.x + box.width * 0.65, box.y + box.height * 0.48, { steps: 8 });
  await page.mouse.up();
  await page.waitForFunction(() => /Mouse stroke saved/.test(document.querySelector("#pencilStatus").textContent));
  assertProCraftResult(await inspectProCraftStroke(page), consoleMessages);
  assert.deepEqual(errors, []);
  await context.close();
});

test("ProCraft WASM draws and persists a finger stroke on a mobile viewport", async () => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    serviceWorkers: "block"
  });
  const { page, errors, consoleMessages } = await openLesson(context);
  await page.locator("#canvas").scrollIntoViewIfNeeded();
  const box = await page.locator("#canvas").boundingBox();
  assert.ok(box && box.width > 100 && box.height > 100);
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
  await page.waitForFunction(() => /Finger stroke saved/.test(document.querySelector("#pencilStatus").textContent));
  assertProCraftResult(await inspectProCraftStroke(page), consoleMessages);
  assert.deepEqual(errors, []);
  await context.close();
});


test("raw Touch Events fallback works even when PointerEvent is available", async () => {
  const context = await browser.newContext({
    viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:"block"
  });
  const {page,errors,consoleMessages}=await openLesson(context);
  await page.locator("#canvas").scrollIntoViewIfNeeded();
  const box=await page.locator("#canvas").boundingBox();
  await page.evaluate(({x,y})=>{
    const canvas=document.querySelector("#canvas");
    const send=(type,clientX,clientY)=>{
      const event=new Event(type,{bubbles:true,cancelable:true});
      Object.defineProperty(event,"changedTouches",{value:[{
        identifier:41,clientX,clientY,force:.75,target:canvas
      }]});
      window.dispatchEvent(event);
    };
    send("touchstart",x,y);
    send("touchmove",x+36,y+30);
    send("touchmove",x+75,y+58);
    send("touchend",x+75,y+58);
  },{x:box.x+box.width*.24,y:box.y+box.height*.24});
  await page.waitForFunction(()=>/Finger stroke saved/.test(document.querySelector("#pencilStatus").textContent));
  const result=await inspectProCraftStroke(page);
  assertProCraftResult(result,consoleMessages);
  assert.deepEqual(errors,[]);
  await context.close();
});

test("selection mode announces that drawing is paused and restores drawing when switched off", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const { page, errors } = await openLesson(context);
  const select = page.locator("#dmSelectRegion");
  await select.waitFor({ state: "visible" });
  await select.click();
  assert.equal(await select.getAttribute("aria-pressed"), "true");
  await page.locator("#canvas").scrollIntoViewIfNeeded();
  let box = await page.locator("#canvas").boundingBox();
  await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await page.waitForFunction(() => /Selection mode is active/.test(document.querySelector("#pencilStatus").textContent));
  await page.locator('[data-tool="pen"]').click();
  assert.equal(await select.getAttribute("aria-pressed"), "false",
    "choosing the Pen tool must explicitly exit selection mode");
  await page.locator("#canvas").scrollIntoViewIfNeeded();
  box = await page.locator("#canvas").boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.45, { steps: 5 });
  await page.mouse.up();
  await page.waitForFunction(() => /Mouse stroke saved/.test(document.querySelector("#pencilStatus").textContent));
  const result = await inspectProCraftStroke(page);
  assert.ok(result.layerStroke || result.painted > 0, "drawing must resume when selection mode is off");
  assert.match(result.inputDiagnostic, /stroke ended/);
  assert.deepEqual(errors, []);
  await context.close();
});

test("window blur releases a stuck pointer lock and the next stroke can start", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const { page, errors } = await openLesson(context);
  const box = await page.locator("#canvas").boundingBox();
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.35, { steps: 4 });
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.waitForFunction(() => /Window lost focus/.test(document.querySelector("#guidedInputDebug").textContent));
  await page.mouse.up();
  await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.6);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.65, { steps: 5 });
  await page.mouse.up();
  await page.waitForFunction(() => /Mouse stroke saved/.test(document.querySelector("#pencilStatus").textContent));
  const count = await page.evaluate(() => window.DrawMasterLayers.getDocument().layers.reduce((sum, layer) => sum + layer.strokes.length, 0));
  assert.ok(count >= 2, "partial stroke should be retained and a new stroke should be accepted");
  assert.match(await page.locator("#guidedInputDebug").textContent(), /stroke ended/);
  assert.deepEqual(errors, []);
  await context.close();
});

test("a new pointerdown recovers an orphaned pointer lock even when pointerup never arrives", async () => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const { page, errors } = await openLesson(context);
  const box = await page.locator("#canvas").boundingBox();
  await page.evaluate(({x,y}) => {
    const canvas=document.querySelector("#canvas");
    const fire=(type,pointerId,clientX,clientY,buttons)=>canvas.dispatchEvent(new PointerEvent(type,{
      bubbles:true,cancelable:true,pointerId,pointerType:"mouse",isPrimary:true,
      clientX,clientY,button:0,buttons
    }));
    fire("pointerdown",777,x,y,1);
  },{x:box.x+100,y:box.y+100});
  assert.equal(await page.evaluate(() => window.DrawMasterInputDiagnostics.pointerActive), true);
  await page.evaluate(({x,y}) => {
    const canvas=document.querySelector("#canvas");
    canvas.dispatchEvent(new PointerEvent("pointerdown",{
      bubbles:true,cancelable:true,pointerId:778,pointerType:"mouse",isPrimary:true,
      clientX:x,clientY:y,button:0,buttons:1
    }));
  },{x:box.x+160,y:box.y+160});
  assert.equal(await page.evaluate(() => window.DrawMasterInputDiagnostics.pointerActive), true,
    "new pointerdown must release the orphan and begin a fresh stroke");
  assert.match(await page.locator("#guidedInputDebug").textContent(),/Pointer lock recovered/);
  await page.evaluate(() => {
    document.querySelector("#canvas").dispatchEvent(new PointerEvent("pointerup",{
      bubbles:true,cancelable:true,pointerId:778,pointerType:"mouse",isPrimary:true,
      clientX:160,clientY:160,button:0,buttons:0
    }));
  });
  assert.equal(await page.evaluate(() => window.DrawMasterInputDiagnostics.pointerActive), false);
  assert.deepEqual(errors, []);
  await context.close();
});


test("raw Touch Events continue a touch PointerEvent when pointer movement is missing", async () => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true, serviceWorkers: "block"
  });
  const { page, errors } = await openLesson(context);
  await page.locator("#canvas").scrollIntoViewIfNeeded();
  const box = await page.locator("#canvas").boundingBox();
  await page.evaluate(({x,y}) => {
    const canvas = document.querySelector("#canvas");
    const firePointer = (type, pointerId, clientX, clientY, buttons) => canvas.dispatchEvent(
      new PointerEvent(type, {bubbles:true,cancelable:true,pointerId,pointerType:"touch",
        isPrimary:true,clientX,clientY,button:0,buttons})
    );
    const fireTouch = (type, clientX, clientY) => {
      const event = new Event(type,{bubbles:true,cancelable:true});
      Object.defineProperty(event,"changedTouches",{value:[{
        identifier:91,clientX,clientY,force:.8,target:canvas
      }]});
      window.dispatchEvent(event);
    };
    firePointer("pointerdown",901,x,y,1);
    fireTouch("touchstart",x,y);
    fireTouch("touchmove",x+34,y+28);
    fireTouch("touchmove",x+72,y+56);
    fireTouch("touchend",x+72,y+56);
  }, {x:box.x+box.width*.2,y:box.y+box.height*.2});
  await page.waitForFunction(() => /Finger stroke saved/.test(document.querySelector("#pencilStatus").textContent));
  const result = await page.evaluate(() => ({
    stroke: strokes[0],
    layerStrokeCount: window.DrawMasterLayers.getDocument().layers.reduce((sum,layer)=>sum+layer.strokes.length,0),
    input: document.querySelector("#guidedInputDebug").textContent,
    pixels: (() => {
      const data=document.querySelector("#canvas").getContext("2d").getImageData(0,0,1200,900).data;
      let count=0;for(let i=0;i<data.length;i+=4)if(data[i]<245||data[i+1]<245||data[i+2]<245)count++;
      return count;
    })()
  }));
  assert.ok(result.stroke?.points?.length >= 3, JSON.stringify(result));
  assert.ok(result.layerStrokeCount >= 1, JSON.stringify(result));
  assert.ok(result.pixels > 0, JSON.stringify(result));
  assert.match(result.input,/stroke ended/);
  assert.deepEqual(errors,[]);
  await context.close();
});

test("tap fallback paints a visible dot when only a click reaches the canvas", async () => {
  const context = await browser.newContext({ viewport:{width:1280,height:900}, serviceWorkers:"block" });
  const {page,errors}=await openLesson(context);
  const box=await page.locator("#canvas").boundingBox();
  await page.evaluate(({x,y})=>{
    document.querySelector("#canvas").dispatchEvent(new MouseEvent("click",{
      bubbles:true,cancelable:true,clientX:x,clientY:y,detail:1
    }));
  },{x:box.x+box.width*.42,y:box.y+box.height*.4});
  await page.waitForFunction(()=>/Click fallback received/.test(document.querySelector("#guidedInputDebug").textContent));
  const result=await page.evaluate(()=>({
    stroke:strokes.at(-1),
    layerCount:window.DrawMasterLayers.getDocument().layers.reduce((sum,layer)=>sum+layer.strokes.length,0),
    input:document.querySelector("#guidedInputDebug").textContent
  }));
  assert.equal(result.stroke?.points?.length,1,JSON.stringify(result));
  assert.ok(result.layerCount>=1,JSON.stringify(result));
  assert.match(result.input,/Dot drawn/);
  assert.deepEqual(errors,[]);
  await context.close();
});
