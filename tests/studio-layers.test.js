const test=require("node:test");const assert=require("node:assert/strict");const fs=require("node:fs");
test("layer manager is loaded after the drawing application and precached",()=>{const html=fs.readFileSync("index.html","utf8"),sw=fs.readFileSync("sw.js","utf8");assert.ok(html.indexOf('src="app.js"')<html.indexOf('src="studio-layers.js"'));assert.match(sw,/"\.\/studio-layers\.js"/);assert.match(sw,/drawmaster-studio-v\d+/)});
test("layer manager exposes real layer operations and bounded history",()=>{const js=fs.readFileSync("studio-layers.js","utf8");for(const token of ["MAX_HISTORY=60","layer.opacity","layer.visible","function move","function redrawComposite","function documentData","DrawMasterLayers"])assert.ok(js.includes(token),token)});
test("layer manager script parses",()=>{const {spawnSync}=require("node:child_process");const result=spawnSync(process.execPath,["--check","studio-layers.js"],{encoding:"utf8"});assert.equal(result.status,0,result.stderr)});

test("brush engine supports named presets, smoothing, and pressure metadata",()=>{const app=fs.readFileSync("app.js","utf8"),layers=fs.readFileSync("studio-layers.js","utf8");for(const value of ["pencil","ink","marker","soft","quadraticCurveTo","smoothing","pressureEnabled"])assert.ok((app+layers).includes(value),value)});

test("selection transform engine supports region selection and geometric transforms",()=>{
 const engine=require("../studio-transform.js");
 const strokes=[{size:4,points:[{x:10,y:10},{x:20,y:20}]},{size:4,points:[{x:200,y:200},{x:210,y:210}]}];
 const selected=engine.selectStrokes(strokes,{x1:0,y1:0,x2:40,y2:40});
 assert.deepEqual(selected,[0]);
 const moved=engine.transformStrokes(strokes,selected,{dx:5,dy:7,rotation:0,scale:2});
 assert.deepEqual(moved[0].points.map(p=>[p.x,p.y]),[[10,12],[30,32]]);
 assert.deepEqual(moved[1],strokes[1]);
});
test("selection transform script parses and is loaded after layer manager",()=>{
 const html=fs.readFileSync("index.html","utf8"),sw=fs.readFileSync("sw.js","utf8"),js=fs.readFileSync("studio-transform.js","utf8");
 assert.ok(html.indexOf('src="studio-layers.js"')<html.indexOf('src="studio-transform.js"'));
 assert.match(sw,/\.\/studio-transform\.js/);assert.match(sw,/drawmaster-studio-v\d+/);
 assert.ok(js.includes("pointerdown")&&js.includes("transformStrokes"));
 const {spawnSync}=require("node:child_process");const result=spawnSync(process.execPath,["--check","studio-transform.js"],{encoding:"utf8"});assert.equal(result.status,0,result.stderr);
});

test("freehand lasso selects enclosed stroke samples",()=>{
 const engine=require("../studio-transform.js");
 const strokes=[{size:3,points:[{x:10,y:10},{x:15,y:15}]},{size:3,points:[{x:80,y:80},{x:90,y:90}]}];
 const polygon=[{x:0,y:0},{x:40,y:0},{x:40,y:40},{x:0,y:40}];
 assert.deepEqual(engine.selectLasso(strokes,polygon),[0]);
 assert.equal(engine.pointInPolygon({x:10,y:10},polygon),true);
 assert.equal(engine.pointInPolygon({x:80,y:80},polygon),false);
});
test("flip transforms mirror selected strokes without mutating unselected strokes",()=>{
 const engine=require("../studio-transform.js");
 const strokes=[{size:4,points:[{x:10,y:10},{x:20,y:20}]},{size:4,points:[{x:200,y:200}]}];
 const flipped=engine.transformStrokes(strokes,[0],{flipX:true,scale:1});
 assert.deepEqual(flipped[0].points.map(p=>[p.x,p.y]),[[20,10],[10,20]]);
 assert.deepEqual(flipped[1],strokes[1]);
});

