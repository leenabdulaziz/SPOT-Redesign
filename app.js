(() => {
"use strict";
const data=window.SPOT_DEMO;
const root=document.getElementById("content");
const nav=document.getElementById("nav");
const breadcrumb=document.getElementById("breadcrumb-current");
const state={view:"overview",semester:"All",search:"",courseId:null,year:2026};
const labels={overview:"Overview",courses:"My courses",deadlines:"Deadlines",grades:"Grades & progress"};
const escape=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=s=>new Date(s+"T12:00:00");
const formatDate=s=>date(s).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
const deadlines=()=>data.courses.flatMap(c=>c.assessments.filter(a=>a.due).map(a=>({...a,course:c}))).sort((a,b)=>date(a.due)-date(b.due));
const upcoming=()=>deadlines().filter(a=>date(a.due)>=new Date(new Date().toDateString()));
const heading=(eyebrow,title,sub)=>'<div class="page-header"><p class="eyebrow">'+escape(eyebrow)+'</p><h1 class="page-title">'+escape(title)+'</h1><p class="subtitle">'+escape(sub)+'</p></div>';
const courseIcon=c=>'<span class="course-icon '+escape(c.colour)+'">'+escape(c.name.charAt(0))+'</span>';
const courseRow=c=>'<button class="course-row" data-course="'+escape(c.id)+'">'+courseIcon(c)+'<span class="course-details"><span class="course-code">'+escape(c.code)+'</span><div class="course-name">'+escape(c.name)+'</div><div class="course-meta">'+escape(c.semester)+' · '+c.credits+' credits</div></span><span class="chevron">›</span></button>';
const deadlineRow=a=>{const d=date(a.due);const soon=(d-new Date())/86400000<7;return '<div class="deadline-row"><div class="date-tile"><strong>'+d.getDate()+'</strong><span>'+d.toLocaleDateString("en-GB",{month:"short"})+'</span></div><div class="deadline-info"><div class="deadline-name">'+escape(a.name)+'</div><div class="deadline-course">'+escape(a.course.code)+' · '+escape(a.course.name)+'</div></div><span class="tag '+(soon?'urgent':'')+'">'+(soon?'Due soon':'Upcoming')+'</span></div>'};
const section=(title,link,view)=>'<div class="section-head"><h2 class="section-title">'+title+'</h2>'+(link?'<button class="text-link" data-view="'+view+'">View all →</button>':'')+'</div>';



const currentYearCourses=()=>state.year===2026?data.courses:(data.academicHistory?.[state.year]||[]);
const orderedCourses=cs=>[...cs].sort((a,b)=>{const rank=x=>x.semester==="Semester 1"?0:x.semester==="Semester 2"?1:2;return rank(a)-rank(b)});
const splitFor=c=>c.split||({"COMP33511":"50 / 50","COMP34111":"50 / 50","COMP34711":"30 / 70","COMP30040":"100 / 0"}[c.code]||null);
const splitDisplay=c=>{const sp=splitFor(c);if(!sp)return '<span class="split-unavailable">Pending</span>';const [cw,ex]=sp.split('/').map(x=>Number(x.trim()));const results=c.cwMark!=null||c.examMark!=null?'<div class="split-results"><span>CW mark <strong>'+(c.cwMark==null?'—':escape(String(c.cwMark))+'%')+'</strong></span><span>Exam mark <strong>'+(c.examMark==null?'—':escape(String(c.examMark))+'%')+'</strong></span></div>':'';return '<div class="split-cell" aria-label="Coursework '+cw+' percent, exam '+ex+' percent"><span class="split-parts"><b><i class="split-dot cw-dot"></i>CW '+cw+'%</b><b><i class="split-dot exam-dot"></i>Exam '+ex+'%</b></span><span class="split-track" role="img" aria-label="Purple: coursework '+cw+' percent; lilac: exam '+ex+' percent"><span style="width:'+cw+'%"></span></span>'+results+'</div>'};
const dueDays=due=>{const [y,m,d]=due.split('-').map(Number);const now=new Date();return Math.round((Date.UTC(y,m-1,d)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);};
const submissionDone=a=>/submitted|graded|marked/i.test(a.status||"")&&!/not submitted/i.test(a.status||"");
const mitigationBadge=c=>c.mitigation?'<span class="mitigation-wrap"><button class="mitigation-badge" type="button" data-hint="Mitigation received for an assessment in '+escape(c.code)+'. This does not indicate submission." aria-label="Mitigation information for '+escape(c.code)+'">M</button></span>':'';
const submissionDisplay=a=>{if(submissionDone(a))return '<span class="submission-success">'+escape(a.status||'Submitted')+'</span> <span aria-label="Submission confirmed">✓</span>';if(dueDays(a.due)>=0)return '<span class="grade-pending" data-hint="No submission is recorded yet. The deadline may still be upcoming; live submission information is not connected.">Not submitted</span>';return '<span class="submission-missing">Missed submission</span><button type="button" class="submission-info" data-hint="The deadline has passed and no submission is recorded in the supplied data. This is not a live submission check." aria-label="About missed submission status">ⓘ</button>';};
const extensionLink='https://www.studentsupport.manchester.ac.uk/study-support/mitigating-circumstances/';
const extensionCell=a=>'<a class="extension-apply" href="'+extensionLink+'" target="_blank" rel="noopener noreferrer" title="Open University guidance to check extension eligibility and find the application route.">Apply ↗</a>';
const assessmentRows=c=>c.assessments.length?c.assessments.map((a,idx)=>'<tr><td>'+escape(a.name)+(a.gitTag||a.tagExample?'<span class="git-tag-wrap"><button class="git-tag" data-copy-tag="'+escape(a.gitTag||a.tagExample)+'" type="button" aria-label="View GitLab tag instructions">Git tag ⧉</button><span class="git-tag-tooltip" role="tooltip"><strong>Git tag: '+escape(a.gitTag||a.tagExample)+'</strong><span>Expected tag when submitting to GitLab. Always check your assessment specification for full instructions.</span><em>Click to copy tag to clipboard</em>' +'</span></span>':'')+'</td><td>'+a.weight+'%</td><td>'+formatDate(a.due)+'</td><td>'+submissionDisplay(a)+'</td><td>'+(a.mark!=null?escape(String(a.mark))+'/'+Number(a.maxMark||100).toFixed(2):a.maxMark!=null?'/'+Number(a.maxMark).toFixed(2):'Awaiting results')+(a.feedback?'<button class="feedback-trigger" data-feedback="'+escape(c.id)+'" data-assessment="'+idx+'" aria-label="Read assessment feedback">▤</button>':'')+'</td></tr>').join(''):'<tr><td colspan="5" class="no-assessments">No coursework details are available for this course yet.</td></tr>';
function inlineCourseDetail(id){const c=currentYearCourses().find(x=>x.id===id);if(!c)return '';const sp=splitFor(c);return '<div class="inline-course-panel"><div class="inline-course-top"><div class="course-heading-centered"><span class="course-detail-code">'+escape(c.code)+'</span>'+mitigationBadge(c)+'<h3>'+escape(c.name)+'</h3><div class="course-facts">'+(c.lead&&c.lead!=="Not shown"?'<span>Led by <strong>'+escape(c.lead)+'</strong></span>':'')+'<span>'+escape(c.semester)+'</span><span>'+c.credits+' credits</span>'+(sp?'<span>Coursework '+escape(sp.split('/')[0].trim())+'%</span><span>Exam '+escape(sp.split('/')[1].trim())+'%</span>':'')+'</div></div><button class="inline-close" data-close-course aria-label="Close course details">×</button></div>' +'<div class="table-scroll"><table class="spot-table"><thead><tr><th>Coursework name</th><th>Weight</th><th>Deadline</th><th>Submission</th><th>Grade</th></tr></thead><tbody>'+assessmentRows(c)+'</tbody></table></div><div class="inline-course-foot">Unit mark: '+(c.mark!=null?escape(String(c.mark)):'Awaiting results')+'</div></div>';}
function deadlinePreview(){const next=upcoming().filter(a=>!submissionDone(a)).slice(0,3);return '<section class="spot-section deadline-preview"><div class="section-head"><h2 class="section-title">Upcoming deadlines</h2><button class="text-link" data-view="deadlines">View all →</button></div><p class="section-help">Your next three assessment deadlines.</p><div class="preview-deadlines">'+(next.length?next.map(a=>{const days=dueDays(a.due);return '<div class="preview-deadline '+(days<=3?'deadline-warning':'')+'"><span class="preview-date">'+formatDate(a.due)+'</span><div class="preview-detail"><strong>'+escape(a.name)+'</strong><small>'+escape(a.course.code)+' · '+escape(a.course.name)+'</small></div><span class="days-pill '+(days<=3?'days-warning':'')+'">'+(days===0?'Due today':days===1?'Due in 1 day':'Due in '+days+' days')+'</span></div>'}).join(''):'<div class="no-assessments">No upcoming deadlines.</div>')+'</div></section>';}
function overview(){
const years=[2024,2025,2026].map(y=>'<button class="year-tab '+(state.year===y?'selected':'')+'" data-year="'+y+'">'+y+'/'+String(y+1).slice(-2)+'</button>').join('');
const courses=orderedCourses(currentYearCourses());
const grouped=[["Semester 1",courses.filter(c=>c.semester==="Semester 1")],["Semester 2",courses.filter(c=>c.semester==="Semester 2")],["Year-long",courses.filter(c=>!["Semester 1","Semester 2"].includes(c.semester))]].filter(g=>g[1].length);
const tabs=grouped.map(([label,cs])=>'<div class="course-semester-cluster"><span class="course-semester-label">'+label+'</span><div class="course-semester-tabs">'+cs.map(c=>'<button class="course-tab '+(state.courseId===c.id?'selected':'')+'" data-course="'+escape(c.id)+'" data-hint="'+escape(c.name&&c.name!==c.code?c.name:'Course title unavailable')+'" title="'+escape(c.name&&c.name!==c.code?c.name:'Course title unavailable')+'" aria-label="'+escape(c.code+': '+(c.name&&c.name!==c.code?c.name:'Course title unavailable'))+'">'+escape(c.code)+'</button>').join('')+'</div></div>').join('');
const academic=grouped.map(([semester,semesterCourses])=>'<tr class="semester-divider-row"><td colspan="4"><span>'+escape(semester)+'</span></td></tr>'+semesterCourses.map(c=>'<tr><td><button class="table-course-link" data-course="'+escape(c.id)+'">'+escape(c.code)+'</button>'+mitigationBadge(c)+(c.specialCircumstances?'<span class="special-badge" title="Special circumstances indicator">'+escape(c.specialCircumstances)+'</span>':'')+'<div class="overview-course-name">'+escape(c.name)+'</div></td><td>'+c.credits+'</td><td>'+splitDisplay(c)+'</td><td>'+(c.mark!=null?'<span class="released-mark">'+escape(String(c.mark))+'%</span>':'<span class="grade-pending">'+(c.historical?'Awaiting results':'Awaiting results')+'</span>')+'</td></tr>').join('')).join('');
root.innerHTML=heading("The University of Manchester","Academic overview","Your modules, assessments, deadlines and results in one place.")+

'<div class="overview-top-grid"><div class="overview-academic-column"><div class="overview-profile-card"><div class="student-avatar-mini">'+escape(data.student.initials)+'</div><div class="compact-profile-info"><strong>'+escape(data.student.firstName)+'</strong><span>'+escape(data.student.programme)+' · '+escape(data.student.year)+'</span></div></div><div class="spot-switcher compact-academic-picker"><div class="spot-year-strip"><span class="strip-label">Academic year</span>'+years+'</div><div class="spot-course-strip"><span class="strip-label">Courses</span><div class="semester-clusters">'+tabs+'</div></div></div></div>'+
(state.year===2026&&!state.courseId?'<div class="overview-deadline-column">'+deadlinePreview()+'</div>':'')+'</div>'+
'<section class="spot-section">'+(state.courseId?'<div class="section-head"><h2 class="section-title">Course details</h2><button class="text-link" data-clear-course>← Academic overview</button></div>'+inlineCourseDetail(state.courseId):'<div class="section-head"><h2 class="section-title">Course results</h2></div>'+'<div class="card table-scroll"><table class="spot-table"><thead><tr><th>Course</th><th>Credits</th><th>Coursework / Exam</th><th>Unit mark</th></tr></thead><tbody>'+academic+'<tr class="total-row"><td>Total credits</td><td>'+courses.reduce((n,c)=>n+c.credits,0)+'</td><td colspan="2"></td></tr></tbody></table></div>')+'</section>';
}
function courses(){const filtered=data.courses.filter(c=>(state.semester==="All"||c.semester===state.semester)&&[c.name,c.code,c.lead].join(" ").toLowerCase().includes(state.search.toLowerCase()));root.innerHTML=heading("COURSE DIRECTORY","My courses","Find your modules and view their assessment information.")+
'<div class="search-row"><div class="filter-bar">'+["All","Semester 1","Semester 2"].map(s=>'<button class="filter '+(state.semester===s?'active':'')+'" data-semester="'+s+'">'+s+'</button>').join("")+'</div><input class="search" id="course-search" type="search" aria-label="Search courses" placeholder="Search courses…" value="'+escape(state.search)+'"></div>'+
'<div class="course-grid">'+filtered.map(c=>'<button class="card course-card" data-course="'+escape(c.id)+'">'+'<h3>'+escape(c.name)+'</h3><span class="course-code">'+escape(c.code)+'</span><div class="course-card-footer"><span>'+escape(c.semester)+'</span><span>'+c.credits+' credits →</span></div></button>').join("")+'</div>'+(filtered.length?'':'<div class="card empty">No courses match this search.</div>');}
function courseDetail(){const c=data.courses.find(x=>x.id===state.courseId);if(!c){state.courseId=null;courses();return;}const split=splitFor(c),parts=split?split.split('/').map(Number):[null,null],cw=parts[0],exam=parts[1];const pct=n=>Number(n.toFixed(2))+'%';const contribution=a=>cw==null?'—':pct(a.weight*cw/100);const cards=c.assessments.map(a=>{const days=a.due?dueDays(a.due):null;const soon=days!==null&&days>=0&&days<=10&&!submissionDone(a);return '<div class="weighting-item">'+(soon?'<span class="assessment-soon-tag">'+(days===0?'Due today':'In '+days+' '+(days===1?'day':'days'))+'</span>':'')+'<div class="weighting-item-heading"><span>'+escape(a.name)+'</span></div><strong>'+a.weight+'% <small>of coursework</small></strong><div class="weight-track"><div style="width:'+a.weight+'%"></div></div><small class="weighting-due">Due '+(a.due?formatDate(a.due):'date not available')+'</small></div>';}).join('');root.innerHTML='<button class="back-button" id="back-courses">← All courses</button>'+heading(c.code,c.name,c.description)+(split?'<div class="component-summary"><h2>How this unit is assessed</h2><p>Each assessment is weighted within coursework, not directly against the whole unit.</p><div class="component-summary-grid"><div class="component-stat"><span>Coursework</span><strong>'+cw+'%</strong><small>of the entire unit</small></div><div class="component-stat"><span>Exam</span><strong>'+exam+'%</strong><small>of the entire unit</small></div></div><div class="component-track"><span style="width:'+cw+'%"></span></div></div>':'')+'<div class="assessment-component-title"><h2>Coursework assessments</h2></div><div class="weighting-summary">'+(cards||'<div class="card no-assessments">No assessments listed yet.</div>')+'</div>'+(exam>0?'<div class="exam-component-panel"><div><span class="exam-eyebrow">Exam component</span><h3>Examination</h3><p>Contributes '+exam+'% of the final unit mark. Exam details are not listed in this demo.</p></div><strong>'+exam+'%</strong></div>':'')+'<div class="detail-grid"><section><div class="section-head"><h2 class="section-title">Course details</h2></div><div class="card panel-pad"><div class="info-line"><span>Course code</span><b>'+escape(c.code)+'</b></div><div class="info-line"><span>Semester</span><b>'+escape(c.semester)+'</b></div><div class="info-line"><span>Credits</span><b>'+c.credits+'</b></div><div class="info-line"><span>Course lead</span><b>'+escape(c.lead)+'</b></div></div></section></div>';const details=root.querySelector('.detail-grid');if(details){details.classList.add('course-facts-top');root.querySelector('.page-header')?.after(details);}}
function deadlinesPage(){const items=deadlines();root.innerHTML=heading("","Deadlines","All your course assessments, organised by due date.")+'<div class="card table-scroll deadlines-table-wrap"><table class="spot-table"><thead><tr><th>Course</th><th>Assessment</th><th>Due date</th><th>Extension</th></tr></thead><tbody>'+items.map(a=>'<tr><td><button class="table-course-link" data-course="'+escape(a.course.id)+'">'+escape(a.course.code)+'</button><div class="overview-course-name">'+escape(a.course.name)+'</div></td><td class="deadline-assessment-cell">'+escape(a.name)+'</td><td class="deadline-date-cell">'+formatDate(a.due)+'</td><td>'+extensionCell(a)+'</td></tr>').join("")+'</tbody></table></div>';}
function grades(){
 const years=Object.keys(data.academicHistory||{}).sort();
 const history=years.map((year,i)=>{
  const all=data.academicHistory[year]||[];
  const released=all.filter(c=>Number.isFinite(c.mark)&&c.mark>0&&Number(c.credits)>0);
  const credits=released.reduce((n,c)=>n+c.credits,0);
  const average=credits?released.reduce((n,c)=>n+c.mark*c.credits,0)/credits:null;
  return {year,number:i+1,released,credits,average};
 });
 const yearCards=history.map(h=>'<div class="card progress-year-card"><div class="progress-year-label">Year '+h.number+' · '+h.year+'/'+String(Number(h.year)+1).slice(-2)+'</div><div class="progress-year-value">'+(h.average===null?'—':h.average.toFixed(1)+'%')+'</div><div class="progress-year-note">'+h.released.length+' module results</div></div>').join('');
 const recent=history.flatMap(h=>h.released.map(c=>({...c,yearNumber:h.number})));
 const strongest=[...recent].sort((a,b)=>b.mark-a.mark).slice(0,4);
 const results=strongest.map(c=>'<div class="grade-module-row"><div><strong>'+escape(c.code)+'</strong><span>'+escape(c.name)+'</span></div><b>'+Number(c.mark).toFixed(1)+'%</b></div>').join('');
 const trend=history.filter(h=>h.average!==null).map(h=>'<div class="progress-chart-row"><span>Year '+h.number+'</span><div class="progress-chart-track"><div class="progress-chart-fill" style="width:'+h.average+'%"></div></div><strong>'+h.average.toFixed(1)+'%</strong></div>').join('');
 const current=data.courses||[];
 root.innerHTML=heading("ACADEMIC PERFORMANCE","Grades & progress","Explore your results and plan your next module target.")+
 (yearCards?'<div class="progress-year-grid">'+yearCards+'</div>':'')+
 '<div class="progress-dashboard-grid"><section class="card progress-panel"><h2>Yearly averages</h2><p>Compare your results across academic years.</p><div class="progress-chart">'+(trend||'<p>No year results available yet.</p>')+'</div></section>'+
 '<section class="card progress-panel"><h2>Highest module marks</h2><p>Your strongest recorded module results.</p><div class="grade-module-list">'+(results||'<p>Module results will appear here when available.</p>')+'</div></section></div>'+
 '<section class="card progress-panel progress-target-panel"><h2>Module grade planner</h2><p>Choose a module, add the marks you know and find out what you need in the remaining coursework and exam.</p><div class="planner-top"><label>Module<select id="planner-module"><option value="">Choose a module</option>'+current.map(c=>'<option value="'+escape(c.id)+'">'+escape(c.code)+' · '+escape(c.name)+'</option>').join('')+'</select></label><div class="planner-goals" role="group" aria-label="Target module mark"><button type="button" class="planner-goal" data-planner-target="40">40%</button><button type="button" class="planner-goal" data-planner-target="60">60%</button><button type="button" class="planner-goal selected" data-planner-target="70">70%</button><button type="button" class="planner-goal" data-planner-target="80">80%</button><label class="planner-custom-label">Custom <input id="planner-custom-target" type="number" min="0" max="100" step="0.1" placeholder="%" aria-label="Custom target percentage"></label></div></div><div id="planner-assessments" class="planner-assessments"><p>Select a module to start planning.</p></div><div id="planner-summary" aria-live="polite"></div></section>';
 renderPlannerAssessments();
}
let plannerTarget=70;
const plannerEntries={};
function renderPlannerAssessments(){
 const holder=document.getElementById('planner-assessments');
 if(!holder)return;
 const course=data.courses.find(c=>c.id===document.getElementById('planner-module')?.value);
 const summary=document.getElementById('planner-summary');
 if(!course){holder.innerHTML='<p>Select a module to start planning.</p>';if(summary)summary.innerHTML='';return;}
 const split=splitFor(course);
 const parts=split?split.split('/').map(Number):null;
 const cw=parts?parts[0]:null, exam=parts?parts[1]:null;
 const assessments=course.assessments||[];
 const known=assessments.reduce((n,a)=>n+(Number(a.weight)||0),0);
 const hasWeights=assessments.length&&known>0;
 const weightsValid=hasWeights&&Math.abs(known-100)<0.05;
 let html='<div class="planner-course-info"><strong>'+escape(course.code)+' · '+escape(course.name)+'</strong><span>'+(parts?'Coursework '+cw+'% · Exam '+exam+'%':'Assessment breakdown not available')+'</span></div>';
 if(!parts){holder.innerHTML=html+'<p>Coursework and exam weights are needed to calculate a module target.</p>';if(summary)summary.innerHTML='';return;}
 if(!hasWeights){holder.innerHTML=html+'<p>Individual assessment weights are not available for this module yet.</p>'+(exam>0?'<div class="planner-assessment-row"><span>Exam</span><span>'+exam+'% of module</span><input class="planner-mark" data-planner-kind="exam" type="number" min="0" max="100" step="0.1" placeholder="—" aria-label="Exam mark"></div>':'');updatePlanner();return;}
 html+='<div class="planner-assessment-head"><span>Assessment</span><span>Module weight</span><span>Mark (%)</span></div>';
 html+=assessments.map((a,i)=>'<div class="planner-assessment-row"><span>'+escape(a.name)+'</span><span>'+((Number(a.weight)||0)*cw/100).toFixed(1)+'%</span><input class="planner-mark" data-planner-kind="cw" data-planner-index="'+i+'" type="number" min="0" max="100" step="0.1" placeholder="—" aria-label="Mark for '+escape(a.name)+'"></div>').join('');
 if(exam>0)html+='<div class="planner-assessment-row"><span>Exam</span><span>'+exam+'%</span><input class="planner-mark" data-planner-kind="exam" type="number" min="0" max="100" step="0.1" placeholder="—" aria-label="Exam mark"></div>';
 if(!weightsValid)html+='<p>Listed coursework weights do not total 100%; a reliable calculation needs the full assessment breakdown.</p>';
 holder.innerHTML=html;
 const saved=plannerEntries[course.id]||{};
 holder.querySelectorAll('.planner-mark').forEach(el=>{const key=el.dataset.plannerKind==='exam'?'exam':el.dataset.plannerIndex; if(saved[key]!==undefined)el.value=saved[key];});
 updatePlanner();
}
function updatePlanner(){
 const course=data.courses.find(c=>c.id===document.getElementById('planner-module')?.value);
 const output=document.getElementById('planner-summary');if(!course||!output)return;
 const parts=splitFor(course)?.split('/').map(Number);
 if(!parts){output.innerHTML='';return;}
 const assessments=course.assessments||[];
 const weightTotal=assessments.reduce((n,a)=>n+(Number(a.weight)||0),0);
 if(!assessments.length||Math.abs(weightTotal-100)>0.05){output.innerHTML='';return;}
 const inputs=[...document.querySelectorAll('.planner-mark')];
 const invalid=inputs.some(x=>x.value!==''&&(!Number.isFinite(Number(x.value))||Number(x.value)<0||Number(x.value)>100));
 if(invalid){output.innerHTML='<div class="planner-result">Enter a mark between 0 and 100.</div>';return;}
 const saved=plannerEntries[course.id]||(plannerEntries[course.id]={});
 let points=0,completed=0,missing=[];
 inputs.forEach(x=>{
  const key=x.dataset.plannerKind==='exam'?'exam':x.dataset.plannerIndex;
  if(x.value===''){delete saved[key];}else saved[key]=x.value;
  const weight=x.dataset.plannerKind==='exam'?parts[1]:Number(assessments[Number(x.dataset.plannerIndex)].weight)*parts[0]/100;
  if(x.value===''){missing.push({name:x.dataset.plannerKind==='exam'?'Exam':assessments[Number(x.dataset.plannerIndex)].name,weight});return;}
  points+=Number(x.value)*weight/100;completed+=weight;
 });
 const remaining=Math.max(0,100-completed);
 const needed=remaining>0?(plannerTarget-points)*100/remaining:null;
 const fmt=n=>n.toFixed(1)+'%';
 let message;
 if(remaining<0.01)message='Calculated module mark: <strong>'+fmt(points)+'</strong>. '+(points>=plannerTarget?'You have reached your '+fmt(plannerTarget)+' target.':'Your result is below your '+fmt(plannerTarget)+' target.');
 else if(needed>100)message='Your '+fmt(plannerTarget)+' target is not reachable with the remaining weighting.';
 else if(needed<=0)message='Your recorded marks already reach '+fmt(plannerTarget)+' mathematically.';
 else message='To finish with <strong>'+fmt(plannerTarget)+'</strong>, you need an average of <strong>'+fmt(needed)+'</strong> across the remaining assessments.';
 const missingText=missing.length?'<p class="planner-missing"><strong>Still needed:</strong> '+missing.map(x=>escape(x.name)+' ('+fmt(x.weight)+')').join(' · ')+'</p>':'';
 const examMissing=missing.length===1&&missing[0].name==='Exam'&&parts[1]>0;
 if(examMissing){const examNeeded=(plannerTarget-points)*100/parts[1];message=examNeeded>100?'Your target cannot be reached with the exam alone.':examNeeded<=0?'Your coursework already reaches the target mathematically.':'You need <strong>'+fmt(examNeeded)+'</strong> in the exam to reach '+fmt(plannerTarget)+' overall.';}
 output.innerHTML='<div class="planner-result"><div class="planner-metrics"><div><span>Marks accounted for</span><strong>'+fmt(completed)+'</strong></div><div><span>Points secured so far</span><strong>'+fmt(points)+'</strong></div><div><span>Possible module result</span><strong>'+fmt(points)+'–'+fmt(points+remaining)+'</strong></div></div><p>'+message+'</p>'+missingText+'</div>';
}
function render(){breadcrumb.textContent=state.courseId&&state.view==="courses"?"Course details":labels[state.view];nav.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===state.view));if(state.view==="overview")overview();if(state.view==="courses")state.courseId?courseDetail():courses();if(state.view==="deadlines")deadlinesPage();if(state.view==="grades")grades();}
document.addEventListener("click",e=>{const feedback=e.target.closest('[data-feedback]');const copyTag=e.target.closest('[data-copy-tag]');if(feedback){const c=[...data.courses,...Object.values(data.academicHistory||{}).flat()].find(x=>x.id===feedback.dataset.feedback);const a=c?.assessments[Number(feedback.dataset.assessment)];if(a?.feedback){document.getElementById('spot-feedback-dialog')?.remove();const d=document.createElement('dialog');d.id='spot-feedback-dialog';d.className='feedback-dialog';d.innerHTML='<div class="feedback-dialog-head"><h2>Assessment feedback</h2><button data-close-feedback aria-label="Close feedback">×</button></div><h3>'+escape(a.name)+'</h3><p>'+escape(a.feedback)+'</p>';document.body.appendChild(d);d.showModal();}return;}if(e.target.closest('[data-close-feedback]')){document.getElementById('spot-feedback-dialog')?.close();document.getElementById('spot-feedback-dialog')?.remove();return;}if(copyTag){const tag=copyTag.dataset.copyTag;if(navigator.clipboard?.writeText){navigator.clipboard.writeText(tag).then(()=>{copyTag.textContent='Copied ✓'}).catch(()=>{copyTag.textContent=tag});}else{copyTag.textContent=tag;}return;}const course=e.target.closest("[data-course]");const view=e.target.closest("[data-view]");const semester=e.target.closest("[data-semester]");const year=e.target.closest("[data-year]");if(course){if(state.view==='overview'){state.courseId=state.courseId===course.dataset.course?null:course.dataset.course;render();}else{state.view='courses';state.courseId=course.dataset.course;render();window.scrollTo(0,0);}}else if(e.target.closest('[data-close-course]')||e.target.closest('[data-clear-course]')){state.courseId=null;render();}else if(view){state.view=view.dataset.view;state.courseId=null;render();document.getElementById("sidebar").classList.remove("open");window.scrollTo(0,0);}else if(year){state.year=Number(year.dataset.year);state.courseId=null;state.view='overview';render();}else if(semester){state.semester=semester.dataset.semester;render();}else if(e.target.closest("#back-courses")){state.courseId=null;render();}else if(e.target.closest("#menu-toggle")){document.getElementById("sidebar").classList.toggle("open");}});
// Show hover/focus help above table overflow containers.
let spotHint;
function hideSpotHint(){spotHint?.remove();spotHint=null;}
function showSpotHint(el){hideSpotHint();const hint=el.getAttribute('data-hint');if(!hint)return;spotHint=document.createElement('div');spotHint.className='spot-floating-hint';spotHint.setAttribute('role','tooltip');spotHint.textContent=hint;document.body.appendChild(spotHint);const r=el.getBoundingClientRect();const w=spotHint.offsetWidth;spotHint.style.left=Math.max(12,Math.min(window.innerWidth-w-12,r.left+r.width/2-w/2))+'px';spotHint.style.top=Math.max(12,r.top-spotHint.offsetHeight-9)+'px';}
document.addEventListener('mouseover',e=>{const el=e.target.closest?.('[data-hint]');if(el&&(!spotHint||spotHint.dataset.source!==el.getAttribute('data-hint'))){showSpotHint(el);spotHint.dataset.source=el.getAttribute('data-hint');}});
document.addEventListener('mouseout',e=>{const el=e.target.closest?.('[data-hint]');if(el&&!el.contains(e.relatedTarget))hideSpotHint();});
document.addEventListener('focusin',e=>{const el=e.target.closest?.('[data-hint]');if(el)showSpotHint(el);});
document.addEventListener('focusout',e=>{if(e.target.closest?.('[data-hint]'))hideSpotHint();});
window.addEventListener('scroll',hideSpotHint,true);
document.addEventListener("input",e=>{if(e.target.id==="course-search"){const pos=e.target.selectionStart;state.search=e.target.value;courses();const input=document.getElementById("course-search");input.focus();input.setSelectionRange(pos,pos);}});
render();

document.addEventListener('change',e=>{if(e.target.id==='planner-module')renderPlannerAssessments();});
document.addEventListener('input',e=>{
 if(e.target.matches('.planner-mark'))updatePlanner();
 if(e.target.id==='planner-custom-target'){
  const v=Number(e.target.value);
  if(e.target.value!==''&&v>=0&&v<=100){plannerTarget=v;document.querySelectorAll('[data-planner-target]').forEach(b=>b.classList.remove('selected'));updatePlanner();}
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-planner-target]');if(!b)return;
 plannerTarget=Number(b.dataset.plannerTarget);
 document.querySelectorAll('[data-planner-target]').forEach(x=>x.classList.toggle('selected',x===b));
 const custom=document.getElementById('planner-custom-target');if(custom)custom.value='';
 updatePlanner();
});
})();
