const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const lessons=[
{id:"cat",level:3,track:"cartoon",title:"Friendly cat",desc:"Build a character from simple shapes.",steps:[["Head","Draw a large light circle.","<circle cx='180' cy='135' r='82'/>"],["Ears","Add two triangle-shaped ears.","<path d='M115 82 L105 25 L153 63 M205 63 L253 25 L245 82'/>"],["Face","Add eyes, nose and a gentle mouth.","<circle cx='150' cy='135' r='5'/><circle cx='210' cy='135' r='5'/><path d='M176 151 L184 151 L180 158Z M180 158 Q165 174 153 161 M180 158 Q195 174 207 161'/>"],["Whiskers","Add whiskers and a simple body.","<path d='M102 158 L45 145 M104 172 L45 180 M256 158 L315 145 M254 172 L315 180 M115 220 Q180 300 245 220'/>"]]},
{id:"flower",level:2,track:"realistic",title:"Simple flower",desc:"Observe symmetry and build petals.",steps:[["Centre","Draw a small circle.","<circle cx='180' cy='125' r='24'/>"],["Petals","Add rounded petals around the centre.","<ellipse cx='180' cy='66' rx='24' ry='43'/><ellipse cx='180' cy='184' rx='24' ry='43'/><ellipse cx='121' cy='125' rx='43' ry='24'/><ellipse cx='239' cy='125' rx='43' ry='24'/>"],["Stem","Draw two light lines down.","<path d='M176 210 Q170 260 180 325 M184 210 Q190 260 184 325'/>"],["Leaves","Add two leaves.","<path d='M180 270 Q120 225 105 260 Q135 292 180 270 M182 292 Q230 245 255 270 Q235 307 182 292'/>"]]},
{id:"house",level:2,track:"cartoon",title:"Cosy little house",desc:"Use rectangles, triangles and details.",steps:[["Walls","Draw a wide rectangle.","<rect x='85' y='135' width='190' height='150'/>"],["Roof","Add a triangle above the walls.","<path d='M65 140 L180 45 L295 140Z'/>"],["Door and windows","Add rectangles for the door and windows.","<rect x='158' y='205' width='45' height='80'/><rect x='105' y='165' width='42' height='38'/><rect x='215' y='165' width='42' height='38'/>"],["Details","Add a chimney and ground line.","<path d='M230 100 L230 55 L260 55 L260 118 M50 300 L310 300'/>"]]},
{id:"bird",level:3,track:"cartoon",title:"Little bird",desc:"Combine curved forms with a clear silhouette.",steps:[["Body","Start with a soft oval.","<ellipse cx='175' cy='165' rx='95' ry='65'/>"],["Head","Add a smaller circle.","<circle cx='225' cy='95' r='48'/>"],["Beak and wing","Add a triangle beak and curved wing.","<path d='M270 90 L325 110 L270 125Z M100 155 Q155 95 205 160 Q155 220 100 155Z'/>"],["Details","Add an eye, legs and tail.","<circle cx='238' cy='85' r='5'/><path d='M110 165 L55 135 L65 175 L50 200Z M160 225 L155 260 M190 225 L195 260'/>"]]},
{id:"eye",level:4,track:"realistic",title:"Human eye",desc:"Learn basic structure and tonal details.",steps:[["Eye shape","Draw two curves to create an almond shape.","<path d='M65 150 Q180 45 295 150 Q180 255 65 150Z'/>"],["Iris","Place the iris and pupil.","<circle cx='180' cy='150' r='48'/><circle cx='180' cy='150' r='21'/>"],["Eyelids","Show the upper and lower lid contours.","<path d='M65 150 Q180 45 295 150 M80 165 Q180 235 280 165'/>"],["Light and lashes","Leave a highlight and add lashes.","<circle cx='195' cy='133' r='9'/><path d='M100 112 L85 91 M130 90 L120 68 M165 78 L160 55 M205 80 L212 57'/>"]]},
{id:"sphere",level:5,track:"realistic",title:"Shade a sphere",desc:"Practise light, mid-tone and core shadow.",steps:[["Sphere","Draw a clean circle.","<circle cx='180' cy='160' r='100'/>"],["Light source","Mark the upper-left highlight.","<circle cx='145' cy='115' r='25'/>"],["Shadow","Add a curved shadow boundary.","<path d='M205 65 Q300 145 225 245 Q310 210 275 110Z'/>"],["Cast shadow","Draw a soft oval beneath.","<ellipse cx='190' cy='275' rx='110' ry='17'/>"]]},
{id:"lines",level:1,track:"realistic",title:"Lines and curves",desc:"Build control through confident strokes.",steps:[["Straight lines","Draw light horizontal and vertical guide lines.","<path d='M55 90 L305 90 M55 150 L305 150 M55 210 L305 210 M110 45 L110 285 M180 45 L180 285 M250 45 L250 285'/>"],["Curves","Practise smooth arcs without rushing.","<path d='M55 240 Q110 40 180 150 T305 60 M55 80 C110 250 250 250 305 80'/>"],["Loops","Draw repeated circles and ovals.","<circle cx='100' cy='110' r='45'/><ellipse cx='245' cy='110' rx='55' ry='35'/><circle cx='100' cy='235' r='35'/><ellipse cx='245' cy='235' rx='40' ry='55'/>"]]},
{id:"shapes",level:1,track:"realistic",title:"Basic shapes",desc:"Learn the building blocks behind objects.",steps:[["Circle and oval","Draw a circle and a wider oval.","<circle cx='105' cy='150' r='65'/><ellipse cx='255' cy='150' rx='75' ry='48'/>"],["Squares and rectangles","Keep the sides straight and corners clear.","<rect x='45' y='65' width='115' height='115'/><rect x='205' y='95' width='120' height='75'/>"],["Triangles","Try a large triangle and a smaller one.","<path d='M55 285 L180 65 L305 285Z M210 270 L260 180 L310 270Z'/>"]]},
{id:"apple",level:2,track:"realistic",title:"Apple study",desc:"Observe contour, stem and simple form.",steps:[["Main shape","Draw the rounded body of the apple.","<path d='M180 115 C125 65 65 110 80 205 C95 290 150 310 180 275 C210 310 265 290 280 205 C295 110 235 65 180 115Z'/>"],["Top dip and stem","Refine the top and add a short stem.","<path d='M180 115 Q160 90 145 100 M180 115 Q200 90 215 100 M180 112 Q180 75 200 55'/>"],["Leaf and details","Add a leaf and a small highlight.","<path d='M190 75 Q235 30 260 65 Q235 95 190 75Z M115 145 Q105 170 115 195'/>"]]},
{id:"cup",level:2,track:"realistic",title:"Cup and saucer",desc:"Practise ellipses, symmetry and simple perspective.",steps:[["Cup rim","Draw a shallow ellipse for the rim.","<ellipse cx='170' cy='100' rx='85' ry='24'/>"],["Cup body","Bring the sides down and curve the base.","<path d='M85 100 L105 255 Q170 285 235 255 L255 100 M255 135 Q320 120 310 185 Q300 220 245 210'/>"],["Saucer","Add the saucer and a handle detail.","<ellipse cx='170' cy='270' rx='125' ry='22'/><path d='M95 250 Q170 275 245 250'/>"]]},
{id:"butterfly",level:3,track:"cartoon",title:"Butterfly",desc:"Create a balanced character using mirrored shapes.",steps:[["Body","Draw the long central body.","<path d='M180 75 Q165 170 180 280 Q195 170 180 75Z'/>"],["Wings","Add large upper and lower wings.","<path d='M170 115 Q80 25 55 115 Q45 185 165 185 M190 115 Q280 25 305 115 Q315 185 195 185 M170 195 Q75 170 85 265 Q125 300 175 225 M190 195 Q285 170 275 265 Q235 300 185 225'/>"],["Antennae and patterns","Add antennae and simple wing patterns.","<path d='M175 85 Q135 35 120 55 M185 85 Q225 35 240 55'/><circle cx='110' cy='135' r='13'/><circle cx='250' cy='135' r='13'/><circle cx='125' cy='235' r='9'/><circle cx='235' cy='235' r='9'/>"]]},
{id:"tree",level:3,track:"realistic",title:"Tree with foliage",desc:"Build an organic form from trunk and leaf masses.",steps:[["Trunk","Draw a trunk that narrows upward.","<path d='M155 300 Q165 220 150 145 L205 145 Q190 230 205 300Z'/>"],["Canopy","Use overlapping rounded masses for foliage.","<circle cx='125' cy='110' r='55'/><circle cx='205' cy='95' r='65'/><circle cx='260' cy='145' r='48'/><circle cx='155' cy='165' r='58'/>"],["Ground and branches","Add branches and a ground line.","<path d='M180 175 Q135 125 105 105 M180 185 Q220 135 255 120 M45 305 L315 305'/>"]]}

];
let current=lessons[0],step=0,strokes=[],tool="pen",stream=null,corners=[],pick=false;
const state=(()=>{try{const s=JSON.parse(localStorage.getItem("dm-state"))||{};return {...s,done:s.done||[],assignments:s.assignments||[],students:Array.isArray(s.students)?s.students:[],activeStudent:s.activeStudent||null}}catch{return{done:[],assignments:[],students:[],activeStudent:null}}})();
function save(){try{localStorage.setItem("dm-state",JSON.stringify(state));progress();return true}catch(e){console.warn("DrawMaster could not save progress",e);const n=$("#network");if(n)n.textContent="Storage full — progress not saved";return false}}
function progress(){$("#progressText").textContent=state.done.length+" of "+lessons.length+" lessons completed";$("#progressBar").style.width=(state.done.length/lessons.length*100)+"%"}
function stopCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}const video=$("#video");if(video)video.srcObject=null;pick=false;drawOverlay()}
function view(id){if(id!=="camera"&&stream)stopCamera();$$(".view").forEach(v=>v.hidden=v.id!==id);window.scrollTo(0,0)}
function home(){const grouped=lessons.map(l=>{const done=state.done.includes(l.id);return `<button class="level" data-lesson-id="${l.id}"><b>Level ${l.level} · ${l.title}</b><small>${l.track==="cartoon"?"Cartoon & character":"Realistic drawing"}</small><small>${done?"✓ Completed":"Start lesson →"}</small></button>`}).join("");$("#levels").innerHTML=grouped;$$("[data-lesson-id]").forEach(b=>b.onclick=()=>open(lessons.find(l=>l.id===b.dataset.lessonId)));$$("[data-track]").forEach(b=>b.onclick=()=>open(lessons.find(l=>l.track===b.dataset.track)));progress()}
function open(l){current=l;step=0;view("lesson");loadDrawing();renderLesson()}
function renderLesson(){const s=current.steps[step];$("#meta").textContent="LEVEL "+current.level+" · "+current.track.toUpperCase();$("#lessonTitle").textContent=current.title;$("#lessonDesc").textContent=current.desc;$("#stepCount").textContent="Step "+(step+1)+" / "+current.steps.length;$("#stepName").textContent=s[0];$("#stepTitle").textContent=s[0];$("#instruction").textContent=s[1];$("#guide").innerHTML=`<svg viewBox="0 0 360 350"><g>${s[2]}</g></svg>`;$("#prev").disabled=step===0;$("#next").textContent=step===current.steps.length-1?"Finish lesson ✓":"Next step →";$("#feedback").textContent="Your work stays on this device."}
const canvas=$("#canvas"),ctx=canvas.getContext("2d");
function redraw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
 for(const s of strokes){
  const pts=s.points||[];if(!pts.length)continue;
  ctx.globalCompositeOperation=s.tool==="eraser"?"destination-out":"source-over";ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.lineCap="round";ctx.lineJoin="round";
  if(window.DrawMasterProCraft?.renderStamps?.(ctx,s))continue;
  if(pts.length===1){const p=pts[0],w=s.tool==="eraser"?s.size*2:(p.width||s.size);ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.5,w/2),0,Math.PI*2);ctx.fill();continue;}
  const smoothing=Math.max(0,Math.min(1,Number(s.smoothing)||0));ctx.globalAlpha=s.opacity??1;ctx.lineCap="round";ctx.lineJoin="round";
  if(s.brush==="soft"){ctx.shadowColor=s.color;ctx.shadowBlur=Math.max(1,s.size*.8)}
  for(let i=1;i<pts.length;i++){const p0=pts[i-1],p1=pts[i],width=s.tool==="eraser"?s.size*2:((p0.width||s.size)+(p1.width||s.size))/2;ctx.beginPath();ctx.lineWidth=s.brush==="marker"?width*1.8:width;ctx.globalAlpha=(s.opacity??1)*(s.brush==="marker"?.32:1);ctx.moveTo(p0.x,p0.y);if(smoothing>0&&i<pts.length-1){const p2=pts[i+1],mx=p1.x*smoothing+p0.x*(1-smoothing),my=p1.y*smoothing+p0.y*(1-smoothing);ctx.quadraticCurveTo(p1.x,p1.y,mx,my)}else ctx.lineTo(p1.x,p1.y);ctx.stroke();}
  ctx.shadowBlur=0;ctx.globalAlpha=1;
 }
 ctx.globalCompositeOperation="source-over";
}
function saveDrawing(){try{localStorage.setItem("dm-drawing-"+current.id,JSON.stringify(strokes));return true}catch(e){console.warn("DrawMaster could not save drawing",e);$("#feedback").textContent="Storage is full or unavailable. Export or clear older browser data before continuing.";return false}}
function loadDrawing(){try{strokes=JSON.parse(localStorage.getItem("dm-drawing-"+current.id)||"[]")}catch{strokes=[]}redraw()}
let active=null,activeProCraftBuilder=null;
function setGuidedInputDebug(message){
 const node=$("#guidedInputDebug");
 if(node)node.textContent=message;
}
function canvasPoint(e){
 const r=canvas.getBoundingClientRect();
 const width=Math.max(1,r.width),height=Math.max(1,r.height);
 const rawX=(Number(e.clientX)-r.left)*canvas.width/width;
 const rawY=(Number(e.clientY)-r.top)*canvas.height/height;
 const x=Number.isFinite(rawX)?Math.max(0,Math.min(canvas.width,rawX)):canvas.width/2;
 const y=Number.isFinite(rawY)?Math.max(0,Math.min(canvas.height,rawY)):canvas.height/2;
 const pressure=Number.isFinite(e.pressure)?e.pressure:0;
 const supported=e.pointerType==="pen"&&pressure>0;
 return{x,y,pressure:supported?pressure:.5,width:supported?Math.max(1,(+$("#size").value)*(.28+pressure*1.45)):+$("#size").value,time:Number(e.timeStamp)||Date.now(),tiltX:Number(e.tiltX)||0,tiltY:Number(e.tiltY)||0,pressureSupported:supported};
}
let activePointerId=null,lastNativePointerEventAt=0,lastNativePointerMoveAt=0,lastGuidedStrokeAt=0,activeMouseFallbackId=null;
function practiceSelectionIsActive(){return $("#dmSelectRegion")?.getAttribute("aria-pressed")==="true"}
function setPracticeInputStatus(message){const status=$("#pencilStatus");if(status)status.textContent=message}
function eventHitsPracticeCanvas(e){
 const rect=canvas.getBoundingClientRect();
 const targetIsCanvas=e.target===canvas||canvas.contains(e.target)||(typeof e.composedPath==="function"&&e.composedPath().includes(canvas));
 const x=Number(e.clientX),y=Number(e.clientY);
 const coordinatesInside=Number.isFinite(x)&&Number.isFinite(y)&&x>=rect.left&&x<=rect.right&&y>=rect.top&&y<=rect.bottom;
 return {inside:targetIsCanvas||coordinatesInside,targetIsCanvas,coordinatesInside,rect};
}
function onGuidedPointerDown(e){
 if(practiceSelectionIsActive()){setPracticeInputStatus("Selection mode is active · Turn it off to draw.");return}
 if(e.pointerType==="mouse"&&e.button!==0)return;
 if(activePointerId!==null)return;
 if(typeof e.preventDefault==="function")e.preventDefault();
 activePointerId=e.pointerId;
 try{if(!e.syntheticInput)canvas.setPointerCapture(e.pointerId)}catch(error){console.info("Canvas pointer capture unavailable; window capture remains active.",error)}
 if(e.pointerType==="pen"&&(e.button===5||(e.buttons&32))){
  tool="eraser";
  $$("[data-tool]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.tool==="eraser")));
  setPracticeInputStatus("Stylus eraser input received · Drawing on the guided canvas.");
 }
 const p=canvasPoint(e);
 active={tool,color:$("#ink").value,size:+$("#size").value,pointerType:e.pointerType||"unknown",pressureEnabled:p.pressureSupported,brush:window.DrawMasterBrushPreset?.name||"ink",smoothing:window.DrawMasterBrushPreset?.smoothing??.25,opacity:window.DrawMasterBrushPreset?.opacity??1,points:[p]};
 activeProCraftBuilder=null;
 if(window.DrawMasterProCraft?.isReady){
  try{
   activeProCraftBuilder=window.DrawMasterProCraft.createStroke(active.size,active.pointerType,active.smoothing,active.tool==="eraser");
   if(activeProCraftBuilder){
    active.engine="procraft";active.procraftStamps=[];
    const initialStamps=window.DrawMasterProCraft.addSample(activeProCraftBuilder,p);
    if(initialStamps.length)active.procraftStamps=initialStamps;
   }
  }catch(error){console.warn("ProCraft stroke engine unavailable for this stroke; using the DrawMaster fallback.",error);activeProCraftBuilder=null}
 }
 strokes.push(active);
 const label=e.pointerType==="touch"?"Finger":e.pointerType==="pen"?"Stylus":e.pointerType==="mouse"?"Mouse":"Pointer";
 setPracticeInputStatus(label+" input received · Stroke started.");
 redraw();saveDrawing();
}
function onGuidedPointerMove(e){
 if(!active||e.pointerId!==activePointerId)return;
 if(typeof e.preventDefault==="function")e.preventDefault();
 const coalesced=typeof e.getCoalescedEvents==="function"?e.getCoalescedEvents():null;
 const events=coalesced&&coalesced.length?coalesced:[e];
 for(const item of events){
  const p=canvasPoint(item);
  if(active.pointerType!=="pen"||!p.pressureSupported)p.width=active.size;
  active.points.push(p);
  if(activeProCraftBuilder){
   const stamps=window.DrawMasterProCraft.addSample(activeProCraftBuilder,p);
   if(stamps.length)active.procraftStamps=active.procraftStamps.concat(stamps);
  }
 }
 redraw();saveDrawing();
 setGuidedInputDebug("Input received · "+active.points.length+" sample(s) · "+active.pointerType);
}
function finishActiveGuidedStroke(reason){
 if(activePointerId===null)return false;
 const label=active?.pointerType==="touch"?"Finger":active?.pointerType==="pen"?"Stylus":active?.pointerType==="mouse"?"Mouse":"Pointer";
 const pointCount=active?.points?.length||0;
 if(active){
  if(activeProCraftBuilder){
   try{const finalStamps=window.DrawMasterProCraft.finishStroke(activeProCraftBuilder);if(finalStamps.length)active.procraftStamps=finalStamps}
   catch(error){console.warn("ProCraft stroke finalisation failed; retaining browser fallback samples.",error);delete active.engine;delete active.procraftStamps}
   activeProCraftBuilder=null;
  }
  active=null;redraw();saveDrawing();window.DrawMasterLayers?.commitGuidedStroke?.();
 }
 const oldPointerId=activePointerId;
 activePointerId=null;activeMouseFallbackId=null;activeTouchIdentifier=null;lastGuidedStrokeAt=Date.now();
 if(reason){
  setPracticeInputStatus(label+" input reset · Partial stroke saved ("+pointCount+" point(s)).");
  setGuidedInputDebug("Input released · "+reason+" · pointer "+oldPointerId+" cleared.");
 }else{
  setPracticeInputStatus(label+" stroke saved · "+pointCount+" point(s).");
  setGuidedInputDebug("Input received · stroke ended · "+pointCount+" point(s).");
 }
 return true;
}
function onGuidedPointerEnd(e){
 if(e.pointerId!==activePointerId)return;
 if(typeof e.preventDefault==="function")e.preventDefault();
 finishActiveGuidedStroke(null);
}
// Capture at window level before document or canvas plug-ins, then retain a direct canvas
// fallback for browsers/extensions that interfere with document-level event routing.
const handledGuidedDownEvents=new WeakSet();
function handleGuidedPointerDown(e,source){
 if(!e||typeof e!=="object"||handledGuidedDownEvents.has(e))return;
 const hit=eventHitsPracticeCanvas(e);
 if(!hit.inside)return;
 handledGuidedDownEvents.add(e);
 const kind=e.pointerType||"unknown";
 if(!e.syntheticInput)lastNativePointerEventAt=Date.now();
 setGuidedInputDebug("DOWN received · "+kind+" · "+(source||"window")+
  " · hit="+(hit.targetIsCanvas?"canvas":"canvas bounds")+
  " · "+Math.round(Number(e.clientX)||0)+","+Math.round(Number(e.clientY)||0));
 if(practiceSelectionIsActive()){setPracticeInputStatus("Selection mode is active · Turn it off to draw.");return}
 if(kind==="mouse"&&e.button!==0)return;
 if(activePointerId!==null)return;
 window.DrawMasterLayers?.beginGuidedStroke?.();
 onGuidedPointerDown(e);
}
function handleGuidedPointerMove(e){
 if(activePointerId===e.pointerId){lastNativePointerEventAt=Date.now();lastNativePointerMoveAt=Date.now();onGuidedPointerMove(e)}
}
function handleGuidedPointerEnd(e){
 if(activePointerId===e.pointerId)onGuidedPointerEnd(e);
}
let guidedPointerWatchdog=null;
function armGuidedPointerWatchdog(){
 if(guidedPointerWatchdog!==null)clearTimeout(guidedPointerWatchdog);
 guidedPointerWatchdog=setTimeout(()=>{
  guidedPointerWatchdog=null;
  finishActiveGuidedStroke("No pointer activity for 45 seconds");
 },45000);
}
function clearGuidedPointerWatchdog(){
 if(guidedPointerWatchdog!==null)clearTimeout(guidedPointerWatchdog);
 guidedPointerWatchdog=null;
}
const originalGuidedPointerDown=onGuidedPointerDown;
onGuidedPointerDown=function(e){
 originalGuidedPointerDown(e);
 if(activePointerId===e.pointerId)armGuidedPointerWatchdog();
};
const originalGuidedPointerMove=onGuidedPointerMove;
onGuidedPointerMove=function(e){
 originalGuidedPointerMove(e);
 if(activePointerId===e.pointerId)armGuidedPointerWatchdog();
};
const originalGuidedPointerEnd=onGuidedPointerEnd;
onGuidedPointerEnd=function(e){
 originalGuidedPointerEnd(e);
 if(activePointerId===null)clearGuidedPointerWatchdog();
};
window.addEventListener("pointerdown",e=>{
 let recoveredOrphan=false;
 if(activePointerId!==null){
  // A second finger is deliberately ignored; a fresh primary down (even with a reused
  // pointerId, as Chrome does for mouse input) means the previous sequence was orphaned.
  if(e.pointerType==="touch"&&e.isPrimary===false){
   setGuidedInputDebug("Additional touch pointer ignored · one-finger drawing is active.");
   return;
  }
  finishActiveGuidedStroke("A new pointerdown arrived before the previous pointer ended");
  clearGuidedPointerWatchdog();
  recoveredOrphan=true;
 }
 handleGuidedPointerDown(e,"window-capture");
 if(recoveredOrphan&&activePointerId===e.pointerId){
  setGuidedInputDebug("Pointer lock recovered · new "+(e.pointerType||"pointer")+" input started.");
 }
},{capture:true,passive:false});
window.addEventListener("pointermove",handleGuidedPointerMove,{capture:true,passive:false});
["pointerup","pointercancel","lostpointercapture"].forEach(name=>{
 window.addEventListener(name,e=>{
  handleGuidedPointerEnd(e);
  if(activePointerId===null)clearGuidedPointerWatchdog();
 },{capture:true,passive:false});
});
canvas.addEventListener("pointerenter",e=>{if(activePointerId===null)setGuidedInputDebug("Canvas hover detected · "+(e.pointerType||"pointer")+" · Press and drag to draw.")},{passive:true});
canvas.addEventListener("pointerdown",e=>handleGuidedPointerDown(e,"canvas-capture-fallback"),{capture:true,passive:false});
canvas.addEventListener("pointermove",handleGuidedPointerMove,{capture:true,passive:false});
["pointerup","pointercancel"].forEach(name=>canvas.addEventListener(name,handleGuidedPointerEnd,{capture:true,passive:false}));
// Last-resort tap support: if a browser emits a click but no usable pointer/touch sequence,
// create one visible dot. Normal completed strokes are protected from duplicate clicks.
canvas.addEventListener("click",e=>{
 if(e.detail===0||activePointerId!==null||practiceSelectionIsActive()||Date.now()-lastGuidedStrokeAt<450)return;
 const p=canvasPoint({clientX:e.clientX,clientY:e.clientY,pointerType:"mouse",pressure:0,timeStamp:e.timeStamp,tiltX:0,tiltY:0});
 window.DrawMasterLayers?.beginGuidedStroke?.();
 strokes.push({tool,color:$("#ink").value,size:+$("#size").value,pointerType:"mouse",brush:window.DrawMasterBrushPreset?.name||"ink",smoothing:window.DrawMasterBrushPreset?.smoothing??.18,opacity:window.DrawMasterBrushPreset?.opacity??1,points:[p]});
 redraw();saveDrawing();window.DrawMasterLayers?.commitGuidedStroke?.();lastGuidedStrokeAt=Date.now();
 setPracticeInputStatus("Tap detected · Visible dot placed.");setGuidedInputDebug("Click fallback received · Dot drawn; pointer sequence was unavailable.");
},{capture:true});
window.addEventListener("blur",()=>{finishActiveGuidedStroke("Window lost focus");clearGuidedPointerWatchdog()});
window.addEventListener("pagehide",()=>{finishActiveGuidedStroke("Page is being hidden");clearGuidedPointerWatchdog()});
document.addEventListener("visibilitychange",()=>{if(document.hidden){finishActiveGuidedStroke("Document became hidden");clearGuidedPointerWatchdog()}});
window.DrawMasterInputDiagnostics=Object.freeze({
 get pointerActive(){return activePointerId!==null},
 get selectionActive(){return practiceSelectionIsActive()},
 get status(){return $("#guidedInputDebug")?.textContent||"Input diagnostic unavailable"},
 reset(reason="Manual input reset"){
  finishActiveGuidedStroke(reason);
  clearGuidedPointerWatchdog();
 }
});
window.addEventListener("keydown",e=>{
 if(e.key==="Escape"){
  window.DrawMasterSelectionMode?.setEnabled(false);
  window.DrawMasterInputDiagnostics?.reset("Escape key reset");
 }
});
// Independent native-event fallbacks. Android Chrome normally emits Pointer Events first;
// if a browser/webview drops those events, raw Touch Events can still drive this canvas.
const legacyTouchId=-2147483000,legacyMouseId=-2147483001;
let activeTouchIdentifier=null;
function makeLegacyInput(type,pointerId,pointerType,point){
 return {
  type,pointerId,pointerType,syntheticInput:true,button:0,buttons:type==="pointerup"?0:1,
  clientX:point?.clientX??0,clientY:point?.clientY??0,
  pressure:point?.force>0?point.force:.5,timeStamp:performance.now(),
  tiltX:0,tiltY:0,target:point?.target||canvas,
  preventDefault(){},getCoalescedEvents(){return []}
 };
}
window.addEventListener("touchstart",e=>{
 const touch=e.changedTouches?.[0];
 if(!touch||!eventHitsPracticeCanvas({target:touch.target||canvas,clientX:touch.clientX,clientY:touch.clientY}).inside)return;
 // Some Android browsers emit pointerdown but then lose pointermove/pointerup. Keep the
 // native touch identifier so Touch Events can continue that same active stroke.
 if(activePointerId!==null){
  if(active?.pointerType==="touch"){activeTouchIdentifier=touch.identifier;e.preventDefault()}
  return;
 }
 if(Date.now()-lastNativePointerEventAt<120)return;
 if(practiceSelectionIsActive()){setPracticeInputStatus("Selection mode is active · Turn it off to draw.");return}
 e.preventDefault();
 activeTouchIdentifier=touch.identifier;
 const pseudo=makeLegacyInput("pointerdown",legacyTouchId,"touch",touch);
 handleGuidedPointerDown(pseudo,"touch-event-fallback");
},{capture:true,passive:false});
window.addEventListener("touchmove",e=>{
 const touch=[...(e.changedTouches||[])].find(item=>item.identifier===activeTouchIdentifier);
 if(!touch)return;
 if(activePointerId===legacyTouchId){
  e.preventDefault();onGuidedPointerMove(makeLegacyInput("pointermove",legacyTouchId,"touch",touch));return;
 }
 if(activePointerId!==null&&active?.pointerType==="touch"&&Date.now()-lastNativePointerMoveAt>35){
  e.preventDefault();onGuidedPointerMove(makeLegacyInput("pointermove",activePointerId,"touch",touch));
 }
},{capture:true,passive:false});
["touchend","touchcancel"].forEach(name=>window.addEventListener(name,e=>{
 if(activePointerId===legacyTouchId){
  const touch=[...(e.changedTouches||[])].find(item=>item.identifier===activeTouchIdentifier)||e.changedTouches?.[0];
  e.preventDefault();onGuidedPointerEnd(makeLegacyInput(name==="touchend"?"pointerup":"pointercancel",legacyTouchId,"touch",touch));
  activeTouchIdentifier=null;return;
 }
 if(activePointerId!==null&&active?.pointerType==="touch"){
  const touch=[...(e.changedTouches||[])].find(item=>item.identifier===activeTouchIdentifier);
  if(!touch)return;
  e.preventDefault();onGuidedPointerEnd(makeLegacyInput(name==="touchend"?"pointerup":"pointercancel",activePointerId,"touch",touch));
 }
 activeTouchIdentifier=null;
},{capture:true,passive:false}));

// A mouse-event fallback covers embedded webviews/extensions that fail to surface
// Pointer Events. The short timestamp guard prevents duplicate native mouse strokes.
window.addEventListener("mousedown",e=>{
 const hit=eventHitsPracticeCanvas(e);
 if(!hit.inside||e.button!==0)return;
 // Mouse compatibility events can continue a pointer stroke if a webview drops later
 // Pointer Events. Prefer that assist over starting a duplicate synthetic stroke.
 if(activePointerId!==null&&(active?.pointerType==="mouse"||active?.pointerType==="pen")){activeMouseFallbackId=activePointerId;return}
 if(Date.now()-lastNativePointerEventAt<120)return;
 if(practiceSelectionIsActive()){setPracticeInputStatus("Selection mode is active · Turn it off to draw.");return}
 if(activePointerId!==null)finishActiveGuidedStroke("orphaned pointer replaced by mouse events");
 const pseudo=makeLegacyInput("pointerdown",legacyMouseId,"mouse",e);
 handleGuidedPointerDown(pseudo,"mouse-event-fallback");
},{capture:true,passive:false});
window.addEventListener("mousemove",e=>{
 if(activePointerId===legacyMouseId){onGuidedPointerMove(makeLegacyInput("pointermove",legacyMouseId,"mouse",e));return}
 if(activePointerId!==null&&activeMouseFallbackId===activePointerId&&Date.now()-lastNativePointerMoveAt>35){
  onGuidedPointerMove(makeLegacyInput("pointermove",activePointerId,"mouse",e));
 }
},{capture:true,passive:false});
window.addEventListener("mouseup",e=>{
 if(activePointerId===legacyMouseId){onGuidedPointerEnd(makeLegacyInput("pointerup",legacyMouseId,"mouse",e));return}
 if(activePointerId!==null&&activeMouseFallbackId===activePointerId){onGuidedPointerEnd(makeLegacyInput("pointerup",activePointerId,"mouse",e))}
},{capture:true,passive:false});

$$("[data-tool]").forEach(b=>b.onclick=()=>{
 tool=b.dataset.tool;
 window.DrawMasterSelectionMode?.setEnabled(false);
 $$("[data-tool]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));
 const status=$("#pencilStatus");if(status)status.textContent=tool==="eraser"?"Eraser selected · Selection mode off":"Pen selected · Selection mode off";
});$("#undo").onclick=()=>{strokes.pop();redraw();saveDrawing()};$("#clear").onclick=()=>{strokes=[];redraw();saveDrawing()};
$("#check").onclick=()=>{const count=strokes.reduce((n,s)=>n+s.points.length,0);$("#feedback").textContent=count<4?"Add a few strokes first.":"Practice activity detected. Compare your drawing with the guide; this is not an AI accuracy score."};
function finish(){const newlyCompleted=!state.done.includes(current.id);if(newlyCompleted)state.done.push(current.id);save();if(newlyCompleted&&window.DrawMasterAcademyBridge?.lessonCompleted)window.DrawMasterAcademyBridge.lessonCompleted(current.id);view("home")}
$("#prev").onclick=()=>{step=Math.max(0,step-1);renderLesson()};$("#next").onclick=()=>step<current.steps.length-1?(step++,renderLesson()):finish();$("#continue").onclick=()=>open(lessons.find(l=>!state.done.includes(l.id))||lessons[0]);$$("[data-home]").forEach(b=>b.onclick=()=>view("home"));
function teacher(){ $("#assignmentLesson").innerHTML=lessons.map(l=>`<option value="${l.id}">${l.title}</option>`).join("");$("#assignments").innerHTML=state.assignments.map(a=>`<p><b>${safe(a.learner)}</b> — ${safe(a.lesson)} · ${safe(a.due||"No due date")}</p>`).join("")||"No assignments yet";$("#teacherSummary").textContent=state.done.length+" lessons completed on this device."}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("#teacherBtn").onclick=()=>{teacher();view("teacher")};$("#assign").onclick=()=>{const learner=$("#learner").value.trim(),lesson=lessons.find(l=>l.id===$("#assignmentLesson").value);if(!learner)return alert("Enter a learner name.");state.assignments.push({learner,lesson:lesson.title,due:$("#due").value});save();teacher();$("#learner").value=""};$("#export").onclick=()=>download("drawmaster-progress.json",JSON.stringify(state,null,2),"application/json");
function downloadBlob(name,blob){const u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function download(name,data,type){downloadBlob(name,new Blob([data],{type}))}
function drawOverlay(){
 const c=$("#overlay"),r=c.getBoundingClientRect(),d=window.devicePixelRatio||1;c.width=Math.max(1,Math.round(r.width*d));c.height=Math.max(1,Math.round(r.height*d));const g=c.getContext("2d");g.clearRect(0,0,c.width,c.height);if(!stream)return;
 const svg=current.steps[step][2],im=new Image();
 im.onload=()=>{
  if(!stream)return;g.save();g.globalAlpha=+$("#opacity").value/100;
  try{
   if(corners.length===4&&window.DrawMasterHomography){window.DrawMasterHomography.drawWarpedImage(g,im,corners,16);$("#cameraMessage").textContent="Perspective overlay active. Keep the paper and camera still; real-time tracking is not enabled.";}
   else g.drawImage(im,c.width*.2,c.height*.12,c.width*.6,c.height*.76);
  }catch(error){g.globalAlpha=1;g.strokeStyle="#ff6b8a";g.lineWidth=3;g.strokeRect(8,8,c.width-16,c.height-16);$("#cameraMessage").textContent="Perspective transform failed: "+error.message+" Select the four corners again.";}
  g.restore();
  if(corners.length){g.save();g.strokeStyle="#8df5e4";g.fillStyle="#172554";g.lineWidth=Math.max(2,d*2);g.beginPath();corners.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));if(corners.length===4)g.closePath();g.stroke();corners.forEach((p,i)=>{g.beginPath();g.arc(p.x,p.y,7*d,0,Math.PI*2);g.fill();g.stroke();g.fillStyle="#fff";g.font=`bold ${12*d}px sans-serif`;g.fillText(String(i+1),p.x+9*d,p.y-9*d);g.fillStyle="#172554"});g.restore();}
 };
 im.onerror=()=>{$("#cameraMessage").textContent="Could not render the reference guide."};
 im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 350"><g fill="none" stroke="white" stroke-width="4">${svg}</g></svg>`);
}
$("#startCamera").onclick=async()=>{try{if(!navigator.mediaDevices?.getUserMedia)throw new Error("Camera access requires a supported browser and secure HTTPS connection.");stopCamera();const active=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false});if($("#camera").hidden){active.getTracks().forEach(t=>t.stop());return}stream=active;$("#video").srcObject=stream;await $("#video").play();$("#cameraMessage").textContent="Camera active. Select the paper corners if required.";drawOverlay()}catch(e){stopCamera();$("#cameraMessage").textContent="Camera unavailable: "+(e.message||"Check HTTPS and browser permission.")}};
$("#stopCamera").onclick=stopCamera;
$("#align").onclick=()=>{if(!stream){$("#cameraMessage").textContent="Start camera first.";return}corners=[];pick=true;$("#cameraMessage").textContent="Tap paper corners clockwise: top-left, top-right, bottom-right, bottom-left."};
$("#resetAlign").onclick=()=>{corners=[];pick=false;drawOverlay()};
$("#overlay").addEventListener("pointerdown",e=>{if(!pick)return;const r=$("#overlay").getBoundingClientRect(),d=window.devicePixelRatio||1;corners.push({x:(e.clientX-r.left)*d,y:(e.clientY-r.top)*d});if(corners.length===4){pick=false;$("#cameraMessage").textContent="Four corners captured. Calculating perspective projection…"}drawOverlay()});
$("#opacity").oninput=drawOverlay;$("#capture").onclick=()=>{if(!stream)return;const v=$("#video"),c=document.createElement("canvas");if(!v.videoWidth||!v.videoHeight){$("#cameraMessage").textContent="Camera is not ready yet. Wait for the preview and try again.";return}c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0);c.toBlob(blob=>{if(blob)downloadBlob("drawmaster-practice.png",blob);else $("#cameraMessage").textContent="Could not create the photo. Please try again."},"image/png")};
$("#cameraShortcut").onclick=()=>view("camera");window.addEventListener("resize",()=>{if(corners.length){corners=[];$("#cameraMessage").textContent="Display size changed. Please realign the paper corners.";}drawOverlay()});window.addEventListener("pagehide",()=>stopCamera());
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
function network(){ $("#network").textContent=navigator.onLine?"● Online":"● Offline";}window.addEventListener("online",network);window.addEventListener("offline",network);network();home();