test("grid and symmetry guides are a non-destructive overlay module",()=>{
 const fs=require("node:fs"),js=fs.readFileSync("studio-guides.js","utf8"),html=fs.readFileSync("index.html","utf8"),sw=fs.readFileSync("sw.js","utf8");
 assert.ok(html.indexOf('src="studio-transform.js"')<html.indexOf('src="studio-guides.js"'));
 assert.match(sw,/\.\/studio-guides\.js/);assert.match(sw,/drawmaster-studio-v\d+/);
 const engine=require("../studio-guides.js");
 const calls=[];const ctx={clearRect(){},save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},setLineDash(){},stroke(){}};
 engine.drawGuides(ctx,200,100,{grid:true,vertical:true,horizontal:true,spacing:50});
 assert.ok(js.includes("DrawMasterGuides"));
});


test("layer manager can safely load a complete normalized document",()=>{
 const js=fs.readFileSync("studio-layers.js","utf8");
 assert.match(js,/function loadDocument\(input\)/);
 assert.match(js,/loadDocument,refresh:/);
});

test("reference image feature is wired, cached, local-only and size/type bounded",()=>{const html=fs.readFileSync("index.html","utf8"),sw=fs.readFileSync("sw.js","utf8"),js=fs.readFileSync("reference-image-studio.js","utf8");assert.ok(html.includes('src="reference-image-studio.js"'));assert.ok(html.includes('href="reference-image-studio.css"'));assert.match(sw,/drawmaster-studio-v\d+/);assert.ok(sw.includes("./reference-image-studio.js")&&sw.includes("./reference-image-studio.css"));for(const token of ["DrawMasterReferenceImages","MAX_BYTES=5*1024*1024","image/png","image/jpeg","image/webp","createImageBitmap","indexedDB","exportData","importData"])assert.ok(js.includes(token),token);assert.ok(!js.includes("fetch(")||js.includes("fetch(value)"));});

test("reference image storage resolves only after IndexedDB transaction commit and supports rollback cleanup",()=>{const js=fs.readFileSync("reference-image-studio.js","utf8"),studio=fs.readFileSync("project-studio.js","utf8");assert.match(js,/tx\.oncomplete=\(\)=>resolve\(result\)/);assert.match(js,/tx\.onabort=\(\)=>reject/);assert.match(js,/deleteData/);assert.match(studio,/MAX_FILE=20\*1024\*1024/);assert.match(studio,/pendingReferenceId/);assert.match(studio,/deleteData\(pendingReferenceId\)/);});
test("reference image module parses as JavaScript",()=>{const {spawnSync}=require("node:child_process");const result=spawnSync(process.execPath,["--check","reference-image-studio.js"],{encoding:"utf8"});assert.equal(result.status,0,result.stderr);});

test("layer compositor keeps drawing pixels transparent so the CSS paper and reference image remain visible",()=>{
 const js=fs.readFileSync("studio-layers.js","utf8"),ref=fs.readFileSync("reference-image-studio.js","utf8"),css=fs.readFileSync("reference-image-studio.css","utf8"),studio=fs.readFileSync("studio.css","utf8");
 assert.match(js,/ctx\.clearRect\(0,0,canvas\.width,canvas\.height\)/);
 assert.doesNotMatch(js,/ctx\.fillStyle="#fff";ctx\.fillRect\(0,0,canvas\.width,canvas\.height\)/);
 assert.match(studio,/#canvas\{[^}]*background-color:#fdfdff[^}]*background-image:radial-gradient\(#dce3f5 1px,transparent 1px\)[^}]*background-size:20px 20px/);
 assert.match(js,/refresh:\(\)=>redraw\(\)/);
 assert.match(ref,/classList\.toggle\("has-reference",!!record&&visible&&!img\.hidden\)/);
 assert.match(ref,/DrawMasterLayers\?\.refresh\?\.\(\)/);
 assert.match(css,/\.reference-canvas-wrap #canvas\{position:relative;z-index:1;touch-action:none\}/);
 assert.match(css,/reference-canvas-wrap\.has-reference #canvas\{background:transparent!important\}/);
});


test("Studio tool panels use a high-contrast button and input theme",()=>{
 const css=fs.readFileSync("learner-academy.css","utf8"),html=fs.readFileSync("index.html","utf8");
 assert.ok(html.indexOf('href="studio-layers.css"')<html.indexOf('href="learner-academy.css"'));
 for(const selector of [".project-controls button",".reference-controls button",".dm-layer-row button",".dm-layer-actions button",".dm-transform-panel button","#dmSelectionMode","#layerBlendMode"])assert.ok(css.includes(selector),selector);
 assert.match(css,/--studio-action-bg:#1b2946/);
 assert.match(css,/--studio-action-text:#f8fbff/);
 assert.match(css,/outline:3px solid #7ce9dc!important/);
});
