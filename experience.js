/* DrawMaster interactive experience: speech tutor + camera sketch review. */
(()=>{"use strict";
const $=s=>document.querySelector(s);
let voiceEnabled=true,reviewUrl="",rotation=0;
function addHomeTiles(){
 const home=$("#home");if(!home||$("#dmHomeTools"))return;
 const section=document.createElement("section");section.id="dmHomeTools";section.innerHTML='<h2>Choose your creative adventure ✨</h2><div class="dm-home-tools"><button class="dm-tile" id="dmGoLearn"><b>📚 Guided lessons</b><span>Learn with colourful step-by-step drawing cards</span></button><button class="dm-tile" id="dmGoPractice"><b>✏️ Practice studio</b><span>Open your canvas and draw freely</span></button><button class="dm-tile" id="dmGoReview"><b>📷 Review my sketch</b><span>Photograph paper artwork and get a practice plan</span></button></div>';
 const anchor=home.querySelector(".profile-panel");if(anchor)anchor.after(section);else home.prepend(section);
 $("#dmGoLearn").onclick=()=>$("#levels")?.scrollIntoView({behavior:"smooth"});
 $("#dmGoPractice").onclick=()=>$("#continue")?.click();
 $("#dmGoReview").onclick=()=>{document.querySelector("#cameraShortcut")?.click();setTimeout(()=>$("#dmSketchFile")?.focus(),250)};
}
function voicePanel(){
 const lesson=$("#lesson");if(!lesson||$("#dmVoicePanel"))return;
 const panel=document.createElement("section");panel.className="dm-voice";panel.id="dmVoicePanel";
 panel.innerHTML='<strong>🎧 Voice drawing tutor</strong><button type="button" id="dmSpeak">▶ Play instructions</button><button type="button" id="dmPause">Ⅱ Pause</button><button type="button" id="dmStop">■ Stop</button><label>Voice <select id="dmVoiceLang"><option value="en-IN">English (India)</option><option value="en-US">English (US)</option><option value="ta-IN">தமிழ்</option></select></label><label>Speed <select id="dmVoiceRate"><option value="0.85">Slow</option><option value="1" selected>Normal</option><option value="1.15">Fast</option></select></label><span id="dmVoiceStatus" aria-live="polite">Ready when you are.</span>';
 const head=lesson.querySelector(".lesson-head");if(head)head.after(panel);else lesson.prepend(panel);
 const say=(restart=false)=>{if(!("speechSynthesis"in window)){ $("#dmVoiceStatus").textContent="Speech is not supported in this browser.";return}
 if(window.speechSynthesis.paused&&!restart){window.speechSynthesis.resume();$("#dmVoiceStatus").textContent="Resumed.";return}
 window.speechSynthesis.cancel();
 const title=$("#lessonTitle")?.textContent||"Drawing lesson",step=$("#stepTitle")?.textContent||"",instruction=$("#instruction")?.textContent||"";
 const utterance=new SpeechSynthesisUtterance(title+". Step: "+step+". "+instruction+". Take your time and draw lightly first.");
 utterance.lang=$("#dmVoiceLang").value;utterance.rate=Number($("#dmVoiceRate").value);
 utterance.onstart=()=>$("#dmVoiceStatus").textContent="Speaking…";utterance.onend=()=>$("#dmVoiceStatus").textContent="Step guidance complete.";
 utterance.onerror=()=>$("#dmVoiceStatus").textContent="Voice playback unavailable. You can still read the instructions.";
 window.speechSynthesis.speak(utterance);
 };
 $("#dmSpeak").onclick=say;$("#dmPause").onclick=()=>{if(window.speechSynthesis?.speaking){window.speechSynthesis.pause();$("#dmVoiceStatus").textContent="Paused."}};
 $("#dmStop").onclick=()=>{window.speechSynthesis?.cancel();$("#dmVoiceStatus").textContent="Stopped."};
 document.addEventListener("click",e=>{if(e.target.closest("#next,#prev")){const wasActive=!!(window.speechSynthesis?.speaking||window.speechSynthesis?.pending||window.speechSynthesis?.paused);window.speechSynthesis?.cancel();setTimeout(()=>{if(wasActive&&!lesson.hidden)say(true)},120)}});
 const visibilityObserver=new MutationObserver(()=>{if(lesson.hidden){window.speechSynthesis?.cancel();$("#dmVoiceStatus").textContent="Tutor stopped."}});
 visibilityObserver.observe(lesson,{attributes:true,attributeFilter:["hidden"]});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)window.speechSynthesis?.cancel()});
}
function sketchReview(){
 const camera=$("#camera");if(!camera||$("#dmSketchReview"))return;
 const panel=document.createElement("section");panel.className="dm-review";panel.id="dmSketchReview";
 panel.innerHTML='<h2>📸 Submit a pencil sketch</h2><p>Take a photo or choose an image of your paper drawing. It stays on this device unless you separately choose optional AI feedback and confirm permission.</p><label>Select sketch image <input id="dmSketchFile" type="file" accept="image/*" capture="environment"></label><div class="dm-review-preview"><div><b>Your sketch</b><img id="dmSketchPreview" alt="Uploaded sketch preview"></div><div><b>Current lesson reference</b><div id="dmReferencePreview" class="dm-reference-preview">Open a lesson to view its reference here.</div></div></div><div class="dm-review-actions"><button type="button" id="dmRotate">↻ Rotate 90°</button><button type="button" id="dmResetPhoto">Remove photo</button><button type="button" class="primary" id="dmReviewBtn">Create my improvement plan</button></div><h3>Self-check your drawing</h3><div class="dm-review-checks"><label><input type="checkbox" value="proportion"> Shapes and proportions look balanced</label><label><input type="checkbox" value="placement"> Main parts are placed correctly</label><label><input type="checkbox" value="lines"> Lines are smooth and controlled</label><label><input type="checkbox" value="details"> I included the important details</label><label><input type="checkbox" value="shading"> Light and dark areas are visible</label></div><div id="dmReviewFeedback" aria-live="polite" class="dm-review-note">Choose a photo to begin.</div><p class="notice">This offline review uses your checklist to suggest practice priorities. It does not claim to recognise objects, compare drawing accuracy, or provide AI scoring. AI image assessment requires a separately configured vision model.</p>';
 camera.append(panel);
 $("#dmSketchFile").addEventListener("change",e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith("image/")){alert("Please select an image file.");return}if(reviewUrl)URL.revokeObjectURL(reviewUrl);reviewUrl=URL.createObjectURL(file);rotation=0;$("#dmSketchPreview").src=reviewUrl;$("#dmSketchPreview").style.transform="rotate(0deg)";$("#dmReviewFeedback").textContent="Photo ready. Tick the skills that are already going well; leave areas needing practice unchecked.";});
 $("#dmRotate").onclick=()=>{rotation=(rotation+90)%360;$("#dmSketchPreview").style.transform="rotate("+rotation+"deg)"};
 $("#dmResetPhoto").onclick=()=>{if(reviewUrl)URL.revokeObjectURL(reviewUrl);reviewUrl="";$("#dmSketchFile").value="";$("#dmSketchPreview").removeAttribute("src");$("#dmReviewFeedback").textContent="Photo removed from this review."};
 $("#dmReviewBtn").onclick=()=>{if(!reviewUrl){$("#dmReviewFeedback").textContent="Please capture or choose a sketch first.";return}
 const checked=[...panel.querySelectorAll('.dm-review-checks input:checked')].map(x=>x.value),tips={proportion:"Compare the width and height of the main shapes. Lightly redraw the overall construction.",placement:"Check spacing and alignment. Use a light centre line or simple guide shapes.",lines:"Practise slow, confident strokes. Build the outline with light marks before darkening it.",details:"Look carefully at the reference and add one small detail at a time.",shading:"Choose one light source and build three tones: light, mid-tone and shadow."};
 const todo=Object.entries(tips).filter(([k])=>!checked.includes(k)).map(([,v])=>v);
 $("#dmReviewFeedback").innerHTML=todo.length?"<b>Your next practice plan</b><ol>"+todo.map(x=>"<li>"+x+"</li>").join("")+"</ol>":"<b>Great self-review!</b> You checked every skill area. Try a more detailed version or a new lesson.";
 };
 document.addEventListener("click",e=>{if(e.target.closest("#cameraShortcut"))setTimeout(()=>{const ref=$("#guide");const box=$("#dmReferencePreview");if(ref&&box){box.innerHTML=ref.innerHTML||"No lesson reference is currently open."}},250)});
}
document.addEventListener("DOMContentLoaded",()=>{addHomeTiles();voicePanel();sketchReview();});
})();