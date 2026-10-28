/* SPOT prototype enhancements: illustrative submission locations and future module planning.
   Planner catalogue and prerequisite relationships are DEMO examples, not official regulations. */
(() => {
"use strict";
const catalogue=[
 {code:"COMP16321",name:"Introduction to Programming 1",year:1,prereqs:[]},
 {code:"COMP16412",name:"Introduction to Programming 2",year:1,prereqs:["COMP16321"]},
 {code:"COMP11120",name:"Mathematical Techniques for Computer Science",year:1,prereqs:[]},
 {code:"COMP18112",name:"Fundamentals of Distributed Systems",year:1,prereqs:[]},
 {code:"COMP23111",name:"Databases",year:2,prereqs:["COMP16321"]},
 {code:"COMP24112",name:"Machine Learning",year:2,prereqs:["COMP11120"]},
 {code:"COMP28112",name:"Data Science",year:2,prereqs:["COMP11120"]},
 {code:"COMP26120",name:"Algorithms and Data Structures",year:2,prereqs:["COMP16412"]},
 {code:"COMP34711",name:"Natural Language Processing",year:3,prereqs:["COMP24112","COMP28112"]},
 {code:"COMP38311",name:"Advanced Distributed Systems",year:3,prereqs:["COMP18112"]},
 {code:"COMP37111",name:"Computer Graphics",year:3,prereqs:["COMP11120"]},
 {code:"COMP31311",name:"Giving Meaning to Programs",year:3,prereqs:["COMP16412"]},
 {code:"COMP33511",name:"User Experience",year:3,prereqs:[]},
 {code:"COMP34111",name:"AI and Games",year:3,prereqs:["COMP26120"]}
];
const byCode=new Map(catalogue.map(m=>[m.code,m]));
const key="spot-future-course-plan-v2";
let selected=new Set(),excluded=new Set(),year=2,query="",expanded=null;
try{const saved=JSON.parse(localStorage.getItem(key)||"{}");selected=new Set((saved.selected||[]).filter(c=>byCode.has(c)));excluded=new Set((saved.excluded||[]).filter(c=>byCode.has(c)));}catch(e){}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function save(){try{localStorage.setItem(key,JSON.stringify({selected:[...selected],excluded:[...excluded]}));}catch(e){}}
function required(){const found=new Map();function visit(code,trail=new Set()){if(trail.has(code))return;const next=new Set([...trail,code]);for(const pre of byCode.get(code)?.prereqs||[]){if(!found.has(pre))found.set(pre,new Set());found.get(pre).add(code);visit(pre,next);}}selected.forEach(c=>visit(c));return found;}
function launch(){const root=document.getElementById("content");if(!root)return;root.dataset.futurePlanner="open";render();}
function render(){
 const root=document.getElementById("content");if(!root||root.dataset.futurePlanner!=="open")return;
 const req=required(),planned=new Set([...selected,...[...req.keys()].filter(c=>!excluded.has(c))]);
 const visible=catalogue.filter(m=>m.year===year&&(m.name+" "+m.code).toLowerCase().includes(query.toLowerCase()));
 const known=window.SPOT_DEMO?.courses||[];
 const details=m=>{const c=known.find(x=>x.code===m.code);const assessments=c?.assessments||[];return '<div class="fp-module-details"><div class="fp-detail-meta"><span>Year '+m.year+'</span>'+(c?.credits?'<span>'+c.credits+' credits</span>':'')+(c?.semester?'<span>'+esc(c.semester)+'</span>':'')+'</div>'+(c?.description&&c.description!==c.name?'<p>'+esc(c.description)+'</p>':'')+'<strong>Assessment breakdown</strong>'+(assessments.length?'<div class="fp-assessments">'+assessments.map(a=>'<div><span>'+esc(a.name)+'</span><b>'+esc(a.weight)+'%</b></div>').join('')+'</div>':'<p>Assessment details are not available for this course yet.</p>')+'<strong>Prerequisites</strong><p>'+(m.prereqs.length?m.prereqs.map(code=>esc(byCode.get(code)?.name||code)+' ('+esc(code)+')').join(', '):'No prerequisite information available')+'</p></div>';};
 const card=m=>{const manual=selected.has(m.code),auto=req.has(m.code),included=planned.has(m.code);const parents=[...(req.get(m.code)||[])].map(c=>byCode.get(c)?.name||c);return '<article class="fp-module '+(included?'fp-saved ':'')+(auto?'fp-required ':'')+'"><div class="fp-module-top"><span class="course-code">'+esc(m.code)+'</span>'+(auto?'<span class="fp-chip">Prerequisite</span>':'')+'</div><button type="button" class="fp-module-title" data-fp-detail="'+esc(m.code)+'" aria-expanded="'+(expanded===m.code)+'"><h3>'+esc(m.name)+'</h3><span>'+(expanded===m.code?'− Hide details':'+ View details')+'</span></button>'+(auto?'<p class="fp-reason">Prerequisite for '+esc(parents.join(', '))+'</p>':'')+(expanded===m.code?details(m):'')+'<label class="fp-module-check"><input type="checkbox" data-fp-toggle="'+esc(m.code)+'" '+(included?'checked':'')+'><span>'+(included?'Saved to plan':'Save to plan')+'</span></label></article>';};
 root.innerHTML='<div class="future-planner"><button type="button" class="back-button" data-fp-back>← My courses</button><div class="page-header"><p class="eyebrow">ACADEMIC PLANNING</p><h1 class="page-title">Plan future courses</h1><p class="subtitle">Browse courses, see their assessments and plan prerequisite pathways.</p></div><section class="fp-section fp-browse"><div class="fp-section-header"><h2>Explore modules</h2><input class="search" data-fp-search type="search" placeholder="Search code or title" aria-label="Search modules" value="'+esc(query)+'"></div><div class="fp-year-tabs">'+[1,2,3].map(n=>'<button type="button" data-fp-year="'+n+'" class="'+(year===n?'active':'')+'">Year '+n+'</button>').join('')+'</div><div class="fp-grid">'+(visible.length?visible.map(card).join(''):'<p>No matching modules.</p>')+'</div></section><section class="fp-section"><h2>Courses planned ahead <span class="fp-plan-count">'+planned.size+'</span></h2>'+(planned.size?'<div class="fp-plan-list">'+[...planned].sort((a,b)=>byCode.get(a).year-byCode.get(b).year).map(code=>{const m=byCode.get(code),auto=req.has(code),parents=[...(req.get(code)||[])].map(c=>byCode.get(c)?.name||c);return '<label class="fp-plan-row fp-plan-choice"><input type="checkbox" data-fp-toggle="'+esc(code)+'" checked><span><strong>'+esc(m.name)+'</strong><small>'+esc(code)+' · Year '+m.year+(auto?' · Prerequisite for '+esc(parents.join(', ')):'')+'</small></span></label>';}).join('')+'</div>':'<p class="fp-muted">Select a course above to start planning. Its prerequisites will be added automatically, and you can untick them.</p>')+'</section></div>';
}
function enhance(){
 const root=document.getElementById("content");if(!root||root.dataset.futurePlanner==="open")return;
 const title=root.querySelector(".page-title");
 if(title?.textContent.trim()==="My courses"&&!root.querySelector(".fp-entry")){
  const box=document.createElement("div");box.className="fp-entry";box.innerHTML='<div><strong>Planning ahead?</strong><span>Explore future modules and their prerequisite pathways.</span></div><button type="button" data-fp-open>Plan future courses →</button>';
  title.closest(".page-header")?.after(box);
 }
 root.querySelectorAll(".inline-course-panel .spot-table").forEach(table=>{
  if(table.dataset.locationsAdded)return;
  const ths=table.querySelectorAll("thead th");if(ths.length!==5)return;
  const th=document.createElement("th");th.textContent="Submit via";th.className="fp-submit-heading";ths[3].before(th);
  table.querySelectorAll("tbody tr").forEach((tr,i)=>{
   const cells=tr.querySelectorAll("td");if(cells.length!==5)return;
   const td=document.createElement("td");td.className="fp-submit-cell";
   const name=cells[0].textContent.toLowerCase();
   // Demonstration labels only; no platform is inferred as an official submission instruction.
   const platforms=name.includes("git")||name.includes("offline")||name.includes("coding")||name.includes("programming")||name.includes("lab")||name.includes("project")?["Canvas","GitLab"]:name.includes("questionnaire")||name.includes("quiz")||name.includes("test")||name.includes("exam")?["Canvas","Gradescope"]:i%4===1?["Canvas","GitLab"]:i%4===2?["Canvas","Gradescope"]:["Canvas"];
   const destinations={Canvas:'https://canvas.manchester.ac.uk/',Gradescope:'https://www.gradescope.com/',GitLab:'https://gitlab.cs.manchester.ac.uk/'};
   const logos={Canvas:'https://www.google.com/s2/favicons?domain=canvas.instructure.com&sz=64',Gradescope:'https://www.google.com/s2/favicons?domain=gradescope.com&sz=64',GitLab:'https://www.google.com/s2/favicons?domain=gitlab.com&sz=64'};
   td.innerHTML='<span class="fp-platforms">'+platforms.map(p=>'<a class="fp-platform" href="'+destinations[p]+'" target="_blank" rel="noopener noreferrer" aria-label="Open '+esc(p)+' in a new tab"><img class="fp-platform-logo" src="'+logos[p]+'" alt="">'+esc(p)+'</a>').join('<span class="fp-platform-separator" aria-hidden="true">|</span>')+'</span>';
   
   cells[3].before(td);
  });
  table.dataset.locationsAdded="1";

 });
}
document.addEventListener("click",e=>{
 const open=e.target.closest("[data-fp-open]");if(open){launch();return;}
 if(e.target.closest("[data-fp-back]")){document.getElementById("content").dataset.futurePlanner="";document.querySelector('[data-view="courses"]')?.click();return;}
 const y=e.target.closest("[data-fp-year]");if(y){year=Number(y.dataset.fpYear);render();return;}
 const d=e.target.closest("[data-fp-detail]");if(d){expanded=expanded===d.dataset.fpDetail?null:d.dataset.fpDetail;render();return;}
});
document.addEventListener("input",e=>{if(e.target.matches("[data-fp-search]")){query=e.target.value;const pos=e.target.selectionStart;render();const el=document.querySelector("[data-fp-search]");el?.focus();el?.setSelectionRange(pos,pos);}});
document.addEventListener("change",e=>{if(e.target.matches("[data-fp-toggle]")){const code=e.target.dataset.fpToggle;if(e.target.checked){if(required().has(code)&&!selected.has(code)){excluded.delete(code);}else{selected.add(code);excluded.delete(code);}}else{selected.delete(code);if(required().has(code))excluded.add(code);}save();render();}});
const root=document.getElementById("content");
if(root){new MutationObserver(()=>{if(root.dataset.futurePlanner==="open"){if(!root.querySelector(".future-planner"))render();}else enhance();}).observe(root,{childList:true,subtree:false});enhance();}
})();
