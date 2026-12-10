/* Local reference-image layer for DrawMaster Studio. Images never leave this browser. */
(()=>{"use strict";
 const $=s=>document.querySelector(s),MAX_BYTES=5*1024*1024,DB="DrawMasterReferenceImages",STORE="references";
 let dbPromise=null,objectUrl=null,opacity=.35,visible=true;
 const activeProject=()=>$("#projectList")?.value||"";
 const status=m=>{const n=$("#referenceStatus");if(n)n.textContent=m};
 function db(){if(dbPromise)return dbPromise;dbPromise=new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:"projectId"})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return dbPromise}
 async function request(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,mode),r=fn(tx.objectStore(STORE));r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.onabort=()=>reject(tx.error)})}
 function frame(){let wrap=$("#referenceCanvasWrap");if(wrap)return wrap;const canvas=$("#canvas");if(!canvas)return null;wrap=document.createElement("div");wrap.id="referenceCanvasWrap";wrap.className="reference-canvas-wrap";canvas.parentNode.insertBefore(wrap,canvas);wrap.append(canvas);const image=document.createElement("img");image.id="referenceImageLayer";image.alt="Imported drawing reference";image.draggable=false;wrap.insertBefore(image,canvas);return wrap}
 function render(record){const wrap=frame(),img=$("#referenceImageLayer");if(!wrap||!img)return;if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl=record?URL.createObjectURL(record.blob):null;img.src=objectUrl||"";img.hidden=!record||!visible;img.style.opacity=String(opacity);wrap.classList.toggle("has-reference",!!record)}
 async function setFile(file){const id=activeProject();if(!id)throw Error("Save the drawing as a project and select it before adding a reference.");if(!file) return;
  if(!["image/png","image/jpeg","image/webp"].includes(file.type))throw Error("Choose a PNG, JPEG or WebP image.");
  if(file.size>MAX_BYTES)throw Error("Reference image exceeds the 5 MB limit.");
  let bitmap;try{bitmap=await createImageBitmap(file)}catch{throw Error("Image could not be decoded. Choose a valid PNG, JPEG or WebP file.")}
  const {width,height}=bitmap;bitmap.close();if(width>12000||height>12000||width<1||height<1)throw Error("Image dimensions must not exceed 12,000 × 12,000 pixels.");
  const record={projectId:id,blob:file,type:file.type,width,height,updatedAt:Date.now()};
  await request("readwrite",s=>s.put(record));render(record);status("Reference image saved on this device for the selected project.");
 }
 async function load(){const id=activeProject();if(!id){render(null);return}const r=await request("readonly",s=>s.get(id));render(r||null);if(r)status("Local reference loaded · "+r.width+" × "+r.height);else status("No reference image is attached to this project.")}
 async function remove(){const id=activeProject();if(!id)return;await request("readwrite",s=>s.delete(id));render(null);status("Reference image removed from this device.");}
 function dataUrl(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)})}
 async function fromDataUrl(value,id){if(typeof value!=="string"||!/^data:image\/(png|jpeg|webp);base64,/i.test(value))throw Error("Invalid embedded reference image.");const response=await fetch(value);const blob=await response.blob();if(blob.size>MAX_BYTES)throw Error("Embedded reference image exceeds 5 MB.");const file=new File([blob],"reference-image",{type:blob.type});await setFileForProject(file,id)}
 async function setFileForProject(file,id){if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>MAX_BYTES)throw Error("Invalid or oversized embedded reference image.");const bitmap=await createImageBitmap(file);const width=bitmap.width,height=bitmap.height;bitmap.close();if(width>12000||height>12000)throw Error("Embedded reference dimensions are too large.");const r={projectId:id,blob:file,type:file.type,width,height,updatedAt:Date.now()};await request("readwrite",s=>s.put(r))}
 async function exportData(id){const r=await request("readonly",s=>s.get(id));return r?{dataUrl:await dataUrl(r.blob),type:r.type,width:r.width,height:r.height}:null}
 async function importData(data,id){if(data?.dataUrl)await fromDataUrl(data.dataUrl,id);if(activeProject()===id)await load()}
 function init(){const actions=$("#canvas")?.parentElement?.querySelector(".canvas-actions");if(!actions||$("#referenceControls"))return;frame();const panel=document.createElement("section");panel.id="referenceControls";panel.className="reference-controls";panel.innerHTML='<h4>Reference image · device-local</h4><label class="reference-file-label" for="referenceFile">Choose reference image</label><input id="referenceFile" type="file" accept="image/png,image/jpeg,image/webp"><label for="referenceOpacity">Reference opacity <output id="referenceOpacityValue">35%</output></label><input id="referenceOpacity" type="range" min="5" max="100" value="35"><div class="reference-actions"><button id="referenceVisibility" type="button" aria-pressed="true">Hide reference</button><button id="removeReference" type="button">Remove reference</button></div><p id="referenceStatus" role="status" aria-live="polite">Save and select a project before adding a reference. Images stay on this device.</p>';actions.after(panel);
  $("#referenceFile").addEventListener("change",async e=>{try{await setFile(e.target.files?.[0])}catch(err){status("Could not add reference: "+err.message)}e.target.value=""});
  $("#referenceOpacity").addEventListener("input",e=>{opacity=Number(e.target.value)/100;$("#referenceOpacityValue").textContent=e.target.value+"%";const img=$("#referenceImageLayer");if(img)img.style.opacity=String(opacity)});
  $("#referenceVisibility").addEventListener("click",()=>{visible=!visible;const img=$("#referenceImageLayer");if(img)img.hidden=!visible||!img.src;$("#referenceVisibility").textContent=visible?"Hide reference":"Show reference";$("#referenceVisibility").setAttribute("aria-pressed",String(visible))});
  $("#removeReference").addEventListener("click",()=>remove().catch(e=>status(e.message)));
  $("#projectList")?.addEventListener("change",()=>load().catch(e=>status("Could not load reference: "+e.message)));
  const originalOpen=$("#openProject");originalOpen?.addEventListener("click",()=>setTimeout(()=>load().catch(e=>status(e.message)),0));
  load().catch(e=>status("Reference storage unavailable: "+e.message));
 }
 window.DrawMasterReferenceImages={exportData,importData,load};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();