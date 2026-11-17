(() => {
"use strict";
const data=window.SPOT_DEMO;
const root=document.getElementById("content");
const nav=document.getElementById("nav");
const breadcrumb=document.getElementById("breadcrumb-current");
const state={view:"overview",semester:"All",search:"",courseId:null,year:2026,deadlineMode:"list",showFormative:true,deadlinePeriod:"upcoming",deadlineSearch:"",deadlineCourse:"",calendarMonth:null,calendarFont:"avenir",overviewSemester:"Semester 1",overviewLayoutPreview:0,overviewCoursesOpen:window.matchMedia("(min-width: 768px)").matches,overviewDeadlinesOpen:false};
document.addEventListener("click",e=>{const tab=e.target.closest("[data-overview-semester]");if(!tab)return;state.overviewSemester=tab.dataset.overviewSemester;state.overviewLayoutPreview=0;overview();document.querySelector('[data-overview-semester="'+state.overviewSemester+'"]')?.focus({preventScroll:true});});
document.addEventListener("change",e=>{if(e.target.id!=="ov-layout-preview")return;state.overviewLayoutPreview=Number(e.target.value);overview();document.getElementById("ov-layout-preview")?.focus({preventScroll:true});});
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
// Year averages use released module marks, weighted by module credits.
const academicYearMark=cs=>{
 const eligible=cs.filter(c=>Number(c.credits)>0);
 const marked=eligible.filter(c=>c.mark!=null&&c.mark!==''&&Number.isFinite(Number(c.mark)));
 const credits=marked.reduce((n,c)=>n+Number(c.credits),0);
 const average=credits?marked.reduce((n,c)=>n+Number(c.mark)*Number(c.credits),0)/credits:null;
 return {average,complete:eligible.length>0&&marked.length===eligible.length};
};
const orderedCourses=cs=>[...cs].sort((a,b)=>{const rank=x=>x.semester==="Semester 1"?0:x.semester==="Semester 2"?1:2;return rank(a)-rank(b)});
const splitFor=c=>c.split||({"COMP33511":"50 / 50","COMP34111":"50 / 50","COMP34711":"30 / 70","COMP30040":"100 / 0","COMP34212":"100 / 0","COMP34612":"100 / 0","COMP34812":"100 / 0"}[c.code]||((c.assessments?.length&&c.assessments.reduce((n,a)=>n+(Number(a.weight)||0),0)===100)?"100 / 0":null));
const splitDisplay=c=>{const sp=splitFor(c);if(!sp)return '<span class="split-unavailable">Pending</span>';const [cw,ex]=sp.split('/').map(x=>Number(x.trim()));const results=c.cwMark!=null||c.examMark!=null?'<div class="split-results"><span>CW mark <strong>'+(c.cwMark==null?'—':escape(String(c.cwMark))+'%')+'</strong></span><span>Exam mark <strong>'+(c.examMark==null?'—':escape(String(c.examMark))+'%')+'</strong></span></div>':'';return '<div class="split-cell" aria-label="Coursework '+cw+' percent, exam '+ex+' percent"><span class="split-parts"><b><i class="split-dot cw-dot"></i>CW '+cw+'%</b><b><i class="split-dot exam-dot"></i>Exam '+ex+'%</b></span><span class="split-track" role="img" aria-label="Purple: coursework '+cw+' percent; lilac: exam '+ex+' percent"><span style="width:'+cw+'%"></span></span>'+results+'</div>'};
const dueDays=due=>{const [y,m,d]=due.split('-').map(Number);const now=new Date();return Math.round((Date.UTC(y,m-1,d)-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/86400000);};
const submissionDone=a=>/submitted|graded|marked/i.test(a.status||"")&&!/not submitted/i.test(a.status||"");
const mitigationBadge=c=>c.mitigation?'<span class="mitigation-wrap"><button class="mitigation-badge" type="button" data-hint="Mitigation received for an assessment in '+escape(c.code)+'. This does not indicate submission." aria-label="Mitigation information for '+escape(c.code)+'">M</button></span>':'';
const submissionTime=a=>{const stamped=String(a.status||"").match(/^Submitted\\s+(.+)$/i);return a.submittedAt||(stamped?stamped[1]:null);};
const submissionDisplay=a=>{if(a.status==="Mitigation received")return '<span class="grade-pending" data-hint="Mitigation received. This does not confirm a submission.">Mitigation received</span>';if(a.status==="Extension approved")return '<span class="grade-pending" data-hint="An extension has been approved. Submission is still outstanding.">Extension approved</span>';if(submissionDone(a)){const submittedAt=submissionTime(a);return '<span class="submission-success"'+(submittedAt?' data-hint="Submitted: '+escape(submittedAt)+'" tabindex="0"':'')+'>'+escape("Submitted")+'</span> <span aria-label="Submission confirmed">✓</span>';}if(dueDays(a.due)>=0)return '<span class="grade-pending" data-hint="No submission recorded yet. The deadline may still be upcoming.">Not submitted</span>';return '<span class="submission-missing">Missed submission</span><button type="button" class="submission-info" data-hint="The deadline has passed and no submission is recorded." aria-label="About missed submission status">ⓘ</button>';};
const extensionLink='https://www.studentsupport.manchester.ac.uk/study-support/mitigating-circumstances/';
const extensionCell=a=>'<a class="extension-apply" href="'+extensionLink+'" target="_blank" rel="noopener noreferrer" title="Open extension guidance">Apply <svg class="dl-external-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M13.5 2.5l-7 7"/><path d="M6.5 3.5h-3v9h9v-3"/></svg></a>';
const gradeRing=a=>{const scoreAvailable=submissionDone(a)&&a.mark!=null&&a.mark!==''&&Number.isFinite(Number(a.mark));const score=scoreAvailable?Number(a.mark):null;const maxValue=a.maxMark??a.pointsPossible??a.points_possible??null;const max=Number(maxValue);const hasMax=maxValue!=null&&maxValue!==''&&Number.isFinite(max)&&max>0;const ratio=scoreAvailable&&hasMax?Math.max(0,Math.min(1,score/max)):0;const fmt=n=>Number(n.toFixed(2)).toString();const progressKnown=scoreAvailable&&hasMax;const label=progressKnown?fmt(score)+' out of '+fmt(max):scoreAvailable?fmt(score)+' marks; maximum not available':'Grade not yet available';return '<span class="assessment-grade-display"><span class="assessment-grade-ring'+(progressKnown?'':' is-unmarked')+'" style="--grade-progress:'+(ratio*100).toFixed(3)+'%;--grade-target:'+(ratio*100).toFixed(3)+'%" aria-label="'+escape(label)+'"><span>'+(scoreAvailable?escape(fmt(score)):'–')+'</span></span>'+(hasMax?'<span class="assessment-grade-max"><small>out of</small><strong>'+escape(fmt(max))+'</strong></span>':'')+'</span>';};
const submitPlatforms=(a,idx)=>{const platforms=[["Canvas","https://canvas.instructure.com/","https://canvas.instructure.com/favicon.ico"],["GitLab","https://gitlab.com/","https://gitlab.com/favicon.ico"],["Gradescope","https://www.gradescope.com/","https://www.gradescope.com/favicon.ico"]];const combinations=[[0],[0,1],[0,2],[2,1],[0,1],[2]];const providers=combinations[idx%combinations.length].map(i=>platforms[i]);return '<div class="submit-platforms">'+providers.map(([label,url,icon])=>'<a class="submit-platform" href="'+url+'" target="_blank" rel="noopener noreferrer" title="'+label+'" aria-label="'+label+' submission platform"><img src="'+icon+'" alt="" loading="lazy" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'inline\'"><span class="submit-platform-fallback" style="display:none">'+label.slice(0,1)+'</span><span class="submit-platform-label">'+label+'</span></a>').join('')+'</div>';};
const assessmentRows=c=>c.assessments.length?c.assessments.map((a,idx)=>'<tr><td><span class="coursework-name-accent">'+escape(a.name)+'</span>'+(a.gitTag||a.tagExample||submitPlatforms(a,idx).includes('GitLab')?'<span class="git-tag-wrap"><button class="git-tag" data-copy-tag="'+escape(a.gitTag||a.tagExample||('submission-'+c.code.toLowerCase()+'-'+(idx+1)))+'" type="button" data-hint="'+escape('Git tag: '+(a.gitTag||a.tagExample||('submission-'+c.code.toLowerCase()+'-'+(idx+1)))+' — Click to copy.')+'" aria-label="Copy GitLab tag">Git tag ⧉</button></span>':'')+'</td><td><span class="assessment-weight-value">'+escape(a.weight)+'%</span></td><td><span class="assessment-deadline-value">'+formatDate(a.due)+'</span></td><td>'+submitPlatforms(a,idx)+'</td><td>'+submissionDisplay(a)+'</td><td>'+gradeRing(a)+(a.feedback?'<button class="feedback-trigger" data-feedback="'+escape(c.id)+'" data-assessment="'+idx+'" aria-label="Read assessment feedback">▤</button>':'')+'</td></tr>').join(''):'<tr><td colspan="6" class="no-assessments">No coursework details are available for this course yet.</td></tr>';
function inlineCourseDetail(id){const c=currentYearCourses().find(x=>x.id===id);if(!c)return '';const sp=splitFor(c);const facts=sp?[['Coursework',sp.split('/')[0].trim()+'%'],['Exam',sp.split('/')[1].trim()+'%']]:[];return '<div class="inline-course-panel inline-course-two-line"><div class="inline-course-top"><div class="course-heading-centered"><span class="course-detail-code">'+escape(c.code)+'</span><div class="course-title-with-badge"><h3>'+escape(c.name)+'</h3>'+mitigationBadge(c)+'</div><div class="course-facts">'+facts.map(([label,value])=>'<div class="course-fact"><small>'+escape(label)+'</small><strong>'+escape(value)+'</strong></div>').join('')+'</div></div><button class="inline-close" data-close-course aria-label="Close course details">×</button></div>' +'<div class="table-scroll"><table class="spot-table"><thead><tr><th>Coursework name</th><th>Weight</th><th>Deadline</th><th>Submit via</th><th>Submission</th><th>Grade</th></tr></thead><tbody>'+assessmentRows(c)+'</tbody></table></div><div class="inline-course-foot">Unit mark: '+(c.mark!=null?escape(String(c.mark)):'Awaiting results')+'</div></div>';}
function deadlinePreview(){const next=upcoming().filter(a=>!submissionDone(a)).slice(0,3);return '<section class="spot-section deadline-preview"><div class="section-head"><h2 class="section-title">Upcoming deadlines</h2><button class="text-link" data-view="deadlines">View all →</button></div><p class="section-help">Your next three assessment deadlines.</p><div class="preview-deadlines">'+(next.length?next.map(a=>{const days=dueDays(a.due);return '<div class="preview-deadline '+(days<=3?'deadline-warning':'')+'"><span class="preview-date">'+formatDate(a.due)+'</span><div class="preview-detail"><strong>'+escape(a.name)+'</strong><small>'+escape(a.course.code)+' · '+escape(a.course.name)+'</small></div><span class="days-pill '+(days<=3?'days-warning':'')+'">'+(days===0?'Due today':days===1?'Due in 1 day':'Due in '+days+' days')+'</span></div>'}).join(''):'<div class="no-assessments">No upcoming deadlines.</div>')+'</div></section>';}
function recentUpdates(){
 const updates=Array.isArray(data.recentUpdates)?data.recentUpdates:[];
 const seen=localStorage.getItem('spot-recent-seen')===JSON.stringify(updates);
 return '<details class="spot-notification" id="spot-notification"><summary aria-label="Recent updates" title="Recent updates"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg>'+(updates.length&&!seen?'<span class="spot-notification-dot" aria-hidden="true"></span>':'')+'</summary><div class="spot-notification-popover"><strong class="spot-notification-title">Recent updates</strong>'+(updates.length?updates.slice(0,3).map(u=>'<div class="spot-notification-item"><strong>'+escape(u.title||'Course update')+'</strong><span>'+escape(u.course||'')+(u.course?' · ':'')+escape(u.message||'')+'</span>' +'</div>').join(''):'<p>No recent updates</p>')+'</div></details>';
}
function overview(){
 const bellHolder=document.getElementById('spot-notification-holder');if(bellHolder)bellHolder.innerHTML=recentUpdates();
const years=[2024,2025,2026].map(y=>'<button class="year-tab '+(state.year===y?'selected':'')+'" data-year="'+y+'">'+y+'/'+String(y+1).slice(-2)+'</button>').join('');
const courses=orderedCourses(currentYearCourses());
// Illustrative year marks for the prototype, independent of recorded module results.
const demoYearMarks={2024:67.5,2025:69.2,2026:72.4};
const yearMarkLabel='Year mark';
const yearMarkValue=state.year===2026?'Awaiting results':demoYearMarks[state.year].toFixed(1)+'%';
const grouped=[["Semester 1",courses.filter(c=>c.semester==="Semester 1")],["Semester 2",courses.filter(c=>c.semester==="Semester 2")],["Year-long",courses.filter(c=>!["Semester 1","Semester 2"].includes(c.semester))]].filter(g=>g[1].length);
const activeGroup=grouped.find(g=>g[0]===state.overviewSemester)||grouped[0];
const previewCount=state.overviewLayoutPreview||0;
const shownCourses=previewCount?courses.slice(0,previewCount):activeGroup[1];
const courseLink=c=>'<button type="button" class="ov-module-choice'+(state.courseId===c.id?' is-selected':'')+'" data-course="'+escape(c.id)+'"><span>'+escape(c.name&&c.name!==c.code?c.name:c.code)+'</span>'+(c.name&&c.name!==c.code?'<small>'+escape(c.code)+'</small>':'')+'</button>';
const groupSize=shownCourses.length===4?2:3;
const linkRows=[];
for(let i=0;i<shownCourses.length;i+=groupSize)linkRows.push('<div class="ov-inline-course-row">'+shownCourses.slice(i,i+groupSize).map(courseLink).join('')+'</div>');
const tabs='<div class="ov-selector-tools"><div class="ov-semester-nav" role="tablist" aria-label="Course semester">'+grouped.map(([label,cs],i)=>'<button type="button" role="tab" id="ov-sem-tab-'+i+'" aria-controls="ov-semester-panel" aria-selected="'+(activeGroup[0]===label)+'" data-overview-semester="'+escape(label)+'">'+label+'</button>').join('')+'</div><label class="ov-layout-preview-label">Layout preview <select id="ov-layout-preview" aria-label="Preview course layout"><option value="0"'+(!previewCount?' selected':'')+'>Actual courses</option><option value="5"'+(previewCount===5?' selected':'')+'>5 modules</option><option value="6"'+(previewCount===6?' selected':'')+'>6 modules</option></select></label></div>'+(previewCount?'<p class="ov-layout-caption">Layout preview · sample from this year’s modules</p>':'')+'<div class="ov-module-grid ov-inline-links" id="ov-semester-panel" role="tabpanel" aria-labelledby="ov-sem-tab-'+grouped.indexOf(activeGroup)+'">'+linkRows.join('')+'</div>';

const releasedCount=courses.filter(c=>c.mark!=null).length;
const totalCredits=courses.reduce((t,c)=>t+(Number(c.credits)||0),0);
const resultRow=c=>{const sp=splitFor(c);const parts=sp?sp.split('/').map(x=>Number(x.trim())):null;const cw=parts?parts[0]:null,ex=parts?parts[1]:null;const title=c.name&&c.name!==c.code?c.name:c.code;
const status=c.mark!=null?'<span class="ov-final-mark"><small>Module mark</small><strong>'+escape(String(c.mark))+'%</strong></span>':'<span class="ov-pill">Awaiting</span>';
const componentLabel=(label,weight,mark)=>'<span class="ov-mark-component"><span class="ov-weight-label">'+label+': <strong>'+weight+'%</strong></span>'+(mark!=null?'<b>'+escape(String(mark))+'%</b>':'')+'</span>';
const bar=parts?'<div class="ov-bar" role="img" aria-label="Coursework '+cw+' percent'+(ex?', exam '+ex+' percent':'')+'"><span class="ov-bar-cw" style="width:'+cw+'%"></span>'+(ex?'<span class="ov-bar-ex" style="width:'+ex+'%"></span>':'')+'</div><div class="ov-legend">'+componentLabel('Coursework',cw,c.cwMark)+(ex?componentLabel('Exam',ex,c.examMark):'')+'</div>':'<div class="ov-legend"><span>Assessment split pending</span></div>';
return '<div class="ov-row"><div class="ov-row-top"><button class="ov-title table-course-link" data-course="'+escape(c.id)+'">'+escape(title)+'</button>'+(c.specialCircumstances?'<span class="special-badge" data-hint="'+(c.specialCircumstances==='S'?'Mark has been scaled.':'Special circumstances indicator')+'">'+escape(c.specialCircumstances)+'</span>':'')+status+'</div><div class="ov-code">'+escape(c.code)+' · '+c.credits+' credits</div>'+bar+'</div>'};
const semCard=([label,cs],full)=>'<section class="ov-sem'+(full?' is-full':'')+'" aria-label="'+escape(label)+'"><h3 class="ov-sem-head"><span>'+escape(label)+'</span><small>'+cs.reduce((t,c)=>t+(Number(c.credits)||0),0)+' credits</small></h3>'+cs.map(resultRow).join('')+'</section>';
const halves=grouped.filter(g=>g[0]!=="Year-long"),yearLong=grouped.filter(g=>g[0]==="Year-long");
const academic='<div class="ov-sems">'+halves.map(g=>semCard(g,halves.length===1)).join('')+yearLong.map(g=>semCard(g,true)).join('')+'</div><div class="ov-year-mark"><span>Overall year mark</span><strong>'+yearMarkValue+'</strong></div>';

root.innerHTML=heading("The University of Manchester","Academic overview","Your modules, assessments, deadlines and results in one place.")+

'<div class="overview-top-grid"><div class="overview-academic-column"><div class="overview-profile-card"><div class="student-avatar-mini">'+escape(data.student.initials)+'</div><div class="compact-profile-info"><strong>'+escape('Leen Abdulaziz A Alkhshan')+'</strong><span>'+escape(data.student.programme)+' · '+escape(data.student.year)+'</span><details class="ov-profile-disclosure"><summary>Student details</summary><div class="ov-profile-details"><dl class="ov-profile-fields"><div><dt>Student ID</dt><dd>11569853</dd></div><div><dt>Username</dt><dd>z88095la</dd></div><div><dt>Personal tutor</dt><dd>Ke Chen</dd></div><div><dt>Tutor group</dt><dd>U73</dd></div></dl><div class="ov-profile-activity"><h4>Recent activity</h4><dl><div><dt>Git push</dt><dd>27 Oct</dd></div><div><dt>SPOT access</dt><dd>16 Nov</dd></div><div><dt>Canvas sync</dt><dd>16 Nov · 13:04</dd></div></dl></div></div></details></div></div><div class="spot-switcher compact-academic-picker"><div class="spot-year-strip"><span class="strip-label">Academic year</span>'+years+'</div><div class="spot-course-strip overview-course-accordion"><button type="button" class="overview-course-toggle" data-toggle-overview-courses aria-expanded="'+(state.overviewCoursesOpen?'true':'false')+'"><span>Courses</span><span class="overview-course-count">'+courses.length+' modules</span><span class="overview-course-chevron" aria-hidden="true">'+(state.overviewCoursesOpen?'⌃':'⌄')+'</span></button><div class="semester-clusters ov-semester-picker" '+(state.overviewCoursesOpen?'':'hidden')+'>'+tabs+'</div></div></div></div>'+
'<div class="overview-deadline-column'+(state.courseId?' mobile-hide-when-course-open':'')+'"><button type="button" class="mobile-deadlines-toggle" data-toggle-overview-deadlines aria-expanded="'+(state.overviewDeadlinesOpen?'true':'false')+'"><span>Upcoming deadlines</span><span class="mobile-deadlines-toggle-right"><span aria-hidden="true">'+(state.overviewDeadlinesOpen?'⌃':'⌄')+'</span></span></button><button type="button" class="mobile-deadlines-view-all" data-view="deadlines">View all →</button><div class="overview-deadlines-content'+(state.overviewDeadlinesOpen?' mobile-expanded':'')+'">'+deadlinePreview()+'</div></div>'+'</div>'+
'<section class="spot-section">'+(state.courseId?'<div class="section-head"><h2 class="section-title">Course details</h2><button class="text-link" data-clear-course>← Academic overview</button></div>'+inlineCourseDetail(state.courseId):'<div class="section-head"><h2 class="section-title">Course results</h2></div>'+academic)+'</section>';
}
function courses(){const totalModules=data.courses.length,totalCredits=data.courses.reduce((sum,c)=>sum+(Number(c.credits)||0),0);const filtered=data.courses.filter(c=>(state.semester==="All"||c.semester===state.semester)&&[c.name,c.code,c.lead].join(" ").toLowerCase().includes(state.search.toLowerCase()));root.innerHTML=heading("COURSE DIRECTORY","My courses","Find your modules and view their assessment information.")+'<div class="course-stats"><div class="course-stat"><span class="course-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C9.5 4.7 6.2 4.4 3 5v13c3.2-.6 6.5-.3 9 1.5 2.5-1.8 5.8-2.1 9-1.5V5c-3.2-.6-6.5-.3-9 1.5Z"/><path d="M12 6.5v13"/></svg></span><div><strong>'+totalModules+'</strong><small>Total modules</small></div></div><div class="course-stat"><span class="course-stat-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3.6 3.3 8.4 3.3 12 0v-5"/><path d="M22 9v7"/></svg></span><div><strong>'+totalCredits+'</strong><small>Credits this year</small></div></div></div>'+
'<div class="search-row courses-search-row"><div class="filter-bar">'+["All","Semester 1","Semester 2"].map(s=>'<button class="filter '+(state.semester===s?'active':'')+'" data-semester="'+s+'">'+s+'</button>').join("")+'</div><input class="search" id="course-search" type="search" aria-label="Search courses" placeholder="Search courses…" value="'+escape(state.search)+'"></div>'+
'<div class="course-grid">'+filtered.map(c=>'<button class="card course-card" data-course="'+escape(c.id)+'">'+'<h3>'+escape(c.name)+'</h3><span class="course-code">'+escape(c.code)+'</span><div class="course-card-footer"><span>'+escape(c.semester)+'</span><span>'+c.credits+' credits →</span></div></button>').join("")+'</div>'+(filtered.length?'':'<div class="card empty">No courses match this search.</div>');}
function courseDetail(){const c=data.courses.find(x=>x.id===state.courseId);if(!c){state.courseId=null;courses();return;}const split=splitFor(c),parts=split?split.split('/').map(Number):[null,null],cw=parts[0],exam=parts[1];const pct=n=>Number(n.toFixed(2))+'%';const contribution=a=>cw==null?'—':pct(a.weight*cw/100);const cards=c.assessments.map(a=>{const days=a.due?dueDays(a.due):null;const soon=days!==null&&days>=0&&days<=10&&!submissionDone(a);return '<div class="weighting-item">'+(soon?'<span class="assessment-soon-tag">'+(days===0?'Due today':'In '+days+' '+(days===1?'day':'days'))+'</span>':'')+'<div class="weighting-item-heading"><span>'+escape(a.name)+'</span></div><strong>'+a.weight+'% <small>of coursework</small></strong><div class="weight-track"><div style="width:'+a.weight+'%"></div></div><small class="weighting-due">Due '+(a.due?formatDate(a.due):'date not available')+'</small></div>';}).join('');const desc=c.description&&c.description.trim()!==c.name.trim()&&!/^Semester [12] course$/i.test(c.description.trim())?c.description:null;const extraPanel='<div class="course-hub-extras"><section class="card panel-pad"><h2 class="section-title">Module description</h2><p>'+(desc?escape(desc):'Official module description not yet available.')+'</p></section></div>';root.innerHTML='<button class="back-button" id="back-courses">← All courses</button>'+heading(c.code,c.name,'')+(split?'<div class="component-summary"><h2>How this unit is assessed</h2><p>Here’s how coursework and exams contribute to your overall module mark.</p><div class="component-summary-grid"><div class="component-stat"><span>Coursework</span><strong>'+cw+'%</strong><small>of the entire unit</small></div><div class="component-stat"><span>Exam</span><strong>'+exam+'%</strong><small>of the entire unit</small></div></div><div class="component-track"><span style="width:'+cw+'%"></span></div></div>':'')+'<div class="assessment-component-title"><h2>Coursework assessments</h2></div><div class="weighting-summary">'+(cards||'<div class="card no-assessments">No assessments listed yet.</div>')+'</div>'+'<div class="detail-grid"><section><div class="section-head"><h2 class="section-title">Course details</h2></div><div class="card panel-pad"><div class="info-line"><span>Course code</span><b>'+escape(c.code)+'</b></div><div class="info-line"><span>Semester</span><b>'+escape(c.semester)+'</b></div><div class="info-line"><span>Credits</span><b>'+c.credits+'</b></div><div class="info-line"><span>Course lead</span><b>'+escape(c.lead)+'</b></div></div></section></div>'+extraPanel;const details=root.querySelector('.detail-grid');if(details){details.classList.add('course-facts-top');root.querySelector('.page-header')?.after(details);}}
const deadlineTitle=a=>a.name.replace(/^\d+-[^-]+-S-/,'').replace(/-/g,' ');
function deadlinesPage(){
 const all=deadlines();
 const query=state.deadlineSearch.trim().toLowerCase();
 const items=all.filter(a=>(state.showFormative||!(/formative/i.test(a.type||'')||/-F-/.test(a.name)))&&(!state.deadlineCourse||a.course.id===state.deadlineCourse)&&(!query||[a.name,deadlineTitle(a),a.course.name,a.course.code].join(' ').toLowerCase().includes(query)));

 const first=items.find(a=>dueDays(a.due)>=0)||items[0];
 const base=state.calendarMonth||((first?.due||new Date().toISOString().slice(0,10)).slice(0,7));
 const [y,m]=base.split('-').map(Number);
 const firstDay=new Date(y,m-1,1),offset=(firstDay.getDay()+6)%7,days=new Date(y,m,0).getDate();
 const cells=Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{
  const day=i-offset+1;if(day<1||day>days)return '<div class="spot-calendar-blank" aria-hidden="true"></div>';
  const key=base+'-'+String(day).padStart(2,'0'),events=items.filter(a=>a.due===key);

  const eventHTML=a=>'<div class="spot-calendar-event" title="'+escape(a.course.code+' · '+a.name)+'"><strong>'+escape(a.course.code)+'</strong><span>'+escape(a.name)+'</span></div>';
  return '<div class="spot-calendar-day'+(events.length?' has-deadline':'')+'"><span class="spot-calendar-number">'+day+'</span>'+(events.length?eventHTML(events[0]):'')+(events.length>1?'<details class="dl-expand-day"><summary><span class="dl-expand-label">Expand · '+events.length+'</span><span class="dl-collapse-label">Collapse</span></summary>'+events.slice(1).map(eventHTML).join('')+'</details>':'')+'</div>';

 }).join('');
 const calendar='<div class="spot-calendar card"><div class="spot-calendar-header"><button type="button" data-calendar-step="-1" aria-label="Previous month">‹</button><h2 class="spot-calendar-month spot-calendar-font-'+state.calendarFont+'">'+firstDay.toLocaleDateString('en-GB',{month:'long',year:'numeric'})+'</h2><button type="button" data-calendar-step="1" aria-label="Next month">›</button></div><div class="spot-calendar-grid">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>'<div class="spot-calendar-weekday">'+d+'</div>').join('')+cells+'</div>'+'<div class="spot-calendar-mobile-agenda"><h3>Deadlines this month</h3>'+(()=>{const monthly=items.filter(a=>a.due&&a.due.startsWith(base)).sort((a,b)=>a.due.localeCompare(b.due));return monthly.length?monthly.map(a=>'<div class="spot-calendar-mobile-agenda-item"><span class="spot-calendar-mobile-agenda-date">'+new Date(a.due+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})+'</span><div><strong>'+escape(a.course.code)+'</strong><span>'+escape(a.name)+'</span></div></div>').join(''):'<p>No deadlines this month.</p>'})()+'</div></div>';


 const ordered=[...items].sort((a,b)=>(dueDays(a.due)<0)-(dueDays(b.due)<0)||a.due.localeCompare(b.due)||(a.dueTime||'14:00').localeCompare(b.dueTime||'14:00'));
 const clock=a=>{const [h,m]=(a.dueTime||'14:00').split(':').map(Number);return (h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h>=12?' p.m.':' a.m.');};
 const deadlineState=a=>submissionDone(a)?['submitted','✓ Submitted']:dueDays(a.due)<0?['missed','Missed submission']:['pending','Not submitted'];

 const groups=new Map();
 ordered.forEach(a=>{if(!groups.has(a.due))groups.set(a.due,[]);groups.get(a.due).push(a);});
 let earlier=false;
 const agenda=ordered.length?'<div class="dl-agenda dl-compact dl-grouped"><div class="dl-list-head" aria-hidden="true"><span>Due</span><span>Course / Assessment</span><span>Submission</span><span>Extension</span></div>'+[...groups].map(([day,entries])=>{
  const d=date(day),times=[...new Set(entries.map(clock))];
  const archive=dueDays(day)<0&&!earlier?(earlier=true,'</div><details class="dl-past-section"><summary>Earlier deadlines</summary><div class="dl-agenda dl-compact dl-grouped dl-past-list">'):'';
  return archive+'<section class="dl-shared-day" aria-label="'+formatDate(day)+'"><div class="dl-shared-date"><div class="dl-small-calendar"><strong>'+d.getDate()+'</strong><span>'+d.toLocaleDateString('en-GB',{month:'short'})+'</span><small>'+d.getFullYear()+'</small></div><div class="dl-date-time"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="10" cy="10" r="7.2"/><path d="M10 5.7V10l2.8 1.7"/></svg><span>'+(times.length===1?escape(entries[0].dueTime||'14:00'):'Times vary')+'</span></div></div><div class="dl-shared-entries">'+entries.map(a=>{
   const [status,label]=deadlineState(a);
   return '<article class="dl-shared-row is-'+status+'"><div class="dl-agenda-info"><h2><button type="button" class="dl-course-title" data-course="'+escape(a.course.id)+'">'+escape(a.course.name)+'</button><span class="dl-inline-code"> | '+escape(a.course.code)+'</span></h2><div class="dl-assessment-name">'+escape(a.name)+'</div>'+(times.length>1?'<small class="dl-specific-time">'+escape(clock(a))+'</small>':'')+'</div><span class="dl-state is-'+status+'">'+label+'</span>'+(status==='submitted'?'<span class="dl-extension-unavailable">—</span>':a.extensionAvailable===false?'<span class="dl-extension-unavailable">Not available</span>':'<a class="dl-extension" href="'+extensionLink+'" target="_blank" rel="noopener noreferrer" aria-label="Apply for extension: '+escape(a.name)+'">Apply <svg class="dl-external-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 2.5h4v4M13.5 2.5l-7 7"/><path d="M6.5 3.5h-3v9h9v-3"/></svg></a>')+'</article>';
  }).join('')+'</div></section>';
 }).join('')+'</div>'+(earlier?'</details>':''):'<p class="dl-agenda-empty" role="status">No deadlines match your filters.</p>';
 const next=all.find(a=>dueDays(a.due)>=0&&!submissionDone(a)&&(state.showFormative||!(/formative/i.test(a.type||'')||/-F-/.test(a.name))));
 const toggle=(attr,value,label,active)=>'<button type="button" '+attr+'="'+value+'" class="'+(active?'selected':'')+'" aria-pressed="'+active+'">'+label+'</button>';
 const tools='<div class="dl-agenda-tools"><label class="dl-formative-toggle"><input type="checkbox" id="deadline-formative"'+(state.showFormative?' checked':'')+'> Show formative</label><input type="search" id="deadline-search" class="search" aria-label="Search assessments" placeholder="Search assessments…" value="'+escape(state.deadlineSearch)+'"><select id="deadline-course" aria-label="Filter by course"><option value="">All courses</option>'+data.courses.map(c=>'<option value="'+escape(c.id)+'"'+(state.deadlineCourse===c.id?' selected':'')+'>'+escape(c.code)+' · '+escape(c.name)+'</option>').join('')+'</select><div class="dl-toggle" role="group" aria-label="Deadline display">'+toggle('data-deadline-mode','list','List',state.deadlineMode==='list')+toggle('data-deadline-mode','calendar','Calendar',state.deadlineMode==='calendar')+'</div></div>';
 root.innerHTML='<div class="dl-page">'+heading('','Deadlines',next?'Next deadline · '+formatDate(next.due):'All your course assessments, organised by due date.')+tools+(state.deadlineMode==='calendar'?calendar:agenda)+'</div>';

}
document.addEventListener('change',e=>{if(e.target.matches('[data-calendar-font]')){state.calendarFont=e.target.value;const h=document.querySelector('.spot-calendar-month');if(h)h.className='spot-calendar-month spot-calendar-font-'+state.calendarFont;}});
document.addEventListener('click',e=>{
 const period=e.target.closest('[data-deadline-period]');if(period){state.deadlinePeriod=period.dataset.deadlinePeriod;state.calendarMonth=null;deadlinesPage();return;}
 const mode=e.target.closest('[data-deadline-mode]');if(mode){state.deadlineMode=mode.dataset.deadlineMode;deadlinesPage();return;}
 const step=e.target.closest('[data-calendar-step]');if(step){state.calendarSelected=null;const base=state.calendarMonth||(deadlines().find(a=>dueDays(a.due)>=0)||deadlines()[0])?.due?.slice(0,7)||new Date().toISOString().slice(0,7);const [y,m]=base.split('-').map(Number);const d=new Date(y,m-1+Number(step.dataset.calendarStep),1);state.calendarMonth=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');deadlinesPage();return;}

});

document.addEventListener('change',e=>{if(e.target.id==='deadline-formative'){state.showFormative=e.target.checked;deadlinesPage();return;}if(e.target.id==='deadline-course'){state.deadlineCourse=e.target.value;state.calendarMonth=null;deadlinesPage();}});
document.addEventListener('input',e=>{if(e.target.id==='deadline-search'){state.deadlineSearch=e.target.value;deadlinesPage();document.getElementById('deadline-search')?.focus();}});

function grades(){
 const years=Object.keys(data.academicHistory||{}).sort();
 const history=years.map((year,i)=>{
  const released=(data.academicHistory[year]||[]).filter(c=>Number.isFinite(c.mark)&&c.mark>0&&Number(c.credits)>0);
  const credits=released.reduce((n,c)=>n+c.credits,0);
  return {year,number:i+1,released,average:credits?released.reduce((n,c)=>n+c.mark*c.credits,0)/credits:null};
 });
 const valid=history.filter(h=>h.average!==null);
 const all=history.flatMap(h=>h.released.map(c=>({...c,yearNumber:h.number})));
 const sorted=[...all].sort((a,b)=>b.mark-a.mark);
 const strongest=sorted.slice(0,4);
 const results=strongest.map(c=>'<div class="grade-module-row"><div><strong>'+escape(c.code)+'</strong><span>'+escape(c.name)+'</span></div><b>'+Number(c.mark).toFixed(1)+'%</b></div>').join('');
 const byYear=valid.map(h=>'<div class="grade-year-chip"><span>Year '+h.number+'</span><strong>'+h.average.toFixed(1)+'%</strong></div>').join('');
 const last=valid.length>1?valid[valid.length-1].average-valid[valid.length-2].average:null;
 const comparison=last===null?'':('<span class="grade-delta '+(last>=0?'up':'down')+'">'+(last>=0?'↑ +':'↓ ')+Math.abs(last).toFixed(1)+' points since Year '+valid[valid.length-2].number+'</span>');
 const yearPanel='<div class="grade-compact-summary"><div class="grade-compact-title"><h2>Results at a glance</h2><p>Explore your marks across modules and academic years.</p></div><div class="grade-year-chips">'+(byYear||'<span>Results will appear here when released.</span>')+'</div>'+comparison+'</div>';
 const bars=sorted.slice(0,8).map(c=>'<div class="grade-module-bar-row"><div class="grade-module-bar-name"><strong>'+escape(c.code)+'</strong><span>'+escape(c.name)+'</span></div><div class="progress-chart-track"><div class="progress-chart-fill" style="width:'+Math.max(0,Math.min(100,c.mark))+'%"></div></div><b>'+Number(c.mark).toFixed(1)+'%</b></div>').join('');
 root.innerHTML=heading("ACADEMIC PERFORMANCE","Grades & progress","Explore your results and plan your next module target.")+
 '<section class="card progress-panel grade-overview-panel">'+yearPanel+'<div class="grade-module-breakdown"><h3>Module performance</h3><p>Compare your highest recorded marks across modules.</p>'+(bars||'<p>Module results will appear here when available.</p>')+'</div></section>'+
 '<section class="card progress-panel progress-target-panel"><h2>Module grade planner</h2><p>Select a module and your target grade to see the marks you need to achieve it.</p><div class="planner-top"><label>Module<select id="planner-module"><option value="">Choose a module</option>'+data.courses.map(c=>'<option value="'+escape(c.id)+'">'+escape(c.code)+' · '+escape(c.name)+'</option>').join('')+'</select></label><div class="planner-goals" role="group" aria-label="Target module mark"><button type="button" class="planner-goal" data-planner-target="40">40%</button><button type="button" class="planner-goal" data-planner-target="60">60%</button><button type="button" class="planner-goal selected" data-planner-target="70">70%</button><button type="button" class="planner-goal" data-planner-target="80">80%+</button></div></div><div id="planner-assessments" class="planner-assessments"><p>Choose a module to view its assessments.</p></div><div id="planner-summary" aria-live="polite"></div></section>';
 renderPlannerAssessments();
}
/* Presentation-only marks: consistent illustrative results for the grade calculator. */
const plannerDemoEntries=course=>{
 const parts=splitFor(course)?.split('/').map(Number), assessments=course.assessments||[];
 if(!parts||!assessments.length)return [];
 const entries=assessments.map((a,i)=>({name:a.name,kind:'coursework',weight:Number(a.weight)*parts[0]/100,mark:null}));
 if(parts[1]>0)entries.push({name:"Exam",kind:"exam",weight:parts[1],mark:null});
 // Stable demo scenarios: completed modules, one result left, and multiple results left.
 const scenarios={COMP33511:"complete",COMP34111:"partial",COMP34711:"one-left",COMP34212:"partial",COMP34612:"complete",COMP34812:"one-left",COMP30040:"partial"};
 const scenario=scenarios[course.code]||"partial";
 const count=entries.length;
 const knownCount=scenario==="complete"?count:scenario==="one-left"?Math.max(0,count-1):Math.min(count-1,Math.max(1,Math.floor(count/2)));
 entries.forEach((e,i)=>{if(i<knownCount)e.mark=[72,66,78,70,74][i%5];});
 return entries;
};
let plannerTarget=70;
function renderPlannerAssessments(){
 const holder=document.getElementById('planner-assessments'),summary=document.getElementById('planner-summary');
 if(!holder)return;
 const course=data.courses.find(c=>c.id===document.getElementById('planner-module')?.value);
 if(!course){holder.innerHTML='<p>Choose a module to view its assessments.</p>';if(summary)summary.innerHTML='';return;}
 const parts=splitFor(course)?.split('/').map(Number);
 const assessments=course.assessments||[];
 let html='<div class="planner-course-info planner-assessment-split">'+(parts?'<span>Coursework: <strong>'+parts[0]+'%</strong></span><span class="planner-split-divider" aria-hidden="true"></span><span>Exam: <strong>'+parts[1]+'%</strong></span>':'<span>Assessment breakdown unavailable</span>')+'</div>';
 if(!assessments.length){holder.innerHTML=html+'<p>Assessment details have not been published for this module.</p>';if(summary)summary.innerHTML='';return;}
 const demo=plannerDemoEntries(course),coursework=demo.filter(a=>a.kind==='coursework'&&a.weight>0),exam=demo.find(a=>a.kind==='exam');
 if(coursework.length)html+='<section class="planner-coursework-section" aria-label="Coursework"><div class="planner-assessment-head"><span>Coursework</span><span>Module weight</span><span>Result</span></div>'+coursework.map(a=>'<div class="planner-assessment-row"><span>'+escape(a.name)+'</span><span>'+a.weight.toFixed(1)+'%</span><span class="planner-recorded-mark">'+(a.mark===null?'Awaiting mark':a.mark.toFixed(1)+'%')+'</span></div>').join('')+'</section>';
 if(exam)html+='<section class="planner-exam-section" aria-label="Exam"><div class="planner-assessment-head"><span>Exam</span><span>Module weight</span><span>Result</span></div><div class="planner-assessment-row"><span>Exam result</span><span>'+exam.weight.toFixed(1)+'%</span><span class="planner-recorded-mark">'+(exam.mark===null?'Awaiting mark':exam.mark.toFixed(1)+'%')+'</span></div></section>';
 holder.innerHTML=html;updatePlanner();
}
function updatePlanner(){
 const course=data.courses.find(c=>c.id===document.getElementById('planner-module')?.value);
 const output=document.getElementById('planner-summary');if(!course||!output)return;
 const parts=splitFor(course)?.split('/').map(Number),assessments=course.assessments||[];
 const sum=assessments.reduce((n,a)=>n+Number(a.weight||0),0);
 if(!parts||!assessments.length||Math.abs(sum-100)>0.05){output.innerHTML='<p class="planner-status">A complete assessment breakdown is needed to calculate this module.</p>';return;}
 const entries=plannerDemoEntries(course);
 const known=entries.filter(a=>a.mark!==null),missing=entries.filter(a=>a.mark===null);
 const points=known.reduce((n,a)=>n+a.mark*a.weight/100,0),remaining=missing.reduce((n,a)=>n+a.weight,0);
 const fmt=n=>n.toFixed(1)+'%';
 if(!known.length){output.innerHTML='<div class="planner-result"><p><strong>Waiting for your first assessment result.</strong> Once marks appear in your course results, this planner will calculate what you need for '+fmt(plannerTarget)+' overall.</p></div>';return;}
 let message;
 if(remaining<0.01)message='Your module result is <strong>'+fmt(points)+'</strong>. '+(points>=plannerTarget?'You have reached your target.':'Your result is below your target.');
 else if(missing.length===1){const needed=(plannerTarget-points)*100/remaining;message=needed>100?'Reaching '+fmt(plannerTarget)+' is no longer mathematically possible.':needed<=0?'Your recorded results already put you above '+fmt(plannerTarget)+'.':'You need <strong>'+fmt(needed)+'</strong> in <strong>'+escape(missing[0].name)+'</strong> to finish with '+fmt(plannerTarget)+'.';}
 else{const needed=(plannerTarget-points)*100/remaining;message=needed>100?'Reaching '+fmt(plannerTarget)+' is no longer mathematically possible.':needed<=0?'Your recorded results already put you above '+fmt(plannerTarget)+'.':'You need an average of <strong>'+fmt(needed)+'</strong> across your remaining assessments to finish with '+fmt(plannerTarget)+'.';}
 output.innerHTML='<div class="planner-result"><p>'+message+'</p>'+(missing.length?'<p class="planner-missing planner-missing-compact"><strong>Awaiting marks for:</strong> '+missing.map(a=>'<span class="planner-remaining-inline">'+escape(a.name)+' <small>('+a.weight.toFixed(1)+'%)</small></span>').join('')+'</p>':'')+'</div>';
}
function render(){breadcrumb.textContent=state.courseId&&state.view==="courses"?"Course details":labels[state.view];nav.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===state.view));if(state.view==="overview")overview();if(state.view==="courses")state.courseId?courseDetail():courses();if(state.view==="deadlines")deadlinesPage();if(state.view==="grades")grades();}
document.addEventListener('toggle',e=>{if(e.target.id==='spot-notification'&&e.target.open){localStorage.setItem('spot-recent-seen',JSON.stringify(Array.isArray(data.recentUpdates)?data.recentUpdates:[]));e.target.querySelector('.spot-notification-dot')?.remove();}},true);
document.addEventListener('click',e=>{const n=document.getElementById('spot-notification');if(n?.open&&!n.contains(e.target))n.open=false;});
document.addEventListener("click",e=>{const feedback=e.target.closest('[data-feedback]');const copyTag=e.target.closest('[data-copy-tag]');if(feedback){const c=[...data.courses,...Object.values(data.academicHistory||{}).flat()].find(x=>x.id===feedback.dataset.feedback);const a=c?.assessments[Number(feedback.dataset.assessment)];if(a?.feedback){document.getElementById('spot-feedback-dialog')?.remove();const d=document.createElement('dialog');d.id='spot-feedback-dialog';d.className='feedback-dialog';d.innerHTML='<div class="feedback-dialog-head"><h2>Assessment feedback</h2><button data-close-feedback aria-label="Close feedback">×</button></div><h3>'+escape(a.name)+'</h3><p>'+escape(a.feedback)+'</p>';document.body.appendChild(d);d.showModal();}return;}if(e.target.closest('[data-close-feedback]')){document.getElementById('spot-feedback-dialog')?.close();document.getElementById('spot-feedback-dialog')?.remove();return;}if(copyTag){const tag=copyTag.dataset.copyTag;if(navigator.clipboard?.writeText){navigator.clipboard.writeText(tag).then(()=>{copyTag.textContent='Copied ✓';clearTimeout(copyTag._restoreTimer);copyTag._restoreTimer=setTimeout(()=>{if(copyTag.isConnected)copyTag.textContent='Git tag ⧉';},1400)}).catch(()=>{copyTag.textContent='Git tag ⧉'});}else{copyTag.textContent='Git tag ⧉';}return;}const course=e.target.closest("[data-course]");const view=e.target.closest("[data-view]");const semester=e.target.closest("[data-semester]");const year=e.target.closest("[data-year]");if(e.target.closest('[data-toggle-overview-deadlines]')){state.overviewDeadlinesOpen=!state.overviewDeadlinesOpen;render();}else if(e.target.closest('[data-toggle-overview-courses]')){state.overviewCoursesOpen=!state.overviewCoursesOpen;render();}else if(course){if(state.view==='overview'){state.courseId=state.courseId===course.dataset.course?null:course.dataset.course;render();}else{state.view='courses';state.courseId=course.dataset.course;render();window.scrollTo(0,0);}}else if(e.target.closest('[data-close-course]')||e.target.closest('[data-clear-course]')){state.courseId=null;render();}else if(view){state.view=view.dataset.view;state.courseId=null;render();document.getElementById("sidebar").classList.remove("open");window.scrollTo(0,0);}else if(year){state.year=Number(year.dataset.year);state.courseId=null;state.view='overview';render();}else if(semester){state.semester=semester.dataset.semester;render();}else if(e.target.closest("#back-courses")){state.courseId=null;render();}else if(e.target.closest("#menu-toggle")){document.getElementById("sidebar").classList.toggle("open");}});
// Show hover/focus help above table overflow containers.
let spotHint;
function hideSpotHint(){spotHint?.remove();spotHint=null;}
function showSpotHint(el){hideSpotHint();const hint=el.getAttribute('data-hint');if(!hint)return;spotHint=document.createElement('div');spotHint.className='spot-floating-hint';spotHint.setAttribute('role','tooltip');spotHint.textContent=hint;document.body.appendChild(spotHint);const r=el.getBoundingClientRect();const w=spotHint.offsetWidth;spotHint.style.left=Math.max(12,Math.min(window.innerWidth-w-12,r.left+r.width/2-w/2))+'px';const h=spotHint.offsetHeight;const above=r.top-h-9;const preferred=above>=12?above:r.bottom+9;spotHint.style.top=Math.max(12,Math.min(window.innerHeight-h-12,preferred))+'px';}
document.addEventListener('mouseover',e=>{const el=e.target.closest?.('[data-hint]');if(el&&(!spotHint||spotHint.dataset.source!==el.getAttribute('data-hint'))){showSpotHint(el);spotHint.dataset.source=el.getAttribute('data-hint');}});
document.addEventListener('mouseout',e=>{const el=e.target.closest?.('[data-hint]');if(el&&!el.contains(e.relatedTarget))hideSpotHint();});
document.addEventListener('focusin',e=>{const el=e.target.closest?.('[data-hint]');if(el)showSpotHint(el);});
document.addEventListener('focusout',e=>{if(e.target.closest?.('[data-hint]'))hideSpotHint();});
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-hint]');if(el){showSpotHint(el);spotHint.dataset.source=el.getAttribute('data-hint');}});
window.addEventListener('scroll',hideSpotHint,true);
window.addEventListener('resize',hideSpotHint);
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

