/* DrawMaster Studio selection and non-destructive stroke transforms.
   Select a rectangular canvas region, then move, rotate or scale its strokes.
   Transforms operate on editable stroke data, so projects remain vector-like and local. */
(function(root){
 "use strict";
 function bounds(stroke){
  const points=Array.isArray(stroke?.points)?stroke.points:[];
  if(!points.length)return null;
  const pad=Math.max(0,Number(stroke.size)||1)/2;
  const xs=points.map(p=>Number(p.x)),ys=points.map(p=>Number(p.y));
  return {left:Math.min(...xs)-pad,top:Math.min(...ys)-pad,right:Math.max(...xs)+pad,bottom:Math.max(...ys)+pad};
 }
 function intersects(a,b){return !!a&&a.left<=b.right&&a.right>=b.left&&a.top<=b.bottom&&a.bottom>=b.top}
 function selectStrokes(strokes,rect){
  const area={left:Math.min(rect.x1,rect.x2),top:Math.min(rect.y1,rect.y2),right:Math.max(rect.x1,rect.x2),bottom:Math.max(rect.y1,rect.y2)};
  return (strokes||[]).map((stroke,index)=>({stroke,index,bounds:bounds(stroke)})).filter(item=>intersects(item.bounds,area)).map(item=>item.index);
 }
 function pointInPolygon(point,polygon){
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
   const a=polygon[i],b=polygon[j];
   if(((a.y>point.y)!==(b.y>point.y))&&(point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x))inside=!inside;
  }
  return inside;
 }
 function selectLasso(strokes,polygon){
  if(!Array.isArray(polygon)||polygon.length<3)return [];
  return (strokes||[]).map((stroke,index)=>({stroke,index})).filter(({stroke})=>(stroke.points||[]).some(p=>pointInPolygon(p,polygon))).map(x=>x.index);
 }
 function transformStrokes(strokes,indices,options){
  const selected=new Set(indices||[]),dx=Number(options.dx)||0,dy=Number(options.dy)||0;
  const angle=(Number(options.rotation)||0)*Math.PI/180,scale=Math.max(.1,Math.min(8,Number(options.scale)||1)),flipX=options.flipX?-1:1,flipY=options.flipY?-1:1;
  const chosen=(strokes||[]).filter((_,i)=>selected.has(i));
  const boxes=chosen.map(bounds).filter(Boolean);
  if(!boxes.length)return (strokes||[]).map(stroke=>JSON.parse(JSON.stringify(stroke)));
  const left=Math.min(...boxes.map(b=>b.left)),right=Math.max(...boxes.map(b=>b.right));
  const top=Math.min(...boxes.map(b=>b.top)),bottom=Math.max(...boxes.map(b=>b.bottom));
  const cx=(left+right)/2,cy=(top+bottom)/2,cos=Math.cos(angle),sin=Math.sin(angle);
  return (strokes||[]).map((stroke,index)=>{
   const copy=JSON.parse(JSON.stringify(stroke));if(!selected.has(index))return copy;
   copy.points=(copy.points||[]).map(point=>{
    const x=(Number(point.x)-cx)*scale*flipX,y=(Number(point.y)-cy)*scale*flipY;
    return {...point,x:cx+x*cos-y*sin+dx,y:cy+x*sin+y*cos+dy};
   });
   copy.size=(Number(copy.size)||1)*scale;
   copy.points.forEach(point=>{if(Number.isFinite(point.width))point.width*=scale});
   return copy;
  });
 }
 const api={bounds,selectStrokes,selectLasso,pointInPolygon,transformStrokes};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 root.DrawMasterTransformEngine=api;
 function init(){
  const canvas=document.querySelector("#canvas"),layersApi=root.DrawMasterLayers;
  if(!canvas||!layersApi||document.querySelector("#dmTransformPanel"))return;
  const panel=document.createElement("section");panel.id="dmTransformPanel";panel.className="dm-transform-panel";
  const title=document.createElement("h4");title.textContent="Selection & transform";
  const help=document.createElement("p");help.textContent="Choose rectangle or lasso, then select artwork on the active layer. Turn selection mode off before drawing.";
  const select=document.createElement("button");select.type="button";select.id="dmSelectRegion";select.textContent="Select region";
  const mode=document.createElement("select");mode.id="dmSelectionMode";mode.setAttribute("aria-label","Selection shape");
  [["rect","Rectangle"],["lasso","Freehand lasso"]].forEach(([value,label])=>{const option=document.createElement("option");option.value=value;option.textContent=label;mode.append(option)});
  const clear=document.createElement("button");clear.type="button";clear.textContent="Clear selection";
  const flipH=document.createElement("button");flipH.type="button";flipH.textContent="Flip horizontal";
  const flipV=document.createElement("button");flipV.type="button";flipV.textContent="Flip vertical";
  const dx=range("Move horizontal",-600,600,0,1),dy=range("Move vertical",-450,450,0,1),rotation=range("Rotate",-180,180,0,1),scale=range("Scale",25,300,100,5);
  const apply=document.createElement("button");apply.type="button";apply.className="dm-transform-apply";apply.textContent="Apply transform";
  const status=document.createElement("p");status.id="dmTransformStatus";status.setAttribute("aria-live","polite");status.textContent="No selection.";
  const row=document.createElement("div");row.className="dm-transform-actions";row.append(mode,select,clear,flipH,flipV,apply);
  panel.append(title,help,row,dx.wrap,dy.wrap,rotation.wrap,scale.wrap,status);
  const layerPanel=document.querySelector("#layerPanel");(layerPanel||canvas.parentElement).after(panel);
  const host=canvas.parentElement;const oldPosition=getComputedStyle(host).position;if(oldPosition==="static")host.style.position="relative";
  const overlay=document.createElement("canvas");overlay.className="dm-selection-overlay";overlay.width=canvas.width;overlay.height=canvas.height;overlay.setAttribute("aria-hidden","true");overlay.style.top=canvas.offsetTop+"px";overlay.style.left=canvas.offsetLeft+"px";overlay.style.width=canvas.clientWidth+"px";overlay.style.height=canvas.clientHeight+"px";host.append(overlay);
  const g=overlay.getContext("2d");let enabled=false,start=null,rect=null,lasso=[],indices=[],selectedLayerId=null;
  function point(event){const r=canvas.getBoundingClientRect();return {x:(event.clientX-r.left)*canvas.width/r.width,y:(event.clientY-r.top)*canvas.height/r.height}}
  function paint(){g.clearRect(0,0,overlay.width,overlay.height);g.save();g.fillStyle="rgba(56,189,248,.12)";g.strokeStyle="#0284c7";g.lineWidth=3;g.setLineDash([12,8]);if(mode.value==="lasso"&&lasso.length){g.beginPath();g.moveTo(lasso[0].x,lasso[0].y);lasso.slice(1).forEach(p=>g.lineTo(p.x,p.y));if(!start&&lasso.length>2)g.closePath();g.fill();g.stroke()}else if(rect){const x=Math.min(rect.x1,rect.x2),y=Math.min(rect.y1,rect.y2),w=Math.abs(rect.x2-rect.x1),h=Math.abs(rect.y2-rect.y1);g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h)}g.restore()}
  function reset(){indices=[];rect=null;lasso=[];selectedLayerId=null;paint();status.textContent="No selection.";dx.input.value=0;dy.input.value=0;rotation.input.value=0;scale.input.value=100}
  function onDown(event){if(!enabled)return;event.preventDefault();event.stopImmediatePropagation();start=point(event);rect={x1:start.x,y1:start.y,x2:start.x,y2:start.y};lasso=[start];canvas.setPointerCapture?.(event.pointerId);paint()}
  function onMove(event){if(!enabled||!start)return;event.preventDefault();event.stopImmediatePropagation();const p=point(event);rect.x2=p.x;rect.y2=p.y;if(mode.value==="lasso"&&(!lasso.length||Math.hypot(p.x-lasso[lasso.length-1].x,p.y-lasso[lasso.length-1].y)>3))lasso.push(p);paint()}
  function onUp(event){if(!enabled||!start)return;event.preventDefault();event.stopImmediatePropagation();const p=point(event);rect.x2=p.x;rect.y2=p.y;if(mode.value==="lasso"&&(!lasso.length||Math.hypot(p.x-lasso[lasso.length-1].x,p.y-lasso[lasso.length-1].y)>1))lasso.push(p);start=null;const doc=layersApi.getDocument(),layer=doc.layers.find(item=>item.id===doc.activeLayerId);selectedLayerId=layer?.id||null;indices=mode.value==="lasso"?selectLasso(layer?.strokes||[],lasso):selectStrokes(layer?.strokes||[],rect);paint();status.textContent=indices.length+" stroke(s) selected in "+(layer?.name||"active layer")+". Turn off selection mode to draw again."}
  canvas.addEventListener("pointerdown",onDown,true);canvas.addEventListener("pointermove",onMove,true);canvas.addEventListener("pointerup",onUp,true);canvas.addEventListener("pointercancel",()=>{start=null;lasso=[];paint()},true);
  const resizeOverlay=()=>{overlay.width=canvas.width;overlay.height=canvas.height;overlay.style.top=canvas.offsetTop+"px";overlay.style.left=canvas.offsetLeft+"px";overlay.style.width=canvas.clientWidth+"px";overlay.style.height=canvas.clientHeight+"px";paint()};
  if(typeof ResizeObserver!=="undefined")new ResizeObserver(resizeOverlay).observe(canvas);window.addEventListener("resize",resizeOverlay);
  function setSelectionEnabled(value){
   enabled=!!value;
   select.setAttribute("aria-pressed",String(enabled));
   select.textContent=enabled?"Finish selection":"Select region";
   status.textContent=enabled?"Selection mode active · Drag on the canvas to select strokes.":"Selection mode off · Drawing is enabled.";
   if(!enabled){start=null;rect=null;lasso=[];paint()}
   return enabled;
  }
  select.setAttribute("aria-pressed","false");
  select.onclick=()=>setSelectionEnabled(!enabled);
  root.DrawMasterSelectionMode={
   get enabled(){return enabled},
   setEnabled(value){return setSelectionEnabled(value)}
  };
  const lesson=document.querySelector("#lesson");
  if(lesson&&typeof MutationObserver!=="undefined"){
   new MutationObserver(()=>{if(lesson.hidden&&enabled)setSelectionEnabled(false)}).observe(lesson,{attributes:true,attributeFilter:["hidden"]});
  }
  clear.onclick=reset;
  function flip(horizontal){
   if(!indices.length||!selectedLayerId){status.textContent="Select one or more strokes first.";return}
   const doc=layersApi.getDocument(),layer=doc.layers.find(item=>item.id===selectedLayerId);
   if(!layer){reset();return}
   layer.strokes=transformStrokes(layer.strokes,indices,{flipX:horizontal,flipY:!horizontal});
   layersApi.restore({layers:doc.layers,activeLayerId:doc.activeLayerId});layersApi.record();
   status.textContent="Selection flipped. Undo is available in Layers.";indices=[];rect=null;lasso=[];selectedLayerId=null;paint();
  }
  flipH.onclick=()=>flip(true);flipV.onclick=()=>flip(false);
  apply.onclick=()=>{
   if(!indices.length||!selectedLayerId){status.textContent="Select one or more strokes first.";return}
   const doc=layersApi.getDocument(),layer=doc.layers.find(item=>item.id===selectedLayerId);
   if(!layer){status.textContent="The selected layer no longer exists. Select again.";reset();return}
   layer.strokes=transformStrokes(layer.strokes,indices,{dx:Number(dx.input.value),dy:Number(dy.input.value),rotation:Number(rotation.input.value),scale:Number(scale.input.value)/100});
   layersApi.restore({layers:doc.layers,activeLayerId:doc.activeLayerId});layersApi.record();
   status.textContent=indices.length+" stroke(s) transformed. Undo is available in Layers.";rect=null;lasso=[];indices=[];selectedLayerId=null;paint();
  };
  function range(label,min,max,value,step){
   const wrap=document.createElement("label");wrap.className="dm-transform-range";const text=document.createElement("span");text.textContent=label;
   const input=document.createElement("input");input.type="range";input.min=min;input.max=max;input.value=value;input.step=step;
   const output=document.createElement("output");output.textContent=String(value);input.oninput=()=>output.textContent=input.value;
   wrap.append(text,input,output);return {wrap,input};
  }
 }
 if(typeof document!=="undefined"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init()}
})(typeof globalThis!=="undefined"?globalThis:this);
