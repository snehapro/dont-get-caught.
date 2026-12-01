(() => {
  const data = window.EXPERIMENTS || [];
  const nav = document.getElementById('experimentNav');
  const content = document.getElementById('content');
  const search = document.getElementById('search');
  const sidebar = document.getElementById('sidebar');
  const menuToggle = document.getElementById('menuToggle');
  document.getElementById('programCount').textContent = data.reduce((n,e)=>n+e.programs.length,0);

  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function renderNav(filter='') {
    nav.innerHTML='';
    const q=filter.toLowerCase();
    const matches=data.filter(e=>(`experiment ${e.number} ${e.title} ${e.programs.map(p=>p.label).join(' ')}`).toLowerCase().includes(q));
    if(!matches.length){nav.innerHTML='<div class="empty">NO MATCHING EXPERIMENTS</div>';return;}
    matches.forEach(e=>{
      const b=document.createElement('button');b.className='nav-item';b.dataset.num=e.number;
      b.innerHTML=`<span class="nav-num">${String(e.number).padStart(2,'0')}</span><span class="nav-title">${esc(e.title)}</span>`;
      b.addEventListener('click',()=>showExperiment(e.number));nav.appendChild(b);
    });
  }
  function showExperiment(number){
    const e=data.find(x=>x.number===Number(number));if(!e)return;
    document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',Number(b.dataset.num)===e.number));
    const cards=e.programs.map((p,i)=>`<article class="program-card"><div class="program-top"><div class="program-name">${String(i+1).padStart(2,'0')} / ${esc(p.label)}</div><div class="program-meta"><span class="lang">${esc(p.language)}</span><button class="copy-btn" data-copy="${i}">▣ COPY CODE</button></div></div><div class="code-wrap"><pre><code>${esc(p.code)}</code></pre></div></article>`).join('');
    content.innerHTML=`<div class="experiment-head" data-number="${String(e.number).padStart(2,'0')}"><div class="eyebrow">EXPERIMENT ${String(e.number).padStart(2,'0')} / ${e.programs.length} PROGRAM${e.programs.length===1?'':'S'}</div><h2>${esc(e.title)}</h2><p>Original material from ${esc(e.filename)} · program text shown below with individual copy controls.</p><div class="head-actions"><button class="tool-btn" id="copyAll">▣ COPY ALL PROGRAMS</button><button class="tool-btn" id="showSource">▤ VIEW FULL DOCUMENT TEXT</button></div></div><div class="section-label">SOURCE PROGRAMS</div><div class="program-grid">${cards||'<div class="empty">No program block detected in this document.</div>'}</div><details class="source-panel" id="sourcePanel"><summary>OPEN COMPLETE EXPERIMENT TEXT / ORIGINAL CONTENT</summary><pre>${esc(e.source)}</pre></details>`;
    content.querySelectorAll('[data-copy]').forEach(btn=>btn.addEventListener('click',()=>copy(e.programs[Number(btn.dataset.copy)].code,btn)));
    document.getElementById('copyAll').addEventListener('click',ev=>copy(e.programs.map((p,i)=>`/* ${p.label} */\n${p.code}`).join('\n\n/* ------------------------------ */\n\n'),ev.currentTarget));
    document.getElementById('showSource').addEventListener('click',()=>{const d=document.getElementById('sourcePanel');d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'});});
    sidebar.classList.remove('open');
    if(location.hash!==`#experiment-${e.number}`) history.replaceState(null,'',`#experiment-${e.number}`);
    window.scrollTo({top:0,behavior:'smooth'});
  }
  async function copy(text,btn){
    const old=btn.textContent;
    try{await navigator.clipboard.writeText(text);btn.textContent='✓ COPIED';}
    catch(err){const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');btn.textContent='✓ COPIED';}catch(e){btn.textContent='COPY FAILED';}ta.remove();}
    setTimeout(()=>btn.textContent=old,1500);
  }
  search.addEventListener('input',()=>renderNav(search.value));
  menuToggle.addEventListener('click',()=>sidebar.classList.toggle('open'));
  renderNav();
  const initial=location.hash.match(/experiment-(\d+)/);if(initial)showExperiment(Number(initial[1]));
})();