document.addEventListener('change',e=>{if(e.target.id==='planner-module')renderPlannerAssessments();});
document.addEventListener('click',e=>{const b=e.target.closest('[data-planner-target]');if(!b)return;plannerTarget=Number(b.dataset.plannerTarget);document.querySelectorAll('[data-planner-target]').forEach(x=>x.classList.toggle('selected',x===b));updatePlanner();});
})();

/* Course names shown in a stable row beneath semester buttons. */
function spotCoursePreview(el,show){
 const box=el.closest('.spot-course-strip')?.querySelector('.course-strip-preview');
 if(!box)return;
 box.textContent=show?(el.dataset.coursePreview||'Course title unavailable'):'Hover over a module to see its name';
}
for(const [enter,leave] of [['mouseover','mouseout'],['focusin','focusout']]){
 document.addEventListener(enter,e=>{const el=e.target.closest?.('.course-tab[data-course-preview]');if(el)spotCoursePreview(el,true)});
 document.addEventListener(leave,e=>{const el=e.target.closest?.('.course-tab[data-course-preview]');if(el&&(!e.relatedTarget||!el.contains(e.relatedTarget)))spotCoursePreview(el,false)});
}

/* FONT PLAYGROUND DISABLED — uncomment this entire block to restore.
// Font playground parked below. Remove the outer block comment to restore it.
(() => {
 const families={Default:'',Helvetica:'Helvetica,Arial,sans-serif',Inter:'Inter,ui-sans-serif,Arial,sans-serif',Arial:'Arial,Helvetica,sans-serif',Georgia:'Georgia,serif',Verdana:'Verdana,Geneva,sans-serif',Tahoma:'Tahoma,Geneva,sans-serif','Trebuchet MS':'"Trebuchet MS",Arial,sans-serif','Times New Roman':'"Times New Roman",serif',Avenir:'"Avenir Next",Avenir,Arial,sans-serif',Manrope:'Manrope,Arial,sans-serif','DM Sans':'"DM Sans",Arial,sans-serif','Plus Jakarta Sans':'"Plus Jakarta Sans",Arial,sans-serif','IBM Plex Sans':'"IBM Plex Sans",Arial,sans-serif','Source Sans 3':'"Source Sans 3",Arial,sans-serif','Work Sans':'"Work Sans",Arial,sans-serif','Nunito Sans':'"Nunito Sans",Arial,sans-serif','Nunito Light':'"Nunito Sans",Arial,sans-serif','Public Sans':'"Public Sans",Arial,sans-serif'};
 const style=document.createElement('style');style.id='spot-font-playground-style';document.head.appendChild(style);
 const button=document.createElement('button');button.type='button';button.textContent='Aa  Fonts';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','spot-font-playground');button.className='spot-font-launcher';document.body.appendChild(button);
 const panel=document.createElement('aside');panel.id='spot-font-playground';panel.className='spot-font-playground';panel.hidden=true;panel.innerHTML='<div class="spot-font-title"><strong>Font playground</strong><button type="button" id="spot-font-close" aria-label="Close font playground">×</button></div><p>Try fonts live. Only your browser changes.</p><label for="spot-font-area">Change font in</label><select id="spot-font-area"><option value="tables">Course details + Deadlines tables</option><option value="all">Entire website</option></select><label for="spot-font-choice">Font</label><select id="spot-font-choice"></select><div class="spot-font-controls"><label for="spot-font-size">Text size <output id="spot-font-size-value">Original</output></label><input id="spot-font-size" type="range" min="0" max="20" step="1" value="0"><label for="spot-font-spacing">Letter spacing <output id="spot-font-spacing-value">0 px</output></label><input id="spot-font-spacing" type="range" min="-1" max="2" step="0.1" value="0"><label for="spot-font-weight">Font weight</label><select id="spot-font-weight"><option value="">Original</option><option value="400">Regular</option><option value="500">Medium</option><option value="600">Semi-bold</option></select><label for="spot-font-lineheight">Line height</label><select id="spot-font-lineheight"><option value="">Original</option><option value="1.25">Compact</option><option value="1.5">Balanced</option><option value="1.75">Airy</option></select></div><button type="button" id="spot-font-reset">Reset to original</button>';document.body.appendChild(panel);
 const choice=panel.querySelector('#spot-font-choice'),area=panel.querySelector('#spot-font-area');
 for(const name of Object.keys(families)){const o=document.createElement('option');o.value=name;o.textContent=name;choice.appendChild(o);}

 let saved=null;
 try{saved=JSON.parse(localStorage.getItem('spot-font-preview')||'null');}catch(e){}
 const size=panel.querySelector('#spot-font-size'),spacing=panel.querySelector('#spot-font-spacing'),weight=panel.querySelector('#spot-font-weight'),lineheight=panel.querySelector('#spot-font-lineheight');
 if(saved&&Object.prototype.hasOwnProperty.call(families,saved.font)){
  choice.value=saved.font;area.value=saved.area==='all'?'all':'tables';
  size.value=String(Math.min(20,Math.max(0,Number(saved.size)||0)));
  spacing.value=String(Math.min(2,Math.max(-1,Number(saved.spacing)||0)));
  if(['','400','500','600'].includes(String(saved.weight??'')))weight.value=String(saved.weight??'');
  if(['','1.25','1.5','1.75'].includes(String(saved.lineheight??'')))lineheight.value=String(saved.lineheight??'');
 }
 function apply(){
  const font=families[choice.value],px=Number(size.value),tracking=Number(spacing.value);
  const selector=area.value==='all'?'body,body *:not(.spot-font-playground):not(.spot-font-playground *):not(.spot-font-launcher)':
   '#content .spot-section .inline-course-panel .spot-table th,#content .spot-section .inline-course-panel .spot-table td,#content .deadlines-table-wrap .spot-table tbody td.deadline-assessment-cell,#content .deadlines-table-wrap .spot-table tbody td.deadline-date-cell,#content .overview-results-table tbody td:nth-child(2),#content .inline-course-panel .course-facts span:nth-child(3)';
  const rules=[];
  if(font)rules.push('font-family:'+font+'!important');
  if(px)rules.push('font-size:'+px+'px!important');
  if(tracking)rules.push('letter-spacing:'+tracking+'px!important');
  if(choice.value==='Nunito Light')rules.push('font-weight:300!important');else if(weight.value)rules.push('font-weight:'+weight.value+'!important');
  if(lineheight.value)rules.push('line-height:'+lineheight.value+'!important');
  style.textContent=rules.length?selector+'{'+rules.join(';')+';}':'';
  panel.querySelector('#spot-font-size-value').textContent=px?px+' px':'Original';
  panel.querySelector('#spot-font-spacing-value').textContent=tracking.toFixed(1)+' px';
  localStorage.setItem('spot-font-preview',JSON.stringify({font:choice.value,area:area.value,size:px,spacing:tracking,weight:weight.value,lineheight:lineheight.value}));
 }
 [choice,area,weight,lineheight].forEach(el=>el.addEventListener('change',apply));
 [size,spacing].forEach(el=>el.addEventListener('input',apply));
 button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));});
 panel.querySelector('#spot-font-close').addEventListener('click',()=>{panel.hidden=true;button.setAttribute('aria-expanded','false');});
 panel.querySelector('#spot-font-reset').addEventListener('click',()=>{choice.value='Default';size.value='0';spacing.value='0';weight.value='';lineheight.value='';apply();});
 apply();
})();


END FONT PLAYGROUND */

/* Theme preference stays in this browser; light remains the default. */
(() => {
 const toggle=document.getElementById('spot-theme-toggle');
 if(!toggle)return;
 let dark=false;
 try{dark=localStorage.getItem('spot-theme')==='dark';}catch(e){}
 function setTheme(value){
  document.documentElement.dataset.theme=value?'dark':'light';
  toggle.innerHTML=value?'&#x2600;&#xFE0E;':'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex-shrink:0;margin:auto"><path d="M14.1 3.4C10.1 4.2 6.7 7.9 6.7 12.2c0 5.1 4.1 9.1 9.1 9.1 3.7 0 6.7-2.1 8.2-5.2-1.5.6-3 .8-4.5.6-5.6-.7-8.5-6.5-5.4-13.3Z"/></svg>';
  toggle.setAttribute('aria-pressed',String(value));
  toggle.setAttribute('aria-label',value?'Switch to light mode':'Switch to dark mode');
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute('content',value?'#1c1923':'#35204f');
  try{localStorage.setItem('spot-theme',value?'dark':'light');}catch(e){}
 }
 setTheme(dark);
 toggle.addEventListener('click',()=>{dark=!dark;setTheme(dark);});
})();

/* Temporary local visual styling tool. Remove this block after design approval. */
const overrideLink=document.querySelector('link[href^="design-overrides.css"]');if(overrideLink)overrideLink.href='design-overrides.css?v='+Date.now();

/* Desktop sidebar preference; existing mobile menu remains independent. */
(() => {
 const button=document.getElementById('sidebar-collapse');
 if(!button)return;
 function setCollapsed(value){
  document.body.classList.toggle('sidebar-collapsed',value);
  button.setAttribute('aria-expanded',String(!value));
  button.setAttribute('aria-label',value?'Expand sidebar':'Collapse sidebar');
  button.title=value?'Expand sidebar':'Collapse sidebar';
  try{localStorage.setItem('spot-sidebar-collapsed',String(value));}catch(e){}
 }
 let initial=false;
 try{initial=localStorage.getItem('spot-sidebar-collapsed')==='true';}catch(e){}
 setCollapsed(initial);
 button.addEventListener('click',()=>setCollapsed(!document.body.classList.contains('sidebar-collapsed')));
})();
