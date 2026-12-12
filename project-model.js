/* DrawMaster document model v1. Pure validation and normalization; no browser APIs. */
(function(root){
 "use strict";
 const VERSION=1,MAX_LAYERS=64,MAX_STROKES=10000,MAX_POINTS=20000,MAX_TITLE=120,MAX_PROCRAFT_STAMP_VALUES=100000;
 function fail(message){throw new TypeError(message)}
 function finite(value,name,min,max){const n=Number(value);if(!Number.isFinite(n)||n<min||n>max)fail("Invalid "+name);return n}
 function normalizeStroke(stroke){
  if(!stroke||typeof stroke!=="object"||!Array.isArray(stroke.points)||stroke.points.length>MAX_POINTS)fail("Invalid stroke");
  const size=finite(stroke.size,"brush size",1,100);
  const tool=stroke.tool==="eraser"?"eraser":"pen";
  const color=typeof stroke.color==="string"&&/^#[0-9a-f]{6}$/i.test(stroke.color)?stroke.color:"#263754";
  const points=stroke.points.map(point=>{
   if(!point||typeof point!=="object")fail("Invalid point");
   const p={x:finite(point.x,"point x",0,100000),y:finite(point.y,"point y",0,100000)};
   if(point.pressure!==undefined)p.pressure=finite(point.pressure,"pressure",0,1);
   if(point.width!==undefined)p.width=finite(point.width,"stroke width",0,500);
   if(point.time!==undefined)p.time=finite(point.time,"timestamp",0,Number.MAX_SAFE_INTEGER);
   if(point.tiltX!==undefined)p.tiltX=finite(point.tiltX,"tilt x",-90,90);
   if(point.tiltY!==undefined)p.tiltY=finite(point.tiltY,"tilt y",-90,90);
   return p;
  });
  const brush=["pencil","ink","marker","soft"].includes(stroke.brush)?stroke.brush:"ink";
  const smoothing=stroke.smoothing===undefined?0.18:finite(stroke.smoothing,"smoothing",0,0.85);
  const opacity=stroke.opacity===undefined?1:finite(stroke.opacity,"stroke opacity",0,1);
  const pressureEnabled=stroke.pressureEnabled===true;
  const normalized={tool,color,size,brush,smoothing,opacity,pressureEnabled,points};
  if(stroke.engine!==undefined){
   if(stroke.engine!=="procraft")fail("Unsupported drawing engine");
   if(!Array.isArray(stroke.procraftStamps)||stroke.procraftStamps.length%7!==0||stroke.procraftStamps.length>MAX_PROCRAFT_STAMP_VALUES)fail("Invalid ProCraft stamp data");
   normalized.procraftStamps=stroke.procraftStamps.map((value,index)=>{
    const n=finite(value,"ProCraft stamp value",-100000,100000);
    const field=index%7;
    if(field===2&&n<0)fail("Invalid ProCraft stamp radius");
    if((field===3||field===5||field===6)&&(n<0||n>1))fail("Invalid ProCraft stamp range");
    return n;
   });
   normalized.engine="procraft";
  }else if(stroke.procraftStamps!==undefined)fail("ProCraft stamps require an engine identifier");
  return normalized;
 }
 function createDocument(input){
  if(!input||typeof input!=="object")fail("Document is required");
  const width=finite(input.width,"document width",1,12000),height=finite(input.height,"document height",1,12000);
  if(!Array.isArray(input.layers)||!input.layers.length||input.layers.length>MAX_LAYERS)fail("Document must contain 1–64 layers");
  const ids=new Set();
  const layers=input.layers.map((layer,index)=>{
   if(!layer||typeof layer!=="object")fail("Invalid layer");
   const id=String(layer.id||"layer-"+(index+1));
   if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||ids.has(id))fail("Invalid or duplicate layer ID");
   ids.add(id);
   if(!Array.isArray(layer.strokes)||layer.strokes.length>MAX_STROKES)fail("Invalid layer strokes");
   const opacity=layer.opacity===undefined?1:finite(layer.opacity,"layer opacity",0,1);
   const blendMode=layer.blendMode||"source-over";
   if(!["source-over","multiply","screen","overlay","darken","lighten"].includes(blendMode))fail("Unsupported blend mode");
   return {id,name:String(layer.name||"Layer "+(index+1)).slice(0,MAX_TITLE),visible:layer.visible!==false,opacity,blendMode,strokes:layer.strokes.map(normalizeStroke)};
  });
  return {schema:"drawmaster-document",version:VERSION,width,height,background:input.background===null?null:(/^#[0-9a-f]{6}$/i.test(input.background||"#ffffff")?input.background||"#ffffff":fail("Invalid background color")),layers,activeLayerId:ids.has(input.activeLayerId)?input.activeLayerId:layers[0].id};
 }
 function createProject(input){
  const document=createDocument(input.document);
  const id=String(input.id||"");
  if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id))fail("Invalid project ID");
  const profileId=String(input.profileId||"default");
  if(!/^[a-zA-Z0-9_-]{1,100}$/.test(profileId))fail("Invalid profile ID");
  const title=String(input.title||"Untitled drawing").trim().slice(0,MAX_TITLE)||"Untitled drawing";
  const now=Number(input.updatedAt)||Date.now();
  return {id,profileId,title,lessonId:String(input.lessonId||"").slice(0,100),createdAt:Number(input.createdAt)||now,updatedAt:now,document};
 }
 const api={VERSION,createDocument,createProject,normalizeStroke};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 root.DrawMasterDocumentModel=api;
})(typeof globalThis!=="undefined"?globalThis:this);
