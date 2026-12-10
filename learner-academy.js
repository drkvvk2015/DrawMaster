/* DrawMaster learner academy: offline profile progress, trial draw and five-lesson exams.
   Scores are rubric-based self/teacher assessments, never represented as AI/objective grading. */
(()=>{"use strict";
const $=s=>document.querySelector(s),KEY="dm-academy-v1";
const rubric=[["Shape & proportion","Are the main forms sized and placed in a balanced way?"],["Line control","Are outlines deliberate, clear and reasonably smooth?"],["Observation","Does the drawing include the important parts of the prompt?"],["Detail & finish","Are useful details added without overcrowding?"],["Effort & completion","Did the learner complete the task with care?"]];
let mode="trial",started=0,points=0,active=false,examDue=false;
const bridge=()=>window.DrawMasterAcademyBridge;
function profile(){return bridge()?.getProfile?.()||null}
function ensure(){const p=profile();if(!p)return null;p.academy=p.academy||{assessments:[],completedSinceExam:0,skillLevel:"Beginner",bestScore:0};p.academy.assessments=Array.isArray(p.academy.assessments)?p.academy.assessments:[];p.academy.completedSinceExam=Number(p.academy.completedSinceExam)||0;return p}
function save(){bridge()?.saveProfile?.();render()}
function tier(score){return score>=90?"Master Artist":score>=80?"Advanced Artist":score>=65?"Developing Artist":score>=45?"Emerging Artist":"Beginner"}
function rank(score){return score>=90?"Diamond":score>=80?"Gold":score>=65?"Silver":score>=45?"Bronze":"Starter"}
function render(){
 const p=ensure(),root=$("#home");if(!root)return;
 let panel=$("#learnerAcademy");if(!panel){panel=document.createElement("section");panel.id="learnerAcademy";panel.className="academy-panel";panel.setAttribute("aria-labelledby","academyTitle");const anchor=$("#profilePanel")||root.querySelector(".profile-panel");(anchor||root.firstElementChild)?.after(panel)}
 if(!p){panel.innerHTML='<h2 id="academyTitle">Your drawing journey</h2><p>Create or select a learner profile to start your trial drawing and track skill progress.</p>';return}
 const a=p.academy,ass=a.assessments,latest=ass[ass.length-1],due=a.completedSinceExam>=5;
 panel.innerHTML='<div class="academy-heading"><div><p class="eyebrow">DRAWMASTER SKILL TRACKER</p><h2 id="academyTitle">Your artist dashboard</h2><p>Welcome, <b>'+esc(p.displayName)+'</b> · @'+esc(p.username)+'</p></div><span class="academy-rank">'+rank(a.bestScore)+' rank</span></div><div class="academy-stats"><div><b>'+a.bestScore+'/100</b><small>Best assessment</small></div><div><b>'+esc(a.skillLevel)+'</b><small>Current skill level</small></div><div><b>'+ass.length+'</b><small>Assessments</small></div><div><b>'+a.completedSinceExam+'/5</b><small>Lessons to next exam</small></div></div><div class="academy-progress"><i style="width:'+Math.min(100,a.completedSinceExam/5*100)+'%"></i></div><div class="academy-actions"><button id="trialDraw" type="button">✏️ Start trial draw</button><button id="takeExam" type="button" '+(due?'':'disabled')+'>🏅 '+(due?'Take your 5-lesson exam':'Exam unlocks after 5 lessons')+'</button></div><p class="academy-note">'+(due?'Your checkpoint exam is ready.':'Complete '+(5-a.completedSinceExam)+' more lesson(s) to unlock the next drawing exam.')+'</p><div class="academy-latest">'+(latest?'<b>Latest result:</b> '+latest.score+'/100 · '+esc(latest.level)+' · '+esc(latest.date):'Complete a trial drawing to establish your starting level.')+'</div><div class="academy-history">'+ass.slice(-5).reverse().map(x=>'<span>'+esc(x.type)+' · '+x.score+'/100 · '+esc(x.date)+'</span>').join('')+'</div>';
 $("#trialDraw").onclick=()=>open("trial");$("#takeExam").onclick=()=>{if(due)open("exam")};
}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function mount(){
 if($("#academyAssessment"))return;
 const view=document.createElement("section");view.id="academyAssessment";view.className="view academy-exam-view";view.hidden=true;
 view.innerHTML='<button class="back" id="academyBack" type="button">← Dashboard</button><div class="exam-head"><p class="eyebrow" id="examEyebrow">BASELINE SKILL CHECK</p><h1 id="examTitle">Trial drawing</h1><p id="examPrompt">Draw a simple object of your choice. Take your time and use the full canvas.</p></div><div class="exam-layout"><div><canvas id="examCanvas" width="1000" height="700" aria-label="Trial drawing canvas"></canvas><div class="exam-tools"><label>Brush size <input id="examSize" type="range" min="2" max="30" value="7"></label><input id="examColor" type="color" value="#25324b" aria-label="Brush colour"><button id="examUndo" type="button">Undo</button><button id="examClear" type="button">Clear</button></div></div><aside class="exam-rubric"><h2>Assessment rubric</h2><p>After drawing, rate each skill from 0 (not yet) to 4 (strong). This is a guided self-assessment; a teacher can review the result.</p><div id="rubricFields"></div><button class="primary full" id="submitAssessment" type="button">Submit drawing & calculate skill status</button><button class="full" id="sendToStudio" type="button">Open this drawing in Studio</button><p id="academyHandoffStatus" role="status" aria-live="polite">You can transfer this drawing into an editable Studio project.</p><p id="examFeedback" role="status" aria-live="polite">Your drawing remains on this device.</p></aside></div>';
 document.querySelector("main")?.append(view);
 $("#rubricFields").innerHTML=rubric.map((r,i)=>'<label class="rubric-item"><b>'+r[0]+'</b><small>'+r[1]+'</small><select data-rubric="'+i+'" aria-label="'+r[0]+' score"><option value="0">0 — Not yet</option><option value="1">1 — Starting</option><option value="2" selected>2 — Practising</option><option value="3">3 — Confident</option><option value="4">4 — Strong</option></select></label>').join("");
 const c=$("#examCanvas"),ctx=c.getContext("2d");let strokes=[],current=null;
 function draw(){ctx.clearRect(0,0,c.width,c.height);ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.lineCap="round";ctx.lineJoin="round";for(const s of strokes){ctx.strokeStyle=s.color;ctx.lineWidth=s.size;ctx.beginPath();s.points.forEach((p,i)=>i?(ctx.lineTo(p.x,p.y)):ctx.moveTo(p.x,p.y));ctx.stroke()}}
 function xy(e){const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*c.width/r.width,y:(e.clientY-r.top)*c.height/r.height}}
 c.addEventListener("pointerdown",e=>{c.setPointerCapture(e.pointerId);current={color:$("#examColor").value,size:+$("#examSize").value,points:[xy(e)]};strokes.push(current);draw()});
 c.addEventListener("pointermove",e=>{if(!current)return;current.points.push(xy(e));draw()});
 ["pointerup","pointercancel","lostpointercapture"].forEach(n=>c.addEventListener(n,()=>current=null));
 $("#examUndo").onclick=()=>{strokes.pop();draw()};$("#examClear").onclick=()=>{strokes=[];draw()};\n $("#sendToStudio").onclick=async()=>{if(strokes.reduce((n,s)=>n+s.points.length,0)<2){$("#academyHandoffStatus").textContent="Draw something first, then transfer it to Studio.";return}const button=$("#sendToStudio");button.disabled=true;try{await window.DrawMasterProjectStudio.saveAcademyDrawing({title:mode==="trial"?"Trial drawing — Studio":"Five-lesson exam — Studio",width:c.width,height:c.height,strokes:JSON.parse(JSON.stringify(strokes))});}catch(e){$("#academyHandoffStatus").textContent="Transfer failed: "+e.message}finally{button.disabled=false}};
 $("#academyBack").onclick=()=>{document.querySelectorAll(".view").forEach(v=>v.hidden=v.id!=="home");render()};
 $("#submitAssessment").onclick=()=>{
  const p=ensure();if(!p)return;
  const count=strokes.reduce((n,s)=>n+s.points.length,0);if(count<5){$("#examFeedback").textContent="Please add more drawing strokes before submitting.";return}
  const values=[...$("#rubricFields").querySelectorAll("select")].map(x=>Number(x.value));
  const score=Math.round(values.reduce((n,x)=>n+x,0)/20*100);
  const record={type:mode==="trial"?"Trial draw":"5-lesson exam",score,level:tier(score),rank:rank(score),rubric:values,strokeCount:strokes.length,date:new Date().toISOString().slice(0,10)};
  p.academy.assessments.push(record);p.academy.bestScore=Math.max(p.academy.bestScore,score);p.academy.skillLevel=tier(score);
  if(mode==="exam")p.academy.completedSinceExam=0;
  p.academy.lastAssessment=record.date;
  bridge()?.saveProfile?.();$("#examFeedback").innerHTML='<b>Result: '+score+'/100 · '+esc(tier(score))+' · '+esc(rank(score))+' rank</b><br>'+ (score>=65?'Checkpoint achieved. Move to the next set of lessons.':'Keep practising. Review the rubric areas with lower scores before the next checkpoint.');
  $("#submitAssessment").disabled=true;render();
 };
}
function open(next){mode=next;active=true;const due=mode==="exam";$("#examEyebrow").textContent=due?"FIVE-LESSON CHECKPOINT EXAM":"BASELINE SKILL CHECK";$("#examTitle").textContent=due?"Drawing skill examination":"Trial drawing";$("#examPrompt").textContent=due?"Exam task: draw a complete scene containing at least three recognisable forms (for example, a house, tree and sun). Demonstrate proportion, controlled lines, observation and details.":"Draw a simple object of your choice (for example, a cup, flower or fruit). This is your baseline sample; there is no pass/fail.";$("#examCanvas").getContext("2d").clearRect(0,0,1000,700);$("#examCanvas").getContext("2d").fillStyle="#fff";$("#examCanvas").getContext("2d").fillRect(0,0,1000,700);$("#rubricFields").querySelectorAll("select").forEach(x=>x.value="2");$("#submitAssessment").disabled=false;$("#examFeedback").textContent="Your drawing remains on this device.";document.querySelectorAll(".view").forEach(v=>v.hidden=v.id!=="academyAssessment");window.scrollTo(0,0)}
window.DrawMasterAcademy={onLessonCompleted(){const p=ensure();if(!p)return;p.academy.completedSinceExam=Math.min(5,p.academy.completedSinceExam+1);bridge()?.saveProfile?.();render();if(p.academy.completedSinceExam===5){setTimeout(()=>{if(confirm("You completed five lessons! Would you like to take your drawing skill examination now?"))open("exam")},180)}}};
document.addEventListener("DOMContentLoaded",()=>{mount();render();$("#createProfile")?.addEventListener("click",()=>setTimeout(()=>{const p=ensure();if(p&&!p.academy.assessments.length)open("trial")},0));});
window.addEventListener("storage",render);
})();