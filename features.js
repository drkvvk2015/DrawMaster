/* DrawMaster P1/P2 feature layer. Browser-local by design; not an authentication system. */
(()=>{
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const safeText=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const dbName="DrawMasterGallery",storeName="artworks";
 function openDB(){return new Promise((resolve,reject)=>{if(!("indexedDB"in window))return reject(new Error("IndexedDB unavailable"));const req=indexedDB.open(dbName,1);req.onupgradeneeded=()=>req.result.createObjectStore(storeName,{keyPath:"id",autoIncrement:true});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
 async function dbOp(mode,fn){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(storeName,mode),store=tx.objectStore(storeName),req=fn(store);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);tx.oncomplete=()=>db.close();tx.onerror=()=>reject(tx.error)})}
 const profile=()=>window.activeStudent?.id||"default";
 const lesson=()=>window.current?.id||"unknown";
 const getStrokes=()=>JSON.parse(JSON.stringify(window.strokes||[]));
 function svgData(){const step=window.current?.steps?.[window.step||0];if(!step)return "";return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 350"><g fill="none" stroke="#64748b" stroke-width="3">'+step[2]+'</g></svg>')}
 function setupTrace(){
  const canvas=$("#canvas");if(!canvas)return;
  const wrap=document.createElement("div");wrap.className="trace-wrap";canvas.parentNode.insertBefore(wrap,canvas);wrap.appendChild(canvas);
  const img=document.createElement("img");img.className="trace-layer";img.alt="Tracing guide overlay";wrap.appendChild(img);
  const toggle=$("#traceToggle"),opacity=$("#traceOpacity");
  const refresh=()=>{img.src=svgData();img.style.opacity=String(Number(opacity.value)/100);img.style.display=toggle.checked?"block":"none"};
  toggle.addEventListener("change",refresh);opacity.addEventListener("input",()=>img.style.opacity=String(Number(opacity.value)/100));
  const oldRender=window.renderLesson;window.renderLesson=function(){oldRender();refresh()};
 }
 async function listGallery(){
  const grid=$("#galleryGrid");if(!grid)return;
  try{
   const rows=await dbOp("readonly",s=>s.getAll()),mine=rows.filter(x=>x.profileId===profile()).sort((a,b)=>b.createdAt-a.createdAt);
   grid.innerHTML=mine.length?mine.map(x=>'<article class="gallery-card"><img src="'+x.image+'" alt="Saved drawing for '+safeText(x.lessonTitle)+'"><b>'+safeText(x.lessonTitle)+'</b><small>'+new Date(x.createdAt).toLocaleString()+'</small><div class="tools"><button data-restore="'+x.id+'">Open</button><button data-delete="'+x.id+'">Delete</button></div></article>').join(""):"<p>No saved drawings for this learner yet.</p>";
   grid.querySelectorAll("[data-restore]").forEach(b=>b.onclick=async()=>{const x=await dbOp("readonly",s=>s.get(Number(b.dataset.restore)));if(!x)return;window.current=window.lessons.find(l=>l.id===x.lessonId)||window.current;window.step=0;window.strokes=x.strokes;window.redraw();window.saveDrawing();window.view("lesson");window.renderLesson();});
   grid.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this saved drawing?"))return;await dbOp("readwrite",s=>s.delete(Number(b.dataset.delete)));listGallery()});
  }catch(e){grid.textContent="Gallery storage is unavailable in this browser. Export individual drawings as PNG instead."}
 }
 async function saveGallery(){
  const c=$("#canvas");if(!c)return;
  c.toBlob(async blob=>{if(!blob){$("#feedback").textContent="Could not save gallery preview.";return}
   const image=await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>resolve("");r.readAsDataURL(blob)});
   const record={profileId:profile(),lessonId:lesson(),lessonTitle:window.current.title,createdAt:Date.now(),image,strokes:getStrokes()};
   try{await dbOp("readwrite",s=>s.add(record));$("#feedback").textContent="Saved to your local drawing gallery.";listGallery()}
   catch(e){$("#feedback").textContent="Gallery storage is full or unavailable. Export this drawing as PNG."}
  },"image/png");
 }
 function report(){
  const box=$("#assessmentReport");if(!box)return;
  const done=(window.activeStudent?.done||[]).length,ratings=window.activeStudent?.ratings||[],avg=ratings.length?(ratings.reduce((n,r)=>n+Number(r.score||0),0)/ratings.length).toFixed(1):"—";
  const drawings=Object.keys(localStorage).filter(k=>k.startsWith("dm-drawing-"+profile()+"-")).length;
  const stats=[["Lessons completed",done],["Of available lessons",window.lessons.length],["Teacher ratings",ratings.length],["Average rating",avg],["Saved lesson drawings",drawings]];
  box.innerHTML=stats.map(([a,b])=>'<div class="report-stat"><b>'+safeText(b)+'</b><small>'+safeText(a)+'</small></div>').join("");
 }
 function csvExport(){
  const s=window.state,rows=[["username","display_name","lessons_completed","available_lessons","teacher_ratings","average_rating"]];
  (s.students||[]).forEach(p=>{const rs=p.ratings||[],avg=rs.length?(rs.reduce((n,r)=>n+Number(r.score||0),0)/rs.length).toFixed(2):"";rows.push([p.username,p.displayName,(p.done||[]).length,window.lessons.length,rs.length,avg])});
  const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\r\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="drawmaster-class-report.csv";a.click();URL.revokeObjectURL(url);
 }
 async function backup(){
  const data={schema:"drawmaster-backup-v1",createdAt:new Date().toISOString(),state:JSON.parse(JSON.stringify(window.state)),drawings:[]};
  for(const key of Object.keys(localStorage))if(key.startsWith("dm-drawing-")){try{data.drawings.push({key,value:JSON.parse(localStorage.getItem(key))})}catch{}}
  try{data.gallery=await dbOp("readonly",s=>s.getAll())}catch{data.gallery=[]}
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="drawmaster-full-backup.json";a.click();URL.revokeObjectURL(url);
  $("#privacyMessage").textContent="Backup exported. Keep this file private: it may contain learner labels, comments and artwork.";
 }
 async function restore(file){
  const msg=$("#privacyMessage");try{
   const data=JSON.parse(await file.text());if(data.schema!=="drawmaster-backup-v1"||!data.state||!Array.isArray(data.state.students)||!Array.isArray(data.drawings))throw new Error("Unsupported or incomplete backup file.");
   if(!confirm("Restore this backup? Current local learner data will be replaced."))return;
   localStorage.setItem("dm-state",JSON.stringify(data.state));
   for(const k of Object.keys(localStorage))if(k.startsWith("dm-drawing-"))localStorage.removeItem(k);
   data.drawings.forEach(x=>{if(typeof x.key==="string"&&x.key.startsWith("dm-drawing-"))localStorage.setItem(x.key,JSON.stringify(x.value))});
   if(Array.isArray(data.gallery)){try{await dbOp("readwrite",s=>{const q=s.clear();return q});for(const item of data.gallery)await dbOp("readwrite",s=>s.add(item))}catch{}}
   msg.textContent="Backup restored. Reloading the app.";location.reload();
  }catch(e){msg.textContent="Restore failed: "+e.message}
 }
 function deleteProfile(){
  const student=window.activeStudent;if(!student)return;
  if(window.state.students.length<2){$("#privacyMessage").textContent="Create another learner profile before deleting the only profile.";return}
  if(!confirm("Permanently delete this learner profile, its local drawings and ratings?"))return;
  const id=student.id;window.state.students=window.state.students.filter(x=>x.id!==id);
  for(const key of Object.keys(localStorage))if(key.startsWith("dm-drawing-"+id+"-"))localStorage.removeItem(key);
  window.state.activeStudent=window.state.students[0].id;window.state.done=window.state.students[0].done||[];window.state.assignments=window.state.students[0].assignments||[];
  window.save();location.reload();
 }
 function refresh(){listGallery();report()}
 document.addEventListener("DOMContentLoaded",()=>{
  setupTrace();
  $("#saveGallery")?.addEventListener("click",saveGallery);$("#refreshGallery")?.addEventListener("click",listGallery);
  $("#exportClassCsv")?.addEventListener("click",csvExport);$("#backupAll")?.addEventListener("click",backup);
  $("#restoreBackup")?.addEventListener("change",e=>{if(e.target.files?.[0])restore(e.target.files[0])});
  $("#deleteActiveProfile")?.addEventListener("click",deleteProfile);
  const oldTeacher=window.teacher;window.teacher=function(){oldTeacher();report();listGallery()};
  const oldProfile=window.renderProfile;window.renderProfile=function(){oldProfile();report();listGallery()};
  refresh();
 });
})();
