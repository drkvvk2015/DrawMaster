/* DrawMaster project portability and Academy-to-Studio handoff.
   Project files are validated, size-limited JSON; all storage remains local. */
(()=>{"use strict";
 const $=s=>document.querySelector(s),MAX_FILE=20*1024*1024;
 const makeId=()=> "project-"+(crypto?.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10));
 const profile=()=>typeof activeStudent!=="undefined"&&activeStudent?.id?activeStudent.id:"default";
 const notify=m=>{const n=$("#projectStatus")||$("#academyHandoffStatus");if(n)n.textContent=m};
 function snapshot(){
  if(window.DrawMasterLayers?.getDocument)return window.DrawMasterLayers.getDocument();
  return {width:canvas.width,height:canvas.height,background:"#ffffff",activeLayerId:"drawing",layers:[{id:"drawing",name:"Drawing",visible:true,opacity:1,blendMode:"source-over",strokes:JSON.parse(JSON.stringify(strokes||[]))}]};
 }
 async function refresh(){
  const select=$("#projectList");if(!select)return;
  try{const rows=await DrawMasterProjectStore.list(profile());select.replaceChildren();
   if(!rows.length){const o=document.createElement("option");o.value="";o.textContent="No saved projects";select.append(o);return}
   rows.forEach(p=>{const o=document.createElement("option");o.value=p.id;o.textContent=p.title+" · "+new Date(p.updatedAt).toLocaleDateString();select.append(o)});
  }catch(e){notify("Project list unavailable: "+e.message)}
 }
 async function exportSelected(){
  const id=$("#projectList")?.value;if(!id){notify("Choose a saved project to export.");return}
  try{const project=await DrawMasterProjectStore.get(id);if(!project||project.profileId!==profile())throw new Error("Project does not belong to the active learner.");
   const reference=window.DrawMasterReferenceImages?await window.DrawMasterReferenceImages.exportData(id):null;
   const payload={format:"drawmaster-project-export",formatVersion:1,exportedAt:new Date().toISOString(),project,reference};
   const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
   const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=(project.title||"drawmaster-project").replace(/[^a-z0-9_-]+/gi,"-").slice(0,60)+".drawmaster.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
   notify("Project exported. Keep this file somewhere safe as your backup.");
  }catch(e){notify("Export failed: "+e.message)}
 }
 async function importFile(file){
  if(!file)return;if(file.size>MAX_FILE){notify("Import rejected: file exceeds the 20 MB safety limit.");return}
  let pendingReferenceId=null;
  try{
   const raw=JSON.parse(await file.text());
   if(!raw||raw.format!=="drawmaster-project-export"||raw.formatVersion!==1||!raw.project)throw new Error("Unsupported DrawMaster project export format.");
   const source=raw.project;
   const normalized=DrawMasterDocumentModel.createProject({id:makeId(),profileId:profile(),title:source.title,lessonId:source.lessonId,createdAt:Date.now(),updatedAt:Date.now(),document:source.document});
   if(raw.reference&&window.DrawMasterReferenceImages){pendingReferenceId=normalized.id;await window.DrawMasterReferenceImages.importData(raw.reference,normalized.id)}
   await DrawMasterProjectStore.save(normalized);pendingReferenceId=null;await refresh();$("#projectList").value=normalized.id;$("#projectTitle").value=normalized.title;
   notify("Project imported and validated for this learner. Select Open to continue editing.");
  }catch(e){if(pendingReferenceId&&window.DrawMasterReferenceImages?.deleteData){try{await window.DrawMasterReferenceImages.deleteData(pendingReferenceId)}catch(cleanupError){notify("Import failed and temporary image cleanup needs attention: "+cleanupError.message);return}}notify("Import failed; no project was changed. "+e.message)}
 }
 async function saveAcademyDrawing(input){
  try{
   const width=Number(input.width)||1000,height=Number(input.height)||700;
   const scaleX=1200/width,scaleY=900/height;
   const layers=[{id:"academy-drawing",name:"Academy drawing",visible:true,opacity:1,blendMode:"source-over",strokes:(input.strokes||[]).map((s,i)=>({tool:"pen",color:s.color||"#25324b",size:Math.max(1,Number(s.size)||7),brush:"ink",smoothing:.18,opacity:1,pressureEnabled:false,points:(s.points||[]).map(p=>({x:Math.max(0,Math.min(1200,p.x*scaleX)),y:Math.max(0,Math.min(900,p.y*scaleY))}))}))}];
   const lesson=lessons[0];
   const project=await DrawMasterProjectStore.save({id:makeId(),profileId:profile(),title:input.title||"Academy trial drawing",lessonId:lesson?.id||"",createdAt:Date.now(),updatedAt:Date.now(),document:{width:1200,height:900,background:"#ffffff",activeLayerId:layers[0].id,layers}});
   await refresh();if($("#projectList"))$("#projectList").value=project.id;if($("#projectTitle"))$("#projectTitle").value=project.title;
   if(window.DrawMasterLayers?.loadDocument)window.DrawMasterLayers.loadDocument(project.document);
   if(typeof current!=="undefined"&&lesson)current=lesson;
   if(typeof view==="function")view("lesson");if(typeof renderLesson==="function")renderLesson();
   notify("Trial drawing transferred into Studio as an editable project.");
   return project;
  }catch(e){notify("Could not transfer drawing to Studio: "+e.message);throw e}
 }
 function init(){
  const actions=$("#canvas")?.closest("aside")?.querySelector(".canvas-actions");if(!actions||$("#projectControls"))return;
  const panel=document.createElement("section");panel.id="projectControls";panel.className="project-controls";
  panel.innerHTML='<h4>Editable projects · stored on this device</h4><label for="projectTitle">Project title</label><input id="projectTitle" maxlength="120" placeholder="Name your drawing"><button id="saveProject" type="button">Save editable project</button><label for="projectList">Saved projects for this learner</label><select id="projectList"><option value="">Loading projects…</option></select><button id="openProject" type="button">Open selected project</button><div class="project-portability"><button id="exportProject" type="button">Export selected project</button><label class="project-import-label" for="importProjectFile">Import project JSON</label><input id="importProjectFile" type="file" accept=".json,.drawmaster.json,application/json"></div><p id="projectStatus" role="status" aria-live="polite">Projects are stored locally and work offline after the app has loaded.</p>';
  actions.after(panel);
  $("#saveProject").addEventListener("click",async()=>{try{const now=Date.now(),selected=$("#projectList").value,old=selected?await DrawMasterProjectStore.get(selected):null;const title=$("#projectTitle").value.trim()||old?.title||((current?.title||"Drawing")+" — Studio project");const doc=snapshot();const p=await DrawMasterProjectStore.save({id:selected||makeId(),profileId:profile(),title,lessonId:current?.id||old?.lessonId||"",createdAt:old?.createdAt||now,updatedAt:now,document:doc});notify("Saved editable project locally: "+p.title);await refresh();$("#projectList").value=p.id}catch(e){notify("Project save failed: "+e.message)}});
  $("#openProject").addEventListener("click",async()=>{const id=$("#projectList").value;if(!id){notify("Choose a saved project first.");return}try{const p=await DrawMasterProjectStore.get(id);if(!p||p.profileId!==profile())throw new Error("Project not found for active learner.");const doc=DrawMasterDocumentModel.createDocument(p.document);if(window.DrawMasterLayers?.loadDocument)window.DrawMasterLayers.loadDocument(doc);else{strokes=doc.layers.flatMap(x=>x.strokes);redraw()}const lesson=lessons.find(x=>x.id===p.lessonId);if(lesson)current=lesson;$("#projectTitle").value=p.title;view("lesson");renderLesson();notify("Opened editable project: "+p.title)}catch(e){notify("Could not open project: "+e.message)}});
  $("#exportProject").addEventListener("click",exportSelected);
  $("#importProjectFile").addEventListener("change",async e=>{await importFile(e.target.files?.[0]);e.target.value=""});
  $("#projectList").addEventListener("change",()=>{const o=$("#projectList").selectedOptions[0];if(o?.value)$("#projectTitle").value=o.textContent.split(" · ")[0]});
  document.addEventListener("change",e=>{if(e.target?.id==="profileSelect"||e.target?.id==="welcomeProfileSelect")refresh()});
  refresh();
 }
 window.DrawMasterProjectStudio={refresh,saveAcademyDrawing,exportSelected,importFile};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();