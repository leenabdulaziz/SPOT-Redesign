/* A saved plan is a personal shortlist, not university enrolment. */
(() => {
  'use strict';
  const catalogue = window.SPOT_CATALOGUE;
  const key = 'spot-course-plan-v1';
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const examples = [
    {code:'DEMO101',name:'Programming foundations',year:1,credits:20,prerequisites:[]},
    {code:'DEMO201',name:'Algorithms',year:2,credits:20,prerequisites:['DEMO101']},
    {code:'DEMO202',name:'Data modelling',year:2,credits:10,prerequisites:['DEMO101']},
    {code:'DEMO301',name:'Intelligent applications',year:3,credits:10,prerequisites:['DEMO201','DEMO202']}
  ];
  let demo = false, query = '', savedOnly = false, message = '';
  let selected = [];
  try { const value = JSON.parse(localStorage.getItem(key) || '[]'); if(Array.isArray(value)) selected = value.filter(code => catalogue.modules.some(m => m.code === code)); } catch (_) {}
  let demoSelected = [];
  const modules = () => demo ? examples : catalogue.modules;
  const choices = () => demo ? demoSelected : selected;
  function requirements() {
    const required = new Map();
    const visit = (code, origin, path) => {
      if(path.has(code)) return;
      const m = modules().find(m => m.code === code);
      for(const pre of m?.prerequisites || []) {
        if(!required.has(pre)) required.set(pre, new Set());
        required.get(pre).add(origin);
        visit(pre, origin, new Set([...path,code]));
      }
    };
    choices().forEach(code => visit(code,code,new Set()));
    return required;
  }
  function card(m, required) {
    const picked = choices().includes(m.code), needed = required.has(m.code);
    const prereqs = m.prerequisites;
    return '<article class="future-module '+(picked?'is-saved ':'')+(needed?'is-required':'')+'"><div class="future-module-meta"><span>'+esc(m.code)+'</span><span>'+m.credits+' credits</span></div><h4>'+esc(m.name)+'</h4>'+
      (picked?'<span class="future-status">Saved choice</span>':'')+(needed?'<p class="future-required">Required for '+[...required.get(m.code)].map(esc).join(', ')+'</p>':'')+
      '<p class="future-prereqs">'+(prereqs===null?'Prerequisites not yet verified':prereqs.length?'Prerequisites: '+prereqs.map(esc).join(', '):'No prerequisites listed')+'</p>'+
      '<button type="button" class="future-save" data-future-save="'+esc(m.code)+'" aria-pressed="'+picked+'">'+(picked?'Remove choice':needed?'Save separately':'Save module')+'</button></article>';
  }
  function render() {
    const host = document.getElementById('future-planner-content'); if(!host) return;
    const required = requirements(), q = query.toLowerCase();
    const filtered = modules().filter(m => (m.code+' '+m.name).toLowerCase().includes(q) && (!savedOnly || choices().includes(m.code) || required.has(m.code)));
    host.innerHTML = '<div class="future-intro"><p>Choose future modules and see the earlier courses you need to keep your options open.</p><span>'+choices().length+' saved · '+required.size+' prerequisites</span></div>'+
      '<div class="future-toolbar"><input id="future-search" type="search" placeholder="Search all years…" aria-label="Search planner modules" value="'+esc(query)+'"><label><input id="future-saved-only" type="checkbox" '+(savedOnly?'checked':'')+'> Saved plan only</label><button type="button" class="text-link" id="future-demo">'+(demo?'Back to university modules':'Try prerequisite example')+'</button></div>'+
      '<p class="future-note">'+(demo?'Example mode: fictional modules demonstrate automatic prerequisites. Your university shortlist stays separate.':esc(catalogue.label)+'. Prerequisites are not yet verified; unknown does not mean none. <a href="'+esc(catalogue.source)+'" target="_blank" rel="noopener">University catalogue ↗</a>')+'</p>'+
      '<p class="future-message" role="status">'+esc(message)+'</p><div class="future-years">'+[1,2,3].map(year=>'<section class="future-year"><h3>Year '+year+' <small>'+filtered.filter(m=>m.year===year).length+' modules</small></h3>'+filtered.filter(m=>m.year===year).map(m=>card(m,required)).join('')+'</section>').join('')+'</div>'+
      (!filtered.length?'<p class="empty">No modules match. Try a different search or turn off Saved plan only.</p>':'')+'<p class="future-note">'+(demo?'Example choices are temporary.':'Choices are saved in this browser. This is a shortlist, not enrolment or confirmation of eligibility.')+'</p>';
  }
  window.SPOT_COURSE_PLANNER = { shell: () => '<details class="future-planner card" id="future-planner"><summary><span><strong>Course planner</strong><small>Plan ahead across Years 1–3</small></span><span class="future-open-label">Explore modules ↓</span></summary><div id="future-planner-content"></div></details>', mount:render };
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-future-save]');
    if(button) {
      const code=button.dataset.futureSave, values=choices(), next=values.includes(code)?values.filter(c=>c!==code):[...values,code];
      if(demo) {demoSelected=next;message=next.includes(code)?'Example choice saved. Its prerequisites are highlighted across earlier years.':'Example choice removed. Shared prerequisites stay highlighted while needed.';}
      else {try {localStorage.setItem(key,JSON.stringify(next)); selected=next;message=next.includes(code)?'Future choice saved in this browser.':'Future choice removed.';} catch(_){message='Could not save your choice. Browser storage is unavailable.';}}
      render(); document.querySelector('[data-future-save="'+code+'"]')?.focus();
    } else if(event.target.closest('#future-demo')) {demo=!demo;query='';message='';savedOnly=false;render();}
  });
  document.addEventListener('input',event=>{if(event.target.id==='future-search'){query=event.target.value;const pos=event.target.selectionStart;render();const input=document.getElementById('future-search');input.focus();input.setSelectionRange(pos,pos);}});
  document.addEventListener('change',event=>{if(event.target.id==='future-saved-only'){savedOnly=event.target.checked;render();document.getElementById('future-saved-only')?.focus();}});
})();
