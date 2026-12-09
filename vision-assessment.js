/* Optional opt-in AI sketch feedback. Images leave the device only after explicit consent + button click. */
(()=>{"use strict";
const $=s=>document.querySelector(s);
function mount(){
 const panel=$("#dmSketchReview");if(!panel||$("#dmAiConsent"))return;
 const section=document.createElement("section");section.className="dm-ai-panel";
 section.innerHTML='<h3>✨ Optional AI visual feedback</h3><p>The AI can describe visible strengths and suggest improvements. It cannot reliably grade artistic ability or compare against the lesson reference unless a reference image is also supplied.</p><label class="dm-ai-consent" id="dmAiConsent"><input type="checkbox" id="dmAiAgree"> I have permission to share this sketch with the configured AI provider. I understand the image will be sent off this device for analysis.</label><p class="dm-ai-warning">Privacy: do not submit identifiable photos of children or sensitive information. Check the provider terms and data controls before use. Google AI Studio free-tier content may be used to improve Google products; use an eligible paid tier and review its terms if that is not acceptable.</p><button type="button" class="primary" id="dmAiAssess">Send sketch for AI feedback</button><p id="dmAiStatus" role="status" aria-live="polite">AI assessment is optional and requires a configured secure backend.</p><div id="dmAiResult" aria-live="polite"></div>';
 panel.append(section);
 $("#dmAiAssess").addEventListener("click",async()=>{
   const file=$("#dmSketchFile")?.files?.[0];
   if(!file){$("#dmAiStatus").textContent="Choose a sketch image first.";return}
   if(!$("#dmAiAgree").checked){$("#dmAiStatus").textContent="Please confirm permission and third-party processing before sending.";return}
   if(!["image/jpeg","image/png","image/webp"].includes(file.type)){ $("#dmAiStatus").textContent="Use a JPEG, PNG or WebP image.";return}
   if(file.size>2*1024*1024){$("#dmAiStatus").textContent="Please choose an image smaller than 2 MB.";return}
   const button=$("#dmAiAssess");button.disabled=true;$("#dmAiStatus").textContent="Preparing your sketch…";$("#dmAiResult").replaceChildren();
   try{
     const imageDataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error("Could not read image."));reader.readAsDataURL(file)});
     if(!$("#dmAiAgree").checked||$("#dmSketchFile")?.files?.[0]!==file)throw new Error("Consent was withdrawn or the sketch changed. Nothing was sent.");
     $("#dmAiStatus").textContent="Sending securely to the configured AI service…";
     const response=await fetch("/api/assess-sketch",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({imageDataUrl,lessonTitle:$("#lessonTitle")?.textContent||"Free drawing practice",lessonInstructions:$("#instruction")?.textContent||""})});
     const data=await response.json().catch(()=>({}));
     if(!response.ok)throw new Error(data.error||"AI assessment is unavailable.");
     const f=data.feedback||{},root=$("#dmAiResult");
     const add=(tag,value)=>{if(!value)return;const el=document.createElement(tag);el.textContent=value;root.append(el)};
     add("h4","Your drawing feedback");add("p",f.summary);
     if(Array.isArray(f.strengths)&&f.strengths.length){add("h4","What is working well");const ul=document.createElement("ul");f.strengths.forEach(x=>{const li=document.createElement("li");li.textContent=x;ul.append(li)});root.append(ul)}
     if(Array.isArray(f.improvements)&&f.improvements.length){add("h4","Ideas to improve");const ol=document.createElement("ol");f.improvements.forEach(x=>{const li=document.createElement("li");li.textContent=x;ol.append(li)});root.append(ol)}
     add("h4","Next practice exercise");add("p",f.nextExercise);add("p",f.encouragement);const note=document.createElement("small");note.textContent=data.disclaimer||"AI feedback may be inaccurate.";root.append(note);
     $("#dmAiStatus").textContent="Feedback received. Your image was sent to the configured AI provider.";
   }catch(error){$("#dmAiStatus").textContent=error.message+" Your offline self-review is still available."}
   finally{button.disabled=false}
 });
}
document.addEventListener("DOMContentLoaded",mount);
})();
