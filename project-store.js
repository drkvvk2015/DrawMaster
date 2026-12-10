/* DrawMaster local editable project repository. IndexedDB only; no network calls. */
(function(root){
 "use strict";
 const DB_NAME="DrawMasterProjects",DB_VERSION=1,STORE="projects";
 function openDB(){
  return new Promise((resolve,reject)=>{
   if(!root.indexedDB)return reject(new Error("IndexedDB is not available"));
   const request=root.indexedDB.open(DB_NAME,DB_VERSION);
   request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(STORE)){const store=db.createObjectStore(STORE,{keyPath:"id"});store.createIndex("profileId","profileId",{unique:false});store.createIndex("updatedAt","updatedAt",{unique:false})}};
   request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error("Could not open project storage"));
   request.onblocked=()=>reject(new Error("Project storage upgrade is blocked by another open tab"));
  });
 }
 function transact(mode,action){
  return openDB().then(db=>new Promise((resolve,reject)=>{
   let result,requestError=null;const tx=db.transaction(STORE,mode),objectStore=tx.objectStore(STORE);
   try{const request=action(objectStore);if(request){request.onsuccess=()=>{result=request.result};request.onerror=()=>{requestError=request.error}}}
   catch(error){try{tx.abort()}catch{}db.close();reject(error);return}
   tx.oncomplete=()=>{db.close();resolve(result)};
   tx.onabort=()=>{db.close();reject(requestError||tx.error||new Error("Project transaction aborted"))};
   tx.onerror=()=>{requestError=requestError||tx.error};
  }));
 }
 function model(){if(!root.DrawMasterDocumentModel)throw new Error("Document model module is not loaded");return root.DrawMasterDocumentModel}
 function save(input){
  let project;try{project=model().createProject(input)}catch(error){return Promise.reject(error)}
  return transact("readwrite",store=>store.put(project)).then(()=>project);
 }
 function get(id){return transact("readonly",store=>store.get(String(id)))}
 function list(profileId){return transact("readonly",store=>store.index("profileId").getAll(String(profileId))).then(rows=>rows.sort((a,b)=>b.updatedAt-a.updatedAt))}
 function remove(id){return transact("readwrite",store=>store.delete(String(id)))}
 root.DrawMasterProjectStore={save,get,list,remove};
})(typeof window!=="undefined"?window:globalThis);
