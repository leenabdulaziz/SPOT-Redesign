/* University of Manchester Computer Science programme catalogue; details sourced from published course structure. */
(() => {
"use strict";
const catalogue=[[1,"COMP10120","First Year Team Project",20],[1,"COMP11120","Mathematical Techniques for Computer Science",20],[1,"COMP11212","Fundamentals of Computation",10],[1,"COMP12111","Fundamentals of Computer Engineering",10],[1,"COMP13212","Data Science",10],[1,"COMP15111","Fundamentals of Computer Architecture",10],[1,"COMP15212","Operating Systems",10],[1,"COMP16321","Introduction to Programming 1",20],[1,"COMP16412","Introduction to Programming 2",10],[1,"COMP1ASP","Careers workshop, Year 1 Computer Science",0],[2,"COMP23311","Software Engineering 1",10],[2,"COMP23412","Software Engineering 2",10],[2,"COMP26020","Programming Languages & Paradigms",20],[2,"COMP26120","Algorithms and Data Structures",20],[2,"COMP2ASP","Managing My Future – Y2 Computer Science",0],[2,"COMP2CARS","COMP - Careers Yr 2",0],[2,"COMP21111","Logic and Modelling",10],[2,"COMP22111","Processor Microarchitecture",10],[2,"COMP22712","Microcontrollers",10],[2,"COMP23111","Database Systems",10],[2,"COMP24011","Introduction to AI",10],[2,"COMP24112","Machine Learning",10],[2,"COMP24412","Knowledge Based AI",10],[2,"COMP25212","System Architecture",10],[2,"COMP27112","Introduction to Visual Computing",10],[2,"COMP28112","Distributed Systems",10],[3,"COMP30040","Third Year Project Laboratory",40],[3,"COMP31311","Giving Meaning to Programs",10],[3,"COMP32211","Implementing System-on-Chip Designs",10],[3,"COMP32412","The Internet of Things: Architectures and Applications",10],[3,"COMP33312","Agile Software Pipelines",10],[3,"COMP33511","User Experience",10],[3,"COMP34111","AI and Games",10],[3,"COMP34212","Cognitive Robotics",10],[3,"COMP34312","Mathematical Topics in Machine Learning",10],[3,"COMP34612","Computational Game Theory",10],[3,"COMP34711","Natural Language Processing",10],[3,"COMP34812","Natural Language Understanding",10],[3,"COMP35112","Chip Multiprocessors",10],[3,"COMP36111","Algorithms and Complexity",10],[3,"COMP36212","Mathematical Systems and Computation",10],[3,"COMP37111","Graphics & Virtual Environments",10],[3,"COMP37212","Computer Vision",10],[3,"COMP38311","Advanced Distributed Systems",10],[3,"COMP38412","Cybersecurity: Principles and Secure Software Systems",10],[3,"COMP39112","Quantum Computing",10],[3,"EEEN31001","Independent Study and Technical Explanations",10],[3,"MCEL30031","Enterprise Management for Computer Scientists",10],[3,"MCEL30032","Managing Finance in Enterprises for Computer Scientists",10]].map(([year,code,name,credits])=>({year,code,name,credits,prereqs:code==="COMP16412"?["COMP16321"]:[]}));
const byCode=new Map(catalogue.map(m=>[m.code,m]));
const key="spot-future-course-plan-v1";
let selected=new Set(),completed=new Set(),year=2,query="",detail=null;
try{const saved=JSON.parse(localStorage.getItem(key)||"{}");selected=new Set((saved.selected||[]).filter(c=>byCode.has(c)));completed=new Set((saved.completed||[]).filter(c=>byCode.has(c)));}catch(e){}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function save(){try{localStorage.setItem(key,JSON.stringify({selected:[...selected],completed:[...completed]}));}catch(e){}}
function required(){const found=new Set();function visit(code){for(const pre of byCode.get(code)?.prereqs||[]){if(found.has(pre))continue;found.add(pre);visit(pre);}}selected.forEach(visit);return found;}
function launch(){const root=document.getElementById("content");if(!root)return;root.dataset.futurePlanner="open";render();}
function render(){
 const root=document.getElementById("content");if(!root||root.dataset.futurePlanner!=="open")return;
 const req=required(),visible=catalogue.filter(m=>(year===0||m.year===year)&&(m.name+" "+m.code).toLowerCase().includes(query.toLowerCase()));
 const stored=window.SPOT_DEMO?.courses||[];
 const split=m=>{const c=stored.find(c=>c.code===m.code);return c?.assessmentSplit||c?.split||null;};
 const info=detail&&byCode.get(detail);
 root.innerHTML='<div class="future-planner"><button type="button" class="back-button" data-fp-back>← My courses</button><div class="page-header"><p class="eyebrow">ACADEMIC PLANNING</p><h1 class="page-title">Plan future courses</h1><p class="subtitle">Explore modules, check prerequisites and save your future course choices.</p></div><section class="fp-section"><div class="fp-section-header"><h2>Browse courses</h2><input class="search" data-fp-search type="search" placeholder="Search code or title" aria-label="Search modules" value="'+esc(query)+'"></div><div class="fp-year-tabs">'+[1,2,3,0].map(n=>'<button type="button" data-fp-year="'+n+'" class="'+(year===n?'active':'')+'">'+(n?'Year '+n:'All courses')+'</button>').join('')+'</div><div class="fp-course-list">'+(visible.length?visible.map(m=>{const chosen=selected.has(m.code),pre=req.has(m.code);return '<div class="fp-course-row '+(chosen?'fp-course-chosen ':'')+(pre?'fp-course-needed':'')+'"><button type="button" class="fp-course-info" data-fp-detail="'+esc(m.code)+'"><span class="fp-course-name">'+esc(m.name)+'</span><small>'+esc(m.code)+' · '+m.credits+' credits · Year '+m.year+'</small></button>'+(pre?'<span class="fp-needed-label">Prerequisite</span>':'')+'<button type="button" class="fp-course-add" data-fp-select="'+esc(m.code)+'" aria-pressed="'+chosen+'">'+(chosen?'✓ Added':'+ Add')+'</button></div>';}).join(''):'<p class="fp-muted">No matching courses.</p>')+'</div></section>'+(info?'<section class="fp-section fp-detail"><div class="fp-section-header"><h2>'+esc(info.name)+'</h2><button type="button" data-fp-detail="">Close ×</button></div><p>'+esc(info.code)+' · Year '+info.year+' · '+info.credits+' credits</p><p><strong>Prerequisites:</strong> '+(info.prereqs.length?info.prereqs.map(code=>'<button type="button" class="fp-prereq-link" data-fp-detail="'+code+'">'+esc(byCode.get(code)?.name||code)+'</button>').join(', '):'No confirmed prerequisite listed')+'</p><p><strong>Assessment:</strong> '+(split(info)?esc(split(info)):'Assessment breakdown not available in the course catalogue')+'</p><a href="https://www.manchester.ac.uk/study/undergraduate/courses/2026/00560/bsc-computer-science/course-details/" target="_blank" rel="noopener noreferrer">View university course catalogue ↗</a></section>':'')+'<section class="fp-section"><h2>Courses planned ahead</h2>'+(selected.size?'<div class="fp-planned-grid">'+[...selected].map(code=>{const m=byCode.get(code);return '<article class="fp-planned-card"><span class="course-code">'+esc(m.code)+'</span><h3>'+esc(m.name)+'</h3><p>Year '+m.year+' · '+m.credits+' credits</p><button type="button" data-fp-detail="'+esc(code)+'">View details</button><button type="button" data-fp-select="'+esc(code)+'">Remove</button></article>';}).join('')+'</div>':'<p class="fp-muted">Select courses above to build your plan.</p>')+'</section>'+(req.size?'<section class="fp-section"><h2>Prerequisites for your plan</h2><p class="fp-muted">Highlighted courses are needed for your selections. Adding one does not mark it completed.</p><div class="fp-plan-list">'+[...req].map(code=>{const m=byCode.get(code);return '<label class="fp-prereq"><input type="checkbox" data-fp-complete="'+code+'" '+(completed.has(code)?'checked':'')+'><span><strong>'+esc(m.name)+'</strong><small>'+code+' · '+(completed.has(code)?'Completed':'Not marked completed')+'</small></span></label>';}).join('')+'</div></section>':'')+'</div>';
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
   const platforms=name.includes("git")||name.includes("offline")?["Canvas","GitLab"]:name.includes("questionnaire")?["Canvas","Gradescope"]:["Canvas"];
   const destinations={Canvas:'https://canvas.manchester.ac.uk/',Gradescope:'https://www.gradescope.com/',GitLab:'https://gitlab.cs.manchester.ac.uk/'};
   const logos={Canvas:'https://www.google.com/s2/favicons?domain=canvas.instructure.com&sz=64',Gradescope:'https://www.google.com/s2/favicons?domain=gradescope.com&sz=64',GitLab:'https://www.google.com/s2/favicons?domain=gitlab.com&sz=64'};
   td.innerHTML='<span class="fp-platforms">'+platforms.map(p=>'<a class="fp-platform" href="'+destinations[p]+'" target="_blank" rel="noopener noreferrer" aria-label="Open '+esc(p)+' in a new tab"><img class="fp-platform-logo" src="'+logos[p]+'" alt="">'+esc(p)+'</a>').join('<span class="fp-platform-separator" aria-hidden="true">|</span>')+'</span>';
   
   cells[3].before(td);
  });
  table.dataset.locationsAdded="1";

 });
}
document.addEventListener("click",e=>{
 const d=e.target.closest("[data-fp-detail]");if(d){detail=d.dataset.fpDetail||null;render();return;}
 const open=e.target.closest("[data-fp-open]");if(open){launch();return;}
 if(e.target.closest("[data-fp-back]")){document.getElementById("content").dataset.futurePlanner="";document.querySelector('[data-view="courses"]')?.click();return;}
 const y=e.target.closest("[data-fp-year]");if(y){year=Number(y.dataset.fpYear);render();return;}
 const s=e.target.closest("[data-fp-select]");if(s){const code=s.dataset.fpSelect;selected.has(code)?selected.delete(code):selected.add(code);save();render();}
});
document.addEventListener("input",e=>{if(e.target.matches("[data-fp-search]")){query=e.target.value;const pos=e.target.selectionStart;render();const el=document.querySelector("[data-fp-search]");el?.focus();el?.setSelectionRange(pos,pos);}});
document.addEventListener("change",e=>{if(e.target.matches("[data-fp-complete]")){const code=e.target.dataset.fpComplete;e.target.checked?completed.add(code):completed.delete(code);save();render();}});
const root=document.getElementById("content");
if(root){new MutationObserver(()=>{if(root.dataset.futurePlanner==="open"){if(!root.querySelector(".future-planner"))render();}else enhance();}).observe(root,{childList:true,subtree:false});enhance();}
})();
