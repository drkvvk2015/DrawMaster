/* DrawMaster Studio layer compositor and bounded undo/redo history.
   Loaded after app.js; preserves the existing pointer input and legacy drawing store. */
(()=>{"use strict";
 const $=s=>document.querySelector(s),clone=value=>JSON.parse(JSON.stringify(value));
 const MAX_HISTORY=60;
 let layers=[],activeLayerId="layer-1",history=[],historyIndex=-1,restoring=false;
 const profileId=()=>typeof activeStudent!=="undefined"&&activeStudent?.id?activeStudent.id:"default";
 const active=()=>layers.find(layer=>layer.id===activeLayerId)||layers[0];
 const freshId=()=> "layer-"+(crypto?.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,7));
 function snapshot(){return {layers:clone(layers),activeLayerId}}
 function record(){
  if(restoring)return;
  const state=snapshot(),last=history[historyIndex];
  if(last&&JSON.stringify(last)===JSON.stringify(state))return;
  history=history.slice(0,historyIndex+1);history.push(state);
  if(history.length>MAX_HISTORY)history.shift();
  historyIndex=history.length-1;updateHistoryButtons();
 }
 function restore(state){
  restoring=true;layers=clone(state.layers);activeLayerId=state.activeLayerId;
  if(!active())activeLayerId=layers[0].id;
  strokes=active().strokes;redraw();renderLayers();restoring=false;updateHistoryButtons();
 }
 function updateHistoryButtons(){
  const undo=$("#layerUndo"),redo=$("#layerRedo");
  if(undo)undo.disabled=historyIndex<=0;
  if(redo)redo.disabled=historyIndex<0||historyIndex>=history.length-1;
 }
 function renderLayers(){
  const list=$("#layerList");if(!list)return;list.replaceChildren();
  layers.forEach((layer,index)=>{
   const row=document.createElement("div");row.className="dm-layer-row";row.dataset.layerId=layer.id;
   const choose=document.createElement("button");choose.type="button";choose.className="dm-layer-name";choose.textContent=layer.name;choose.setAttribute("aria-pressed",String(layer.id===activeLayerId));choose.onclick=()=>{activeLayerId=layer.id;strokes=layer.strokes;renderLayers();};
   const visibility=document.createElement("button");visibility.type="button";visibility.textContent=layer.visible?"Visible":"Hidden";visibility.setAttribute("aria-label",(layer.visible?"Hide ":"Show ")+layer.name);visibility.onclick=()=>{layer.visible=!layer.visible;redraw();renderLayers();record()};
   const up=document.createElement("button");up.type="button";up.textContent="↑";up.disabled=index===0;up.setAttribute("aria-label","Move "+layer.name+" up");up.onclick=()=>move(index,-1);
   const down=document.createElement("button");down.type="button";down.textContent="↓";down.disabled=index===layers.length-1;down.setAttribute("aria-label","Move "+layer.name+" down");down.onclick=()=>move(index,1);
   row.append(choose,visibility,up,down);list.append(row);
  });
  const selected=active(),opacity=$("#layerOpacity"),label=$("#layerOpacityValue"),blend=$("#layerBlendMode");
  if(opacity&&selected){opacity.value=String(selected.opacity);if(label)label.textContent=Math.round(selected.opacity*100)+"%";}
  if(blend&&selected)blend.value=selected.blendMode||"source-over";
  updateHistoryButtons();
 }
 function move(index,delta){const next=index+delta;if(next<0||next>=layers.length)return;[layers[index],layers[next]]=[layers[next],layers[index]];redraw();renderLayers();record()}
 function redrawComposite(){
  const referenceImage=$("#referenceImageLayer");
  const showReference=!!(referenceImage&&!referenceImage.hidden&&referenceImage.getAttribute("src"));
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(!showReference){ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height)}
  if(!layers.length){ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";return}
  for(const layer of layers){
   if(!layer.visible)continue;
   ctx.save();ctx.globalAlpha=layer.opacity;ctx.globalCompositeOperation=layer.blendMode||"source-over";
   for(const stroke of layer.strokes||[]){
    const pts=stroke.points||[];if(!pts.length)continue;
    ctx.globalCompositeOperation=stroke.tool==="eraser"?"destination-out":(layer.blendMode||"source-over");
    ctx.strokeStyle=stroke.color;ctx.fillStyle=stroke.color;ctx.lineCap="round";ctx.lineJoin="round";
    if(window.DrawMasterProCraft?.renderStamps?.(ctx,stroke))continue;
    if(pts.length===1){const p=pts[0],w=stroke.tool==="eraser"?stroke.size*2:(p.width||stroke.size);ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.5,w/2),0,Math.PI*2);ctx.fill();continue}
    const smoothing=Math.max(0,Math.min(1,Number(stroke.smoothing)||0));ctx.globalAlpha=stroke.opacity??1;if(stroke.brush==="soft"){ctx.shadowColor=stroke.color;ctx.shadowBlur=Math.max(1,stroke.size*.8)}
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],width=stroke.tool==="eraser"?stroke.size*2:((a.width||stroke.size)+(b.width||stroke.size))/2;ctx.beginPath();ctx.lineWidth=stroke.brush==="marker"?width*1.8:width;ctx.globalAlpha=(stroke.opacity??1)*(stroke.brush==="marker"?.32:1);ctx.moveTo(a.x,a.y);if(smoothing>0&&i<pts.length-1){const n=pts[i+1];ctx.quadraticCurveTo(b.x,b.y,b.x*smoothing+a.x*(1-smoothing),b.y*smoothing+a.y*(1-smoothing))}else ctx.lineTo(b.x,b.y);ctx.stroke()}ctx.shadowBlur=0;ctx.globalAlpha=1;
   }
   ctx.restore();
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
 }
 function initialDocument(){layers=[{id:"layer-1",name:"Sketch",visible:true,opacity:1,blendMode:"source-over",strokes:clone(strokes||[])}];activeLayerId=layers[0].id;strokes=layers[0].strokes;history=[];historyIndex=-1;record();redrawComposite()}
 function makePanel(){
  const panel=document.createElement("section");panel.className="dm-layer-panel";panel.id="layerPanel";
  const brushWrap=document.createElement("div");brushWrap.className="dm-brush-controls";
  const brushLabel=document.createElement("label");brushLabel.textContent="Brush preset";brushLabel.htmlFor="dmBrushPreset";
  const brush=document.createElement("select");brush.id="dmBrushPreset";
  [["pencil","Pencil",.45,1],["ink","Ink",.18,1],["marker","Marker",.2,.32],["soft","Soft brush",.55,.8]].forEach(([name,label])=>{const option=document.createElement("option");option.value=name;option.textContent=label;brush.append(option)});
  brush.value="ink";window.DrawMasterBrushPreset={name:"ink",smoothing:.18,opacity:1};
  brush.onchange=()=>{const preset={pencil:{smoothing:.45,opacity:1},ink:{smoothing:.18,opacity:1},marker:{smoothing:.2,opacity:.32},soft:{smoothing:.55,opacity:.8}}[brush.value];window.DrawMasterBrushPreset={name:brush.value,...preset};smooth.value=String(preset.smoothing)};
  const smoothLabel=document.createElement("label");smoothLabel.htmlFor="dmSmoothing";smoothLabel.textContent="Stroke smoothing";
  const smooth=document.createElement("input");smooth.type="range";smooth.id="dmSmoothing";smooth.min="0";smooth.max=".85";smooth.step=".05";smooth.value=".18";
  smooth.oninput=()=>{window.DrawMasterBrushPreset.smoothing=Number(smooth.value)};
  brushWrap.append(brushLabel,brush,smoothLabel,smooth);panel.append(brushWrap);
  const heading=document.createElement("h4");heading.textContent="Layers";
  const list=document.createElement("div");list.id="layerList";list.className="dm-layer-list";
  const add=document.createElement("button");add.type="button";add.textContent="+ Add layer";add.onclick=()=>{if(layers.length>=64){status("Maximum of 64 layers reached.");return}const layer={id:freshId(),name:"Layer "+(layers.length+1),visible:true,opacity:1,blendMode:"source-over",strokes:[]};layers.push(layer);activeLayerId=layer.id;strokes=layer.strokes;record();renderLayers();redraw()};
  const rename=document.createElement("button");rename.type="button";rename.textContent="Rename";rename.onclick=()=>{const layer=active();if(!layer)return;const name=prompt("Layer name",layer.name);if(name&&name.trim()){layer.name=name.trim().slice(0,120);renderLayers();record()}};
  const remove=document.createElement("button");remove.type="button";remove.textContent="Delete layer";remove.onclick=()=>{if(layers.length===1){status("Keep at least one layer in the document.");return}const layer=active();if(!layer||!confirm("Delete "+layer.name+" and its strokes?"))return;layers=layers.filter(x=>x.id!==layer.id);activeLayerId=layers[Math.max(0,layers.length-1)].id;strokes=active().strokes;record();renderLayers();redraw()};
  const opacityLabel=document.createElement("label");opacityLabel.htmlFor="layerOpacity";opacityLabel.textContent="Selected layer opacity";
  const opacity=document.createElement("input");opacity.id="layerOpacity";opacity.type="range";opacity.min="0";opacity.max="1";opacity.step=".05";opacity.value="1";opacity.oninput=()=>{const layer=active();if(!layer)return;layer.opacity=Number(opacity.value);$("#layerOpacityValue").textContent=Math.round(layer.opacity*100)+"%";redraw()};
  const value=document.createElement("span");value.id="layerOpacityValue";value.textContent="100%";
  const blendLabel=document.createElement("label");blendLabel.htmlFor="layerBlendMode";blendLabel.textContent="Layer blend mode";
  const blend=document.createElement("select");blend.id="layerBlendMode";
  [["source-over","Normal"],["multiply","Multiply"],["screen","Screen"],["overlay","Overlay"],["darken","Darken"],["lighten","Lighten"]].forEach(([v,label])=>{const option=document.createElement("option");option.value=v;option.textContent=label;blend.append(option)});
  blend.onchange=()=>{const layer=active();if(!layer)return;layer.blendMode=blend.value;redraw();record()};
  const controls=document.createElement("div");controls.className="dm-layer-actions";controls.append(add,rename,remove);
  const historyControls=document.createElement("div");historyControls.className="dm-layer-actions";
  const undo=document.createElement("button");undo.id="layerUndo";undo.type="button";undo.textContent="↶ Undo";undo.onclick=()=>{if(historyIndex>0)restore(history[--historyIndex])};
  const redo=document.createElement("button");redo.id="layerRedo";redo.type="button";redo.textContent="Redo ↷";redo.onclick=()=>{if(historyIndex<history.length-1)restore(history[++historyIndex])};
  historyControls.append(undo,redo);
  panel.append(heading,list,controls,opacityLabel,opacity,value,blendLabel,blend,historyControls);
  $("#projectControls")?.after(panel);renderLayers();
 }
 function status(message){const node=$("#projectStatus");if(node)node.textContent=message}
 function documentData(){return {width:canvas.width,height:canvas.height,background:"#ffffff",activeLayerId,layers:clone(layers)}}
 async function saveProject(){
  try{
   const select=$("#projectList"),existing=select?.value||"",old=existing?await DrawMasterProjectStore.get(existing):null,now=Date.now();
   const title=$("#projectTitle").value.trim()||old?.title||"Untitled drawing";
   const project=await DrawMasterProjectStore.save({id:existing||freshId(),profileId:profileId(),title,lessonId:current?.id||old?.lessonId||"",createdAt:old?.createdAt||now,updatedAt:now,document:documentData()});
   status("Saved layered project locally: "+project.title);await refreshList();$("#projectList").value=project.id;
  }catch(error){status("Layered project save failed: "+error.message)}
 }
 async function refreshList(){
  const select=$("#projectList");if(!select)return;const rows=await DrawMasterProjectStore.list(profileId());select.replaceChildren();
  if(!rows.length){const option=document.createElement("option");option.value="";option.textContent="No saved projects";select.append(option);return}
  rows.forEach(project=>{const option=document.createElement("option");option.value=project.id;option.textContent=project.title+" · "+new Date(project.updatedAt).toLocaleDateString();select.append(option)});
 }
 async function openProject(){
  const id=$("#projectList")?.value;if(!id){status("Choose a saved project first.");return}
  try{
   const project=await DrawMasterProjectStore.get(id);if(!project||project.profileId!==profileId()){status("Project not found for this learner.");return}
   const doc=DrawMasterDocumentModel.createDocument(project.document);
   layers=clone(doc.layers);activeLayerId=doc.activeLayerId;strokes=active().strokes;
   const lesson=lessons.find(item=>item.id===project.lessonId);if(lesson)current=lesson;
   history=[];historyIndex=-1;record();redraw();renderLayers();if(typeof saveDrawing==="function")saveDrawing();
   if(typeof view==="function")view("lesson");if(typeof renderLesson==="function")renderLesson();
   $("#projectTitle").value=project.title;status("Opened layered project: "+project.title);
  }catch(error){status("Could not open project: "+error.message)}
 }
 function init(){
  if(!$("#projectControls")||$("#layerPanel"))return;
  redraw=redrawComposite;makePanel();initialDocument();
  const loadLegacyDrawing=loadDrawing;loadDrawing=function(){loadLegacyDrawing();initialDocument();renderLayers()};
  const save=$("#saveProject"),open=$("#openProject");
  if(save){const replacement=save.cloneNode(true);save.replaceWith(replacement);replacement.addEventListener("click",saveProject)}
  if(open){const replacement=open.cloneNode(true);open.replaceWith(replacement);replacement.addEventListener("click",openProject)}
  // Existing pointer handlers keep writing into the selected layer's stroke array.
  canvas.addEventListener("pointerdown",()=>{if(active())strokes=active().strokes},{capture:true});
  canvas.addEventListener("pointerup",()=>{if(active()){strokes=active().strokes;record();renderLayers()}});
  canvas.addEventListener("pointercancel",()=>{if(active()){strokes=active().strokes;record();renderLayers()}});
  $("#layerOpacity").addEventListener("change",()=>record());
  // Wrap clear/undo so history follows the original toolbar actions.
  $("#clear")?.addEventListener("click",()=>{if(active()){active().strokes=strokes;record();renderLayers()}});
  $("#undo")?.addEventListener("click",()=>{if(active()){active().strokes=strokes;record();renderLayers()}});
  function loadDocument(input){const doc=window.DrawMasterDocumentModel.createDocument(input);layers=clone(doc.layers);activeLayerId=doc.activeLayerId;strokes=active().strokes;history=[];historyIndex=-1;record();redrawComposite();renderLayers();if(typeof saveDrawing==="function")saveDrawing();}
  function beginGuidedStroke(){const layer=active();if(!layer)return false;strokes=layer.strokes;return true}
  function commitGuidedStroke(){const layer=active();if(!layer)return false;layer.strokes=strokes;record();renderLayers();return true}
  window.DrawMasterLayers={getDocument:documentData,record,restore,loadDocument,refresh:()=>redraw(),beginGuidedStroke,commitGuidedStroke};
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();