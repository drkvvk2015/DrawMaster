// Optional Gemini sketch assessment. Keep GEMINI_API_KEY server-side only.
const MODEL="gemini-3.1-flash-lite",MAX_IMAGE_BYTES=2*1024*1024,MAX_BODY_BYTES=3*1024*1024;
const ALLOWED=new Set(["image/jpeg","image/png","image/webp"]),WINDOW_MS=600000,MAX_REQUESTS=5;
const requestBuckets=new Map();
function clientIp(req){const forwarded=req.headers["x-forwarded-for"];return(typeof forwarded==="string"?forwarded.split(",")[0].trim():"")||req.socket?.remoteAddress||"unknown"}
function originAllowed(req){const origin=req.headers.origin;if(!origin)return false;const allowed=new Set(["https://drawmaster-topaz.vercel.app",...(process.env.APP_ORIGIN?[process.env.APP_ORIGIN.replace(/\/$/,"")]:[])]);return allowed.has(origin)}
function rateLimited(ip,now=Date.now()){const current=(requestBuckets.get(ip)||[]).filter(t=>now-t<WINDOW_MS);if(current.length>=MAX_REQUESTS){requestBuckets.set(ip,current);return true}current.push(now);requestBuckets.set(ip,current);if(requestBuckets.size>2000)for(const [key,times] of requestBuckets)if(!times.length||now-times[times.length-1]>=WINDOW_MS)requestBuckets.delete(key);return false}
module.exports=async function handler(req,res){
 res.setHeader("Cache-Control","no-store");res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Vary","Origin");
 if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed."})}
 if(!originAllowed(req))return res.status(403).json({error:"Request origin is not allowed."});
 const length=Number(req.headers["content-length"]||0);if(length>MAX_BODY_BYTES)return res.status(413).json({error:"Request is too large. Choose an image under 2 MB."});
 if(rateLimited(clientIp(req)))return res.status(429).json({error:"Too many assessment requests. Please try again in 10 minutes."});
 const apiKey=process.env.GEMINI_API_KEY;if(!apiKey)return res.status(503).json({error:"AI feedback is not configured. Offline self-review remains available."});
 try{
  const body=req.body||{},match=typeof body.imageDataUrl==="string"&&body.imageDataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
  if(!match||!ALLOWED.has(match[1]))return res.status(400).json({error:"Provide a JPEG, PNG or WebP image."});
  const imageBytes=Buffer.from(match[2],"base64");if(!imageBytes.length||imageBytes.length>MAX_IMAGE_BYTES||imageBytes.toString("base64")!==match[2])return res.status(413).json({error:"Image must be a valid image smaller than 2 MB."});
  const title=String(body.lessonTitle||"Free drawing practice").slice(0,120),instructions=String(body.lessonInstructions||"").slice(0,1200);
  const prompt=["You are a kind, age-appropriate drawing tutor. Review the submitted learner pencil sketch.","Give specific, constructive feedback about observable shape, proportion, placement, line quality, detail and shading.","Do not infer identity, age, health, emotions, or personal traits.","No reference image is supplied. Do not claim to compare against one or invent invisible details.","Use encouraging language, no grades or harsh judgments. Focus on 2-4 actionable improvements.","Return JSON only with keys: summary (string), strengths (array of strings), improvements (array of strings), nextExercise (string), encouragement (string).","Lesson context: "+title+". Instructions: "+instructions].join("\n");
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),25000);let upstream;
  try{upstream=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+MODEL+":generateContent",{method:"POST",signal:controller.signal,headers:{"Content-Type":"application/json","x-goog-api-key":apiKey},body:JSON.stringify({contents:[{parts:[{text:prompt},{inline_data:{mime_type:match[1],data:match[2]}}]}],generationConfig:{temperature:0.25,responseMimeType:"application/json"}})})}finally{clearTimeout(timeout)}
  if(!upstream.ok)return res.status(upstream.status===429?429:502).json({error:upstream.status===429?"AI service rate limit reached. Try later.":"The vision service could not assess this image."});
  const payload=await upstream.json(),output=payload.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();if(!output)return res.status(502).json({error:"The vision service returned no feedback."});
  let feedback;try{feedback=JSON.parse(output)}catch{return res.status(502).json({error:"The vision service returned an unreadable response."})}
  const list=(v,n,max)=>Array.isArray(v)?v.slice(0,n).map(x=>String(x).slice(0,max)):[];
  return res.status(200).json({model:MODEL,feedback:{summary:String(feedback.summary||"").slice(0,800),strengths:list(feedback.strengths,4,240),improvements:list(feedback.improvements,4,300),nextExercise:String(feedback.nextExercise||"").slice(0,500),encouragement:String(feedback.encouragement||"").slice(0,300)},disclaimer:"AI-generated practice suggestions can be inaccurate. They are not a formal grade or validated measure of drawing ability."});
 }catch{return res.status(500).json({error:"Unable to process the sketch right now."})}
};
