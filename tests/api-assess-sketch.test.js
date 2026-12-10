const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const handler = require("../api/assess-sketch");

function invoke(method, headers = {}, body = {}) {
  return new Promise(resolve => {
    const res = {
      headers: {},
      code: 200,
      setHeader(name, value) { this.headers[name] = value; },
      status(code) { this.code = code; return this; },
      json(value) { resolve({ status: this.code, body: value, headers: this.headers }); }
    };
    handler({ method, headers, body, socket: { remoteAddress: "test-runner" } }, res);
  });
}

test("all application JavaScript files parse", () => {
  const files = ["app.js", "homography.js", "curriculum.js", "features.js", "experience.js", "vision-assessment.js", "studio-layers.js", "project-studio.js", "learner-academy.js", "reference-image-studio.js", "sw.js", "api/assess-sketch.js"];
  for (const file of files) {
    const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    assert.equal(result.status, 0, file + ": " + result.stderr);
  }
});

test("all script references in index.html exist", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(match => match[1]);
  assert.ok(scripts.length > 0);
  for (const script of scripts) assert.ok(fs.existsSync(path.join(process.cwd(), script)), script);
});

test("assessment endpoint rejects non-POST methods", async () => {
  const result = await invoke("GET");
  assert.equal(result.status, 405);
  assert.equal(result.headers.Allow, "POST");
});

test("assessment endpoint rejects missing or untrusted Origin", async () => {
  const result = await invoke("POST", {}, {});
  assert.equal(result.status, 403);
});

test("assessment endpoint rejects oversized JSON requests", async () => {
  const result = await invoke("POST", {
    origin: "https://drawmaster-topaz.vercel.app",
    "content-length": String(3 * 1024 * 1024 + 1)
  }, {});
  assert.equal(result.status, 413);
});

test("assessment endpoint stays disabled without a server-side Gemini key", async () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const result = await invoke("POST", { origin: "https://drawmaster-topaz.vercel.app" }, {});
    assert.equal(result.status, 503);
  } finally {
    if (previous !== undefined) process.env.GEMINI_API_KEY = previous;
  }
});

test("assessment endpoint applies its per-instance request throttle", async () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const headers = { origin: "https://drawmaster-topaz.vercel.app", "x-forwarded-for": "198.51.100.77" };
    for (let i = 0; i < 5; i++) assert.equal((await invoke("POST", headers, {})).status, 503);
    assert.equal((await invoke("POST", headers, {})).status, 429);
  } finally {
    if (previous !== undefined) process.env.GEMINI_API_KEY = previous;
  }
});

test("iPad portrait lessons keep the reference guide above the practice canvas", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const css = fs.readFileSync("styles.css", "utf8");
  assert.match(html, /id="referencePanel" open/);
  assert.match(css, /@media \(orientation:portrait\) and \(min-width:700px\)/);
  assert.match(css, /\.lesson-grid>div\{order:1;width:100%\}/);
  assert.match(css, /\.lesson-grid>aside\{order:2;width:100%\}/);
});

test("Studio perspective engine loads before the application and is precached", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const sw = fs.readFileSync("sw.js", "utf8");
  assert.ok(html.indexOf('src="homography.js"') < html.indexOf('src="app.js"'));
  assert.match(html, /href="studio.css"/);
  assert.match(html, /href="project-studio.css"/);
  assert.ok(html.indexOf('src="project-model.js"') < html.indexOf('src="app.js"'));
  assert.ok(html.indexOf('src="project-store.js"') < html.indexOf('src="app.js"'));
  assert.match(html, /src="project-studio.js"/);
  assert.match(sw, /drawmaster-studio-v25|drawmaster-studio-v25/);
  assert.match(sw, /"\.\/homography\.js"/);
  assert.match(sw, /"\.\/studio\.css"/);
  assert.match(sw, /"\.\/project-model\.js"/);
  assert.match(sw, /"\.\/project-store\.js"/);
  assert.match(sw, /"\.\/project-studio\.js"/);
  assert.match(sw, /"\.\/studio-layers\.js"/);
});


test("learner academy includes baseline trial and five-lesson checkpoint logic", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const academy = fs.readFileSync("learner-academy.js", "utf8");
  assert.match(html, /src="learner-academy.js"/);
  assert.match(html, /href="learner-academy.css"/);
  assert.match(academy, /completedSinceExam>=5/);
  assert.match(academy, /completedSinceExam===5/);
  assert.match(academy, /Trial draw/);
  assert.match(academy, /Five-lesson exam|5-lesson exam/);
  assert.match(academy, /Shape & proportion/);
  assert.match(academy, /Line control/);
  assert.match(academy, /score>=90/);
  assert.match(academy, /saveProfile/);
});


test("project portability and academy handoff are wired and bounded", () => {
 const html=fs.readFileSync("index.html","utf8"),studio=fs.readFileSync("project-studio.js","utf8"),academy=fs.readFileSync("learner-academy.js","utf8"),sw=fs.readFileSync("sw.js","utf8");
 assert.match(html,/src="project-studio.js"/);assert.match(html,/href="project-studio.css"/);
 assert.match(studio,/MAX_FILE=20\*1024\*1024/);assert.match(studio,/drawmaster-project-export/);
 assert.match(studio,/DrawMasterDocumentModel\.createProject/);assert.match(studio,/saveAcademyDrawing/);
 assert.match(academy,/sendToStudio/);assert.match(academy,/DrawMasterProjectStudio\.saveAcademyDrawing/);
 assert.match(sw,/drawmaster-studio-v25/);
});
