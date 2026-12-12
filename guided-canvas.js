/* Standalone guided-canvas input controller.
   Intentionally independent of the Studio plug-in event chain. */
(()=>{
 "use strict";
 const canvas=document.getElementById("canvas");
 if(!canvas)return;
 const $=s=>document.querySelector(s);
 const model=()=>window.DrawMasterPracticeCanvasModel;
 const activePointer={current:null};
 let lastCompletedAt=0,syntheticId=-100000;
 const inside=(x,y)=>{
  const r=canvas.getBoundingClientRect();
  return Number.isFinite(x)&&Number.isFinite(y)&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
 };
 const selectionActive=()=>$("#dmSelectRegion")?.getAttribute("aria-pressed")==="true";
 const status=message=>{const n=$("#pencilStatus");if(n)n.textContent=message};
 const eventPoint=(e,pointerType,pointerId)=>{
  const point={clientX:e.clientX,clientY:e.clientY,pointerType,pointerId,pressure:pointerType==="pen"?Number(e.pressure)||0:0,timeStamp:Number(e.timeStamp)||Date.now(),tiltX:Number(e.tiltX)||0,tiltY:Number(e.tiltY)||0};
  return point;
 };
 function begin(e,source,pointerType,pointerId){
  if(activePointer.current||selectionActive()||!inside(e.clientX,e.clientY))return false;
  if(pointerType==="mouse"&&e.button!==undefined&&e.button!==0)return false;
  if(typeof e.preventDefault==="function")e.preventDefault();
  const store=model();if(!store){status("Drawing engine is not ready. Reload this lesson.");return false}
  window.DrawMasterLayers?.beginGuidedStroke?.();
  const p=store.getCanvasPoint(e);
  const preset=window.DrawMasterBrushPreset||{};
  const tool=store.getTool();
  const stroke={tool,color:store.getColor(),size:store.getSize(),pointerType,pressureEnabled:!!p.pressureSupported,brush:preset.name||"ink",smoothing:preset.smoothing??.25,opacity:preset.opacity??1,points:[p]};
  activePointer.current={id:pointerId,source,pointerType,stroke};
  try{store.addStroke(stroke)}catch(error){activePointer.current=null;status("Drawing engine error: "+(error?.message||error));return false}
  const label=pointerType==="touch"?"Finger":pointerType==="pen"?"Stylus":"Mouse";
  status(label+" input received · Stroke started.");
  return true;
 }
 function move(e,source,pointerType,pointerId){
  const active=activePointer.current;
  if(!active||active.id!==pointerId||active.source!==source)return;
  if(typeof e.preventDefault==="function")e.preventDefault();
  const store=model();if(!store)return;
  const list=source==="pointer"&&typeof e.getCoalescedEvents==="function"?e.getCoalescedEvents():[e];
  for(const item of list.length?list:[e]){
   const p=store.getCanvasPoint(eventPoint(item,pointerType,pointerId));
   if(pointerType!=="pen"||!p.pressureSupported)p.width=active.stroke.size;
   active.stroke.points.push(p);
  }
  store.update();
 }
 function end(e,source,pointerId){
  const active=activePointer.current;
  if(!active||active.id!==pointerId||active.source!==source)return;
  if(typeof e.preventDefault==="function")e.preventDefault();
  const count=active.stroke.points.length;
  const label=active.pointerType==="touch"?"Finger":active.pointerType==="pen"?"Stylus":"Mouse";
  activePointer.current=null;lastCompletedAt=Date.now();
  try{model()?.finish?.();status(label+" stroke saved · "+count+" point(s).")}
  catch(error){status("Stroke created, but saving failed: "+(error?.message||error))}
 }
 // Pointer Events are the primary path. Document capture means an overlapping
 // sibling cannot steal the drawing gesture; pointer capture is not required.
 document.addEventListener("pointerdown",e=>{
  if(!inside(e.clientX,e.clientY))return;
  begin(e,"pointer",e.pointerType||"mouse",e.pointerId);
 },{capture:true,passive:false});
 document.addEventListener("pointermove",e=>{
  const a=activePointer.current;if(a)move(e,"pointer",a.pointerType,e.pointerId);
 },{capture:true,passive:false});
 ["pointerup","pointercancel","lostpointercapture"].forEach(type=>{
  document.addEventListener(type,e=>{const a=activePointer.current;if(a)end(e,"pointer",e.pointerId)},{capture:true,passive:false});
 });
 // Legacy mouse fallback for browsers/webviews that dispatch mouse but not
 // Pointer Events. It is ignored automatically when the primary path started.
 document.addEventListener("mousedown",e=>{
  if(!activePointer.current&&inside(e.clientX,e.clientY))begin(e,"mouse","mouse",--syntheticId);
 },{capture:true,passive:false});
 document.addEventListener("mousemove",e=>{
  const a=activePointer.current;if(a?.source==="mouse")move(e,"mouse","mouse",a.id);
 },{capture:true,passive:false});
 document.addEventListener("mouseup",e=>{
  const a=activePointer.current;if(a?.source==="mouse")end(e,"mouse",a.id);
 },{capture:true,passive:false});
 // Legacy touch fallback for older Android WebViews and embedded browsers.
 document.addEventListener("touchstart",e=>{
  if(activePointer.current||selectionActive())return;
  const t=e.changedTouches?.[0];if(!t||!inside(t.clientX,t.clientY))return;
  const point={clientX:t.clientX,clientY:t.clientY,button:0,preventDefault:()=>e.preventDefault(),timeStamp:e.timeStamp};
  begin(point,"touch","touch",--syntheticId);
 },{capture:true,passive:false});
 document.addEventListener("touchmove",e=>{
  const a=activePointer.current;if(a?.source!=="touch")return;
  const t=[...(e.changedTouches||[])].find(x=>a.id===a.id);
  const point=t&&{clientX:t.clientX,clientY:t.clientY,preventDefault:()=>e.preventDefault(),timeStamp:e.timeStamp};
  if(point)move(point,"touch","touch",a.id);
 },{capture:true,passive:false});
 document.addEventListener("touchend",e=>{
  const a=activePointer.current;if(a?.source!=="touch")return;
  const point={preventDefault:()=>e.preventDefault()};
  end(point,"touch",a.id);
 },{capture:true,passive:false});
 document.addEventListener("touchcancel",e=>{
  const a=activePointer.current;if(a?.source==="touch")end({preventDefault:()=>e.preventDefault()},"touch",a.id);
 },{capture:true,passive:false});
 // Click-only fallback: preserves tap-to-dot in engines that expose click but
 // omit pointer/mouse down. Normal pointer/mouse/touch clicks are suppressed.
 document.addEventListener("click",e=>{
  if(Date.now()-lastCompletedAt<900||activePointer.current||selectionActive()||!inside(e.clientX,e.clientY))return;
  const synthetic={clientX:e.clientX,clientY:e.clientY,pointerType:"mouse",pointerId:--syntheticId,pressure:0,timeStamp:e.timeStamp,preventDefault:()=>e.preventDefault()};
  if(begin(synthetic,"click","mouse",synthetic.pointerId))end(synthetic,"click",synthetic.pointerId);
 },{capture:true,passive:false});
 window.DrawMasterGuidedInput={version:"1.0.0",active:()=>!!activePointer.current};
})();