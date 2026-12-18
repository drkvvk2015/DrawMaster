const test=require("node:test");
const assert=require("node:assert/strict");
const Model=require("../project-model.js");
const base={width:1200,height:900,background:"#ffffff",layers:[{id:"layer-1",name:"Sketch",strokes:[{tool:"pen",color:"#263754",size:6,points:[{x:10,y:20,pressure:.5,width:5,time:1,tiltX:0,tiltY:0}]}]}]};
test("normalizes a versioned editable drawing document",()=>{
 const doc=Model.createDocument(base);
 assert.equal(doc.schema,"drawmaster-document");assert.equal(doc.version,1);
 assert.equal(doc.layers[0].strokes[0].points[0].pressure,.5);
 assert.equal(doc.activeLayerId,"layer-1");
});
test("preserves eraser strokes and optional pressure metadata",()=>{
 const doc=Model.createDocument({...base,layers:[{id:"erase",strokes:[{tool:"eraser",color:"#263754",size:12,points:[{x:1,y:2}]}]}]});
 assert.equal(doc.layers[0].strokes[0].tool,"eraser");
 assert.equal("pressure" in doc.layers[0].strokes[0].points[0],false);
});
test("normalizes a project with local profile and timestamps",()=>{
 const project=Model.createProject({id:"p1",profileId:"learner-1",title:"  Cat study  ",lessonId:"cat",createdAt:10,updatedAt:20,document:base});
 assert.equal(project.title,"Cat study");assert.equal(project.profileId,"learner-1");assert.equal(project.document.width,1200);
});
test("rejects invalid dimensions, excessive layers and duplicate layer IDs",()=>{
 assert.throws(()=>Model.createDocument({...base,width:0}),/document width/);
 assert.throws(()=>Model.createDocument({...base,layers:Array.from({length:65},(_,i)=>({id:"l"+i,strokes:[]}))}),/1–64 layers/);
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"x",strokes:[]},{id:"x",strokes:[]}]}),/duplicate layer ID/);
});
test("rejects malformed strokes and coordinates",()=>{
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"l",strokes:[{size:6,points:[{x:-1,y:2}]}]}]}),/point x/);
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"l",strokes:[{size:0,points:[]}]}]}),/brush size/);
});
test("rejects invalid colors and unsupported blend modes",()=>{
 assert.throws(()=>Model.createDocument({...base,background:"javascript:alert(1)"}),/background color/);
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"l",blendMode:"unknown",strokes:[]}]}),/blend mode/);
});
test("rejects malformed project identity",()=>{
 assert.throws(()=>Model.createProject({id:"bad id",profileId:"learner-1",document:base}),/project ID/);
 assert.throws(()=>Model.createProject({id:"p1",profileId:"../bad",document:base}),/profile ID/);
});

test("preserves brush preset, smoothing, opacity and pressure capability in projects",()=>{
 const stroke={tool:"pen",color:"#123456",size:8,brush:"marker",smoothing:.4,opacity:.3,pressureEnabled:true,points:[{x:4,y:5,pressure:.7,width:9}]};
 const saved=Model.createDocument({...base,layers:[{id:"layer-1",strokes:[stroke]}]}).layers[0].strokes[0];
 assert.equal(saved.brush,"marker");assert.equal(saved.smoothing,.4);assert.equal(saved.opacity,.3);assert.equal(saved.pressureEnabled,true);
 assert.equal(saved.points[0].width,9);
});
test("defaults legacy strokes to safe brush settings",()=>{
 const saved=Model.createDocument(base).layers[0].strokes[0];
 assert.equal(saved.brush,"ink");assert.equal(saved.smoothing,.18);assert.equal(saved.opacity,1);assert.equal(saved.pressureEnabled,false);
});
test("rejects out-of-range brush opacity and smoothing",()=>{
 const stroke={tool:"pen",color:"#123456",size:8,points:[]};
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"layer-1",strokes:[{...stroke,opacity:2}]}]}),/stroke opacity/);
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"layer-1",strokes:[{...stroke,smoothing:1}]}]}),/smoothing/);
});


test("import normalization preserves layer visibility, blend mode and all strokes",()=>{
 const source={...base,layers:[{id:"back",name:"Background",visible:false,opacity:.4,blendMode:"multiply",strokes:[]},{id:"ink",name:"Ink",visible:true,opacity:1,blendMode:"source-over",strokes:[{tool:"pen",color:"#123456",size:5,points:[{x:8,y:9}]}]}],activeLayerId:"ink"};
 const normalized=Model.createDocument(source);
 assert.equal(normalized.layers.length,2);assert.equal(normalized.layers[0].visible,false);assert.equal(normalized.layers[0].blendMode,"multiply");assert.equal(normalized.activeLayerId,"ink");assert.equal(normalized.layers[1].strokes.length,1);
});

test("preserves ProCraft stamp geometry in editable projects",()=>{
 const source={...base,layers:[{id:"layer-1",strokes:[{tool:"pen",color:"#263754",size:8,engine:"procraft",procraftStamps:[10,20,4,.8,0,1,1,14,21,4,.6,.1,.9,.95],points:[{x:10,y:20}]}]}]};
 const saved=Model.createDocument(source).layers[0].strokes[0];
 assert.equal(saved.engine,"procraft");
 assert.deepEqual(saved.procraftStamps,source.layers[0].strokes[0].procraftStamps);
});
test("rejects malformed or unsafe ProCraft stamp geometry",()=>{
 const stroke={tool:"pen",color:"#263754",size:8,points:[{x:1,y:2}],engine:"procraft"};
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"layer-1",strokes:[{...stroke,procraftStamps:[1,2]}]}]}),/Invalid ProCraft stamp data/);
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"layer-1",strokes:[{...stroke,procraftStamps:[0,0,-1,1,0,1,1]}]}]}),/radius/);
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"layer-1",strokes:[{...stroke,procraftStamps:[0,0,1,2,0,1,1]}]}]}),/range/);
 assert.throws(()=>Model.createDocument({...base,layers:[{id:"layer-1",strokes:[{...stroke,procraftStamps:[0,0,1,.5,0,1,1],engine:"unknown"}]}]}),/Unsupported drawing engine/);
});
