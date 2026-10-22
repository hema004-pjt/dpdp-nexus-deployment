const $=id=>document.getElementById(id);
let activeUrl="";
let backend="http://localhost:8000";
let dashboard="http://localhost:3000/nexus/dashboard";

async function loadSettings(){
  const s=await chrome.storage.local.get(["backend","dashboard"]);
  backend=s.backend||backend; dashboard=s.dashboard||dashboard;
  $("backend").value=backend; $("dashboard").value=dashboard;
}
async function currentTab(){
  const tabs=await chrome.tabs.query({active:true,currentWindow:true});
  activeUrl=tabs[0]?.url||"";
  $("url").textContent=activeUrl||"No page URL available";
  $("open").onclick=()=>chrome.tabs.create({url:dashboard});
}
function labelForCategory(c){
  return ({consent:"Consent",transparency:"Notice",rights:"Rights",retention:"Retention",children:"Children",third_parties:"Sharing",security:"Security",grievance:"Grievance"})[c]||c;
}
function render(a){
  $("status").classList.remove("hidden");
  $("score").textContent=a.score;
  $("risk").textContent=(a.band||"unknown").toUpperCase()+" RISK";
  const wanted=["consent","transparency","rights","retention","children","third_parties","security","grievance"];
  const groups={};
  for(const r of a.requirements||[]) if(!groups[r.category]) groups[r.category]=r.result;
  $("checks").innerHTML=wanted.map(c=>{
    const r=groups[c]||"insufficient_evidence";
    const cls=r==="pass"?"pass":r==="fail"?"fail":r==="insufficient_evidence"?"insufficient":"review";
    const icon=r==="pass"?"✓":r==="fail"?"×":r==="insufficient_evidence"?"?":"!";
    return `<div class="check"><span>${labelForCategory(c)}</span><b class="${cls}">${icon} ${r.replace("_"," ").toUpperCase()}</b></div>`;
  }).join("");
}
async function scan(){
  $("error").classList.add("hidden");
  if(!/^https?:\/\//i.test(activeUrl)){ $("error").textContent="This tab is not a public HTTP/HTTPS page."; $("error").classList.remove("hidden"); return; }
  $("scan").disabled=true; $("scan").textContent="Checking…";
  try{
    const res=await fetch(`${backend.replace(/\/$/,"")}/api/v1/review-2/assessments/run`,{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({url:activeUrl,assessment_id:`extension_${Date.now()}`})
    });
    const data=await res.json();
    if(!res.ok) throw new Error(data.detail||"Assessment failed");
    render(data);
  }catch(e){
    $("error").textContent=e.message+" Start the Nexus backend or update Settings.";
    $("error").classList.remove("hidden");
  }finally{
    $("scan").disabled=false; $("scan").textContent="Check Privacy";
  }
}
$("scan").onclick=scan;
$("save").onclick=async()=>{backend=$("backend").value.trim().replace(/\/$/,"");dashboard=$("dashboard").value.trim();await chrome.storage.local.set({backend,dashboard});$("save").textContent="Saved";setTimeout(()=>$("save").textContent="Save",900)};
loadSettings();currentTab();
