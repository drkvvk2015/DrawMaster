/* Optional non-destructive grid and symmetry overlays for DrawMaster Studio. */
(function(root){
 "use strict";
 function drawGuides(context,width,height,options={}){
  context.clearRect(0,0,width,height);
  if(options.grid){
   context.save();context.strokeStyle="rgba(100,116,139,.24)";context.lineWidth=1;
   const spacing=Math.max(10,Number(options.spacing)||50);
   for(let x=spacing;x<width;x+=spacing){context.beginPath();context.moveTo(x,0);context.lineTo(x,height);context.stroke()}
   for(let y=spacing;y<height;y+=spacing){context.beginPath();context.moveTo(0,y);context.lineTo(width,y);context.stroke()}
   context.restore();
  }
  context.save();context.strokeStyle="rgba(14,165,233,.85)";context.lineWidth=2;context.setLineDash([10,8]);
  if(options.vertical){context.beginPath();context.moveTo(width/2,0);context.lineTo(width/2,height);context.stroke()}
  if(options.horizontal){context.beginPath();context.moveTo(0,height/2);context.lineTo(width,height/2);context.stroke()}
  context.restore();
 }
 const api={drawGuides};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
 root.DrawMasterGuides=api;
 function init(){
  const canvas=document.querySelector("#canvas");
  if(!canvas||document.querySelector("#dmGuidesPanel"))return;
  const host=canvas.parentElement;
  if(getComputedStyle(host).position==="static")host.style.position="relative";
  const overlay=document.createElement("canvas");overlay.className="dm-guides-overlay";overlay.width=canvas.width;overlay.height=canvas.height;overlay.setAttribute("aria-hidden","true");
  overlay.style.top=canvas.offsetTop+"px";overlay.style.left=canvas.offsetLeft+"px";overlay.style.width=canvas.clientWidth+"px";overlay.style.height=canvas.clientHeight+"px";host.append(overlay);
  const panel=document.createElement("section");panel.id="dmGuidesPanel";panel.className="dm-guides-panel";
  const heading=document.createElement("strong");heading.textContent="Drawing guides";
  const grid=check("Show grid"),vertical=check("Vertical symmetry"),horizontal=check("Horizontal symmetry");
  const spacing=document.createElement("label");spacing.textContent="Grid spacing";
  const size=document.createElement("input");size.type="range";size.min="20";size.max="120";size.step="10";size.value="50";spacing.append(size);
  panel.append(heading,grid.wrap,vertical.wrap,horizontal.wrap,spacing);
  const target=document.querySelector("#dmTransformPanel")||document.querySelector("#layerPanel")||canvas.parentElement;
  target.after(panel);
  const context=overlay.getContext("2d");
  function render(){overlay.width=canvas.width;overlay.height=canvas.height;overlay.style.top=canvas.offsetTop+"px";overlay.style.left=canvas.offsetLeft+"px";overlay.style.width=canvas.clientWidth+"px";overlay.style.height=canvas.clientHeight+"px";drawGuides(context,overlay.width,overlay.height,{grid:grid.input.checked,vertical:vertical.input.checked,horizontal:horizontal.input.checked,spacing:Number(size.value)})}
  [grid.input,vertical.input,horizontal.input,size].forEach(input=>input.addEventListener("input",render));
  if(typeof ResizeObserver!=="undefined")new ResizeObserver(render).observe(canvas);
  window.addEventListener("resize",render);render();
 }
 function check(label){const wrap=document.createElement("label");wrap.className="dm-guide-toggle";const input=document.createElement("input");input.type="checkbox";const text=document.createElement("span");text.textContent=label;wrap.append(input,text);return {wrap,input}}
 if(typeof document!=="undefined"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init()}
})(typeof globalThis!=="undefined"?globalThis:this);