// iPad-first practice enhancements
const focusButton=$("#focusCanvas");
focusButton?.addEventListener("click",()=>{
 const active=$("#lesson").classList.toggle("canvas-focus");
 focusButton.textContent=active?"↙ Exit focus":"⛶ Focus canvas";
 if(active) canvas.scrollIntoView({behavior:"smooth",block:"center"});
});
$("#savePng")?.addEventListener("click",()=>{
 redraw();
 canvas.toBlob(blob=>{
  if(blob){downloadBlob("drawmaster-"+current.id+"-practice.png",blob);$("#feedback").textContent="PNG export prepared. Your original drawing remains saved on this device."}
  else $("#feedback").textContent="PNG export failed. Please try again.";
 },"image/png");
});



// Learner profiles and teacher follow-up assessment (device-local prototype; no authentication or cloud sync).
let activeStudent=null;
function profileId(){return activeStudent?.id||"default"}
function syncStudentFromState(){if(!activeStudent)return;activeStudent.done=[...state.done];activeStudent.assignments=[...state.assignments];}
function activateStudent(student){
 syncStudentFromState();
 activeStudent=student;
 state.activeStudent=student.id;
 state.done=[...(student.done||[])];
 state.assignments=[...(student.assignments||[])];
 save();
 home();
}
function initProfiles(){
 if(!state.students.length&&(state.done.length||state.assignments.length)){
  const starter={id:"learner-default",username:"learner",displayName:"My profile",interests:["drawing"],done:[...state.done],assignments:[...state.assignments],ratings:[]};
  state.students.push(starter);state.activeStudent=starter.id;
 }
 activeStudent=state.students.find(s=>s.id===state.activeStudent)||state.students[0]||null;
 if(activeStudent){state.done=[...(activeStudent.done||[])];state.assignments=[...(activeStudent.assignments||[])];}
 renderProfile();
}
function renderProfile(){
 const select=$("#profileSelect");if(!select)return;
 select.innerHTML=state.students.map(s=>'<option value="'+safe(s.id)+'">'+safe(s.username)+' — '+safe(s.displayName)+'</option>').join("");
 select.value=activeStudent?.id||"";
 const summary=$("#profileSummary");
 if(summary&&activeStudent){const levelRows=[1,2,3,4,5].map(level=>{const items=lessons.filter(l=>l.level===level),done=items.filter(l=>(activeStudent.done||[]).includes(l.id)).length,pct=items.length?Math.round(done/items.length*100):0;return '<div class="level-progress"><span>Level '+level+' <small>'+done+'/'+items.length+' lessons</small></span><div class="mini-bar"><i style="width:'+pct+'%"></i></div></div>'}).join("");summary.innerHTML='<b>'+safe(activeStudent.displayName)+'</b> <span class="profile-handle">@'+safe(activeStudent.username)+'</span><p>Interests: '+safe((activeStudent.interests||[]).join(", ")||"Not added")+'</p><p>'+state.done.length+'/'+lessons.length+' lessons completed · '+(activeStudent.ratings||[]).length+' class ratings</p><div class="profile-levels">'+levelRows+'</div>'}
}
$("#createProfile")?.addEventListener("click",()=>{
 const username=$("#newUsername").value.trim().toLowerCase().replace(/[^a-z0-9_-]/g,"");
 const displayName=$("#newDisplayName").value.trim();
 const interests=$("#newInterests").value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,10);
 const msg=$("#profileMessage");
 if(username.length<3){msg.textContent="Choose a username with at least 3 letters or numbers.";return}
 if(!displayName){msg.textContent="Enter a display name.";return}
 if(state.students.some(s=>s.username.toLowerCase()===username)){msg.textContent="That username is already used on this device.";return}
 syncStudentFromState();
 const student={id:"student-"+Date.now().toString(36),username,displayName,interests,done:[],assignments:[],ratings:[]};
 state.students.push(student);activeStudent=student;state.activeStudent=student.id;state.done=[];state.assignments=[];save();renderProfile();home();
 $("#newUsername").value="";$("#newDisplayName").value="";$("#newInterests").value="";msg.textContent="Profile created. This username is local to this device; it is not a secure sign-in.";
});
$("#profileSelect")?.addEventListener("change",e=>{const s=state.students.find(x=>x.id===e.target.value);if(s){activateStudent(s);renderProfile()}});
const originalHome=home;
home=function(){originalHome();renderProfile()};
const originalProgress=progress;
progress=function(){originalProgress();renderProfile()};
const originalLoadDrawing=loadDrawing;
loadDrawing=function(){try{strokes=JSON.parse(localStorage.getItem("dm-drawing-"+profileId()+"-"+current.id)||"[]")}catch{strokes=[]}redraw()};
const originalSaveDrawing=saveDrawing;
saveDrawing=function(){try{localStorage.setItem("dm-drawing-"+profileId()+"-"+current.id,JSON.stringify(strokes));return true}catch(e){console.warn(e);$("#feedback").textContent="Storage is full or unavailable. Export older drawings.";return false}};
function renderRatings(){
 const lessonSelect=$("#ratingLesson");if(!lessonSelect)return;
 lessonSelect.innerHTML=lessons.map(l=>'<option value="'+safe(l.id)+'">'+safe(l.title)+'</option>').join("");
 const rows=(activeStudent?.ratings||[]).slice().reverse();
 $("#ratingHistory").innerHTML=rows.length?rows.map(r=>'<article class="rating-row"><b>'+safe(r.lesson)+'</b><span class="rating-stars">'+("★".repeat(r.score))+("☆".repeat(5-r.score))+'</span><small>'+safe(r.skill)+' · '+safe(r.date)+'</small><p>'+safe(r.comment||"No written feedback")+'</p></article>').join(""):"<p>No class ratings recorded yet.</p>";
}
$("#saveRating")?.addEventListener("click",()=>{
 if(!activeStudent)return;
 const lesson=lessons.find(l=>l.id===$("#ratingLesson").value);
 const score=Number($("#ratingScore").value);
 if(!lesson||!Number.isInteger(score)||score<1||score>5)return;
 activeStudent.ratings=activeStudent.ratings||[];
 activeStudent.ratings.push({lesson:lesson.title,lessonId:lesson.id,score,skill:$("#ratingSkill").value,comment:$("#ratingComment").value.trim(),date:new Date().toISOString().slice(0,10)});
 syncStudentFromState();save();renderRatings();renderProfile();$("#ratingComment").value="";
 $("#teacherSummary").textContent=state.done.length+" lessons completed · "+activeStudent.ratings.length+" class ratings for @"+activeStudent.username;
});
const originalTeacher=teacher;
teacher=function(){originalTeacher();renderProfile();renderRatings();$("#teacherSummary").textContent=state.done.length+" lessons completed · "+(activeStudent?.ratings||[]).length+" class ratings for @"+(activeStudent?.username||"learner")};
const originalExport=$("#export").onclick;
$("#export").onclick=()=>download("drawmaster-"+(activeStudent?.username||"learner")+"-progress.json",JSON.stringify({profile:activeStudent,assignments:state.assignments,completedLessons:state.done,ratings:activeStudent?.ratings||[]},null,2),"application/json");
initProfiles();home();
function showWelcome(){
 const select=$("#welcomeProfileSelect");
 if(select){
  select.innerHTML=state.students.length?state.students.map(s=>'<option value="'+safe(s.id)+'">'+safe(s.displayName)+' · @'+safe(s.username)+'</option>').join(""):'<option value="">No saved learner yet — create a profile below</option>';
  select.disabled=!state.students.length;
 }
 $("#welcomeEnter").disabled=!state.students.length;
 view("welcome");
}
$("#welcomeEnter")?.addEventListener("click",()=>{
 const id=$("#welcomeProfileSelect").value;
 const student=state.students.find(s=>s.id===id);
 if(!student){$("#welcomeMessage").textContent="No saved profile found. Create a new learner profile below.";return;}
 activateStudent(student);renderProfile();home();view("home");
});
$("#welcomeRegister")?.addEventListener("click",()=>{
 const name=$("#welcomeDisplayName").value.trim();
 const username=$("#welcomeUsername").value.trim().toLowerCase().replace(/[^a-z0-9_-]/g,"");
 if(!name||username.length<3){$("#welcomeMessage").textContent="Enter a display name and a username with at least 3 letters or numbers.";return;}
 const previousCount=state.students.length;
 $("#newDisplayName").value=name;$("#newUsername").value=username;$("#newInterests").value=$("#welcomeInterests").value;
 $("#createProfile").click();
 if(state.students.length>previousCount&&activeStudent?.username===username){
  $("#welcomeMessage").textContent="Welcome, "+activeStudent.displayName+"! Your drawing space is ready.";
  home();view("home");
 }else{$("#welcomeMessage").textContent=$("#profileMessage").textContent;}
});
showWelcome();

const persistProfileState=save;
save=function(){syncStudentFromState();return persistProfileState()};

function updateOrientation(){document.documentElement.dataset.orientation=window.matchMedia("(orientation: landscape)").matches?"landscape":"portrait";}
updateOrientation();window.addEventListener("orientationchange",updateOrientation);window.addEventListener("resize",updateOrientation);


// Local learner academy bridge for trial draws and five-lesson examinations.
window.DrawMasterAcademyBridge={getProfile:()=>activeStudent,getLessons:()=>lessons,getDoneCount:()=>state.done.length,saveProfile:()=>{syncStudentFromState();save();renderProfile();home()},lessonCompleted:id=>window.DrawMasterAcademy?.onLessonCompleted?.(id)};
