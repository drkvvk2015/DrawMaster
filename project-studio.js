/* Editable project workflow for DrawMaster Studio. Local IndexedDB; no network dependency. */
(()=>{"use strict";
 const $=s=>document.querySelector(s);
 function id(){return "project-"+(crypto?.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10))}
 function profile(){return typeof activeStudent!=="undefined"&&activeStudent?.id?activeStudent.id:"default"}
 function notify(message){const node=$("#projectStatus");if(node)node.textContent=message}
 function documentSnapshot(){
  return {width:canvas.width,height:canvas.height,background:"#ffffff",activeLayerId:"drawing",layers:[{id:"drawing",name:"Drawing",visible:true,opacity:1,blendMode:"source-over",strokes:JSON.parse(JSON.stringify(strokes||[]))}]};
 }
 async function refresh(){
  const select=$("#projectList");if(!select)return;
  try{
   const rows=await window.DrawMasterProjectStore.list(profile());
   select.replaceChildren();
   if(!rows.length){const option=document.createElement("option");option.value="";option.textContent="No saved projects";select.append(option);return}
   rows.forEach(project=>{const option=document.createElement("option");option.value=project.id;option.textContent=project.title+" · "+new Date(project.updatedAt).toLocaleDateString();select.append(option)});
  }catch(error){notify("Project list unavailable: "+error.message)}
 }
 async function save(){
  const title=$("#projectTitle").value.trim()||((current?.title||"Drawing")+" — Studio project");
  try{
   const now=Date.now(),existing=$("#projectList").value;
   let createdAt=now;
   if(existing){const old=await window.DrawMasterProjectStore.get(existing);if(old)createdAt=old.createdAt}
   const project=await window.DrawMasterProjectStore.save({id:existing||id(),profileId:profile(),title,lessonId:current?.id||"",createdAt,updatedAt:now,document:documentSnapshot()});
   notify("Saved editable project locally: "+project.title);
   await refresh();$("#projectList").value=project.id;
  }catch(error){notify("Project save failed. Your existing drawing is unchanged. "+error.message)}
 }
 async function openProject(){
  const projectId=$("#projectList").value;if(!projectId){notify("Choose a saved project first.");return}
  try{
   const project=await window.DrawMasterProjectStore.get(projectId);
   if(!project||project.profileId!==profile()){notify("Project not found for the active learner.");return}
   const doc=window.DrawMasterDocumentModel.createDocument(project.document);
   const lesson=lessons.find(item=>item.id===project.lessonId);if(lesson)current=lesson;
   strokes=doc.layers.flatMap(layer=>layer.strokes);
   redraw();if(typeof saveDrawing==="function")saveDrawing();
   if(typeof view==="function")view("lesson");if(typeof renderLesson==="function")renderLesson();
   $("#projectTitle").value=project.title;notify("Opened editable project: "+project.title);
  }catch(error){notify("Could not open project: "+error.message)}
 }
 function init(){
  const actions=$("#canvas")?.parentElement?.querySelector(".canvas-actions");if(!actions||$("#projectControls"))return;
  const panel=document.createElement("section");panel.id="projectControls";panel.className="project-controls";
  panel.innerHTML='<h4>Editable projects · stored on this device</h4><label for="projectTitle">Project title</label><input id="projectTitle" maxlength="120" placeholder="Name your drawing"><button id="saveProject" type="button">Save editable project</button><label for="projectList">Saved projects for this learner</label><select id="projectList"><option value="">Loading projects…</option></select><button id="openProject" type="button">Open selected project</button><p id="projectStatus" role="status" aria-live="polite">Projects are stored locally and work offline after the app has loaded.</p>';
  actions.after(panel);
  $("#saveProject").addEventListener("click",save);$("#openProject").addEventListener("click",openProject);
  $("#projectList").addEventListener("change",()=>{const option=$("#projectList").selectedOptions[0];if(option&&option.value)$("#projectTitle").value=option.textContent.split(" · ")[0]});
  document.addEventListener("change",event=>{if(event.target?.id==="profileSelect"||event.target?.id==="welcomeProfileSelect")refresh()});
  refresh();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
