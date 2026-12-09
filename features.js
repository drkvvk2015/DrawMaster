/* DrawMaster P1/P2 feature layer. Browser-local by design; not an authentication system. */
(()=>{
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const safeText=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const dbName="DrawMasterGallery",storeName="artworks";
 function openDB(){return new Promise((resolve,reject)=>{if(!("indexedDB"in window))return reject(new Error("IndexedDB unavailable"));const req=indexedDB.open(dbName,1);req.onupgradeneeded=()=>req.result.createObjectStore(storeName,{keyPath:"id",autoIncrement:true});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
 async function dbOp(mode,fn){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(storeName,mode),store=tx.objectStore(storeName);let result,requestError=null,req;try{req=fn(store)}catch(e){db.close();reject(e);return}if(req){req.onsuccess=()=>{result=req.result};req.onerror=()=>{requestError=req.error}}tx.oncomplete=()=>{db.close();resolve(result)};tx.onabort=()=>{db.close();reject(requestError||tx.error||new Error("Database transaction aborted"))};tx.onerror=()=>{requestError=requestError||tx.error}})}
 const profile=()=>activeStudent?.id||"default";
 const lesson=()=>current?.id||"unknown";
 const getStrokes=()=>JSON.parse(JSON.stringify(strokes||[]));
 function svgData(){const currentStep=current?.steps?.[step||0];if(!currentStep)return "";return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 350"><g fill="none" stroke="#64748b" stroke-width="3">'+currentStep[2]+'</g></svg>')}
 function setupTrace(){
  const canvas=$("#canvas");if(!canvas)return;
  const wrap=document.createElement("div");wrap.className="trace-wrap";canvas.parentNode.insertBefore(wrap,canvas);wrap.appendChild(canvas);
  const img=document.createElement("img");img.className="trace-layer";img.alt="Tracing guide overlay";wrap.appendChild(img);
  const toggle=$("#traceToggle"),opacity=$("#traceOpacity");
  const refresh=()=>{img.src=svgData();img.style.opacity=String(Number(opacity.value)/100);img.style.display=toggle.checked?"block":"none"};
  toggle.addEventListener("change",refresh);opacity.addEventListener("input",()=>img.style.opacity=String(Number(opacity.value)/100));
  const oldRender=renderLesson;renderLesson=function(){oldRender();refresh()};
 }
 async function listGallery(){
  const grid=$("#galleryGrid");if(!grid)return;
  try{
   const rows=await dbOp("readonly",s=>s.getAll()),mine=rows.filter(x=>x.profileId===profile()).sort((a,b)=>b.createdAt-a.createdAt);
   grid.replaceChildren();
   if(!mine.length){const empty=document.createElement("p");empty.textContent="No saved drawings for this learner yet.";grid.append(empty);return}
   mine.forEach(x=>{
    const card=document.createElement("article");card.className="gallery-card";
    const img=document.createElement("img");img.alt="Saved drawing for "+String(x.lessonTitle||"lesson");
    if(typeof x.image==="string"&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(x.image))img.src=x.image;
    const title=document.createElement("b");title.textContent=String(x.lessonTitle||"Untitled drawing").slice(0,120);
    const date=document.createElement("small");date.textContent=new Date(Number(x.createdAt)||Date.now()).toLocaleString();
    const tools=document.createElement("div");tools.className="tools";
    const open=document.createElement("button");open.type="button";open.textContent="Open";
    open.addEventListener("click",async()=>{const item=await dbOp("readonly",st=>st.get(Number(x.id)));if(!item||!Array.isArray(item.strokes))return;current=lessons.find(l=>l.id===item.lessonId)||current;if(!current)return;step=0;strokes=item.strokes;redraw();saveDrawing();view("lesson");renderLesson()});
    const del=document.createElement("button");del.type="button";del.textContent="Delete";
    del.addEventListener("click",async()=>{if(!confirm("Delete this saved drawing?"))return;await dbOp("readwrite",st=>st.delete(Number(x.id)));await listGallery()});
    tools.append(open,del);card.append(img,title,date,tools);grid.append(card);
   });
  }catch(e){grid.textContent="Gallery storage is unavailable in this browser. Export individual drawings as PNG instead."}
 }
 async function saveGallery(){
  const c=$("#canvas");if(!c)return;
  const profileId=profile(),lessonId=lesson(),lessonTitle=String(current?.title||"Drawing").slice(0,120),savedStrokes=getStrokes();
  c.toBlob(async blob=>{if(!blob){$("#feedback").textContent="Could not save gallery preview.";return}
   try{
    const image=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(new Error("Could not read drawing preview."));r.readAsDataURL(blob)});
    const record={profileId,lessonId,lessonTitle,createdAt:Date.now(),image,strokes:savedStrokes};
    await dbOp("readwrite",s=>s.add(record));$("#feedback").textContent="Saved to your local drawing gallery.";await listGallery();
   }catch(e){$("#feedback").textContent="Gallery storage is full or unavailable. Export this drawing as PNG."}
  },"image/png");
 }
 function report(){
  const box=$("#assessmentReport");if(!box)return;
  const done=(activeStudent?.done||[]).length,ratings=activeStudent?.ratings||[],avg=ratings.length?(ratings.reduce((n,r)=>n+Number(r.score||0),0)/ratings.length).toFixed(1):"—";
  const drawings=Object.keys(localStorage).filter(k=>k.startsWith("dm-drawing-"+profile()+"-")).length;
  const stats=[["Lessons completed",done],["Of available lessons",lessons.length],["Teacher ratings",ratings.length],["Average rating",avg],["Saved lesson drawings",drawings]];
  box.innerHTML=stats.map(([a,b])=>'<div class="report-stat"><b>'+safeText(b)+'</b><small>'+safeText(a)+'</small></div>').join("");
 }
 function csvExport(){
  const s=state,rows=[["username","display_name","lessons_completed","available_lessons","teacher_ratings","average_rating"]];
  (s.students||[]).forEach(p=>{const rs=p.ratings||[],avg=rs.length?(rs.reduce((n,r)=>n+Number(r.score||0),0)/rs.length).toFixed(2):"";rows.push([p.username,p.displayName,(p.done||[]).length,lessons.length,rs.length,avg])});
  const csv=rows.map(row=>row.map(v=>{let value=String(v??"");if(/^[\\s\\u0000-\\u001f]*[=+@-]/.test(value))value="\'"+value;return '"' + value.replace(/"/g,'""') + '"' }).join(",")).join("\r\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="drawmaster-class-report.csv";a.click();URL.revokeObjectURL(url);
 }
 async function backup(){
  const button=$("#backupAll"),msg=$("#privacyMessage");
  try{
   const data={schema:"drawmaster-backup-v1",createdAt:new Date().toISOString(),state:JSON.parse(JSON.stringify(state)),drawings:[]};
   for(const key of Object.keys(localStorage))if(key.startsWith("dm-drawing-")){const value=localStorage.getItem(key);if(value===null)continue;data.drawings.push({key,value:JSON.parse(value)})}
   data.gallery=await dbOp("readonly",s=>s.getAll());
   const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="drawmaster-full-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
   msg.textContent="Backup exported. Keep this file private: it may contain learner labels, comments and artwork.";
  }catch(e){msg.textContent="Backup could not be completed. No backup was exported; check browser storage and try again."}
 }
 async function replaceGallery(records){
  const db=await openDB();
  return new Promise((resolve,reject)=>{
   const tx=db.transaction(storeName,"readwrite"),store=tx.objectStore(storeName);
   tx.oncomplete=()=>{db.close();resolve()};
   tx.onabort=()=>{db.close();reject(tx.error||new Error("Gallery transaction aborted"))};
   tx.onerror=()=>{};
   store.clear();
   records.forEach(record=>store.add(record));
  });
 }
 function sanitizeStrokes(value){
  if(!Array.isArray(value)||value.length>10000)throw new Error("Backup contains invalid drawing strokes.");
  return value.map(stroke=>{
   if(!stroke||!Array.isArray(stroke.points)||stroke.points.length>20000)throw new Error("Backup contains an invalid stroke.");
   const size=Number(stroke.size);if(!Number.isFinite(size)||size<1||size>100)throw new Error("Backup contains an invalid brush size.");
   const tool=stroke.tool==="eraser"?"eraser":"pen",color=typeof stroke.color==="string"&&/^#[0-9a-f]{6}$/i.test(stroke.color)?stroke.color:"#263754";
   const points=stroke.points.map(p=>{const x=Number(p?.x),y=Number(p?.y);if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>1200||y>900)throw new Error("Backup contains invalid drawing coordinates.");return {x,y,pressure:Math.max(0,Math.min(1,Number(p.pressure)||0.5))}});
   return {tool,color,size,points};
  });
 }
 async function restore(file){
  const msg=$("#privacyMessage");let priorState=null,priorDrawings=[],priorGallery=[];
  try{
   const raw=JSON.parse(await file.text());if(!raw||raw.schema!=="drawmaster-backup-v1"||!raw.state||!Array.isArray(raw.state.students)||!Array.isArray(raw.drawings)||raw.drawings.length>5000)throw new Error("Unsupported or incomplete backup file.");
   const validId=x=>typeof x==="string"&&x.length<=100&&/^[a-zA-Z0-9_-]+$/.test(x);
   const students=raw.state.students.map(p=>{if(!p||!validId(p.id))throw new Error("Backup contains an invalid learner profile.");return {id:p.id,username:String(p.username||"").slice(0,40),displayName:String(p.displayName||"").slice(0,80),interests:Array.isArray(p.interests)?p.interests.filter(x=>typeof x==="string").slice(0,10).map(x=>x.slice(0,40)):[],done:Array.isArray(p.done)?p.done.filter(x=>typeof x==="string"&&x.length<=100).slice(0,500):[],assignments:Array.isArray(p.assignments)?p.assignments.slice(0,500):[],ratings:Array.isArray(p.ratings)?p.ratings.slice(0,500):[]}});
   if(!students.length)throw new Error("Backup must contain at least one learner.");
   const allowedKeys=raw.drawings.map(x=>{if(!x||typeof x.key!=="string"||!/^dm-drawing-[a-zA-Z0-9_-]+-[a-zA-Z0-9_-]+$/.test(x.key))throw new Error("Backup contains an invalid drawing key.");return {key:x.key,value:sanitizeStrokes(x.value)}});
   const active=students.find(p=>p.id===raw.state.activeStudent)||students[0];
   const restoredState={students,activeStudent:active.id,done:active.done,assignments:active.assignments};
   const gallery=[];
   if(raw.gallery!==undefined&&!Array.isArray(raw.gallery))throw new Error("Backup gallery data is invalid.");
   if((raw.gallery||[]).length>5000)throw new Error("Backup contains too many gallery records.");
   for(const item of raw.gallery||[]){
    if(!item||!validId(String(item.profileId||""))||typeof item.image!=="string"||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(item.image)||item.image.length>5*1024*1024)throw new Error("Backup contains an invalid gallery image.");
    gallery.push({profileId:item.profileId,lessonId:String(item.lessonId||"").slice(0,100),lessonTitle:String(item.lessonTitle||"").slice(0,120),createdAt:Number(item.createdAt)||Date.now(),image:item.image,strokes:sanitizeStrokes(item.strokes)});
   }
   if(!confirm("Restore this backup? Current local learner data will be replaced."))return;
   priorState=localStorage.getItem("dm-state");priorDrawings=Object.keys(localStorage).filter(k=>k.startsWith("dm-drawing-")).map(k=>[k,localStorage.getItem(k)]);
   priorGallery=await dbOp("readonly",s=>s.getAll());
   try{
    localStorage.setItem("dm-state",JSON.stringify(restoredState));
    for(const k of Object.keys(localStorage))if(k.startsWith("dm-drawing-"))localStorage.removeItem(k);
    allowedKeys.forEach(x=>localStorage.setItem(x.key,JSON.stringify(x.value)));
    await replaceGallery(gallery);
   }catch(storageError){
    if(priorState===null)localStorage.removeItem("dm-state");else localStorage.setItem("dm-state",priorState);
    for(const k of Object.keys(localStorage))if(k.startsWith("dm-drawing-"))localStorage.removeItem(k);
    priorDrawings.forEach(([k,v])=>localStorage.setItem(k,v));
    try{await replaceGallery(priorGallery)}catch(rollbackError){console.error("Gallery rollback failed",rollbackError)}
    throw storageError;
   }
   msg.textContent="Backup restored. Reloading the app.";location.reload();
  }catch(e){msg.textContent="Restore failed: "+e.message}
 }
 async function deleteProfile(){
  const student=activeStudent;if(!student)return;
  if(state.students.length<2){$("#privacyMessage").textContent="Create another learner profile before deleting the only profile.";return}
  if(!confirm("Permanently delete this learner profile, its local drawings and ratings?"))return;
  const id=student.id;state.students=state.students.filter(x=>x.id!==id);
  for(const key of Object.keys(localStorage))if(key.startsWith("dm-drawing-"+id+"-"))localStorage.removeItem(key);
  try{const records=await dbOp("readonly",s=>s.getAll());for(const item of records)if(item.profileId===id)await dbOp("readwrite",s=>s.delete(item.id))}catch(e){$("#privacyMessage").textContent="Learner removed, but some gallery items could not be deleted.";return}
  state.activeStudent=state.students[0].id;state.done=state.students[0].done||[];state.assignments=state.students[0].assignments||[];
  save();location.reload();
 }
 function refresh(){listGallery();report()}
 document.addEventListener("DOMContentLoaded",()=>{
  home();progress();setupTrace();
  $("#saveGallery")?.addEventListener("click",saveGallery);$("#refreshGallery")?.addEventListener("click",listGallery);
  $("#exportClassCsv")?.addEventListener("click",csvExport);$("#backupAll")?.addEventListener("click",backup);
  $("#restoreBackup")?.addEventListener("change",e=>{if(e.target.files?.[0])restore(e.target.files[0])});
  $("#deleteActiveProfile")?.addEventListener("click",deleteProfile);
  const oldTeacher=teacher;teacher=function(){oldTeacher();report();listGallery()};
  const oldProfile=renderProfile;renderProfile=function(){oldProfile();report();listGallery()};
  refresh();
 });
})();
