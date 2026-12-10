// Dashboard murid: tab, centang tugas, tanda tangan ketentuan, dan referral.
(function(){
  var TABS=['home','practice','materials','tasks','feedback','refer','agreement'];
  function show(){
    var h=(location.hash||'').replace('#','');
    var tab=TABS.indexOf(h)>=0?h:(h?'practice':'home'); // hash lain = id sesi -> tab Practice
    document.querySelectorAll('[data-panel]').forEach(function(p){p.hidden=p.getAttribute('data-panel')!==tab;});
    document.querySelectorAll('#tabs a').forEach(function(a){a.setAttribute('aria-current',a.getAttribute('data-tab')===tab?'page':'false');});
    if(h&&TABS.indexOf(h)<0||h==='practice') window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',show); show();

  function post(url,body){
    return fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(j){ if(!r.ok) throw new Error(j.error||'Could not save.'); return j; });});
  }

  document.querySelectorAll('input[data-task]').forEach(function(cb){
    cb.addEventListener('change',function(){
      var item=cb.closest('.item'); cb.disabled=true;
      post('/api/practice/task',{id:Number(cb.getAttribute('data-task')),done:cb.checked})
        .then(function(){ item.classList.toggle('done',cb.checked);
          var b=document.querySelector('#tabs .badge'), n=document.querySelectorAll('input[data-task]:not(:checked)').length;
          if(b){ b.textContent=n; b.hidden=n===0; } })
        .catch(function(){ cb.checked=!cb.checked; alert('Could not save. Please try again.'); })
        .finally(function(){ cb.disabled=false; });
    });
  });

  // Tanda tangan ketentuan
  var lang='id';
  document.querySelectorAll('[data-lang]').forEach(function(b){
    b.addEventListener('click',function(){
      lang=b.getAttribute('data-lang');
      document.querySelectorAll('[data-lang]').forEach(function(x){x.className='btn sm'+(x===b?'':' alt');});
      document.querySelectorAll('[data-terms]').forEach(function(t){t.hidden=t.getAttribute('data-terms')!==lang;});
    });
  });
  var sf=document.getElementById('signForm');
  if(sf) sf.addEventListener('submit',function(e){
    e.preventDefault();
    var err=document.getElementById('signErr'); err.hidden=true;
    var btn=sf.querySelector('button[type=submit]'); btn.disabled=true;
    post('/api/practice/agree',{accept:sf.accept.checked,name:sf.elements.name.value,lang:lang,
      promo:{testimoni:sf.testimoni.checked,identitas:sf.identitas.checked,pencapaian:sf.pencapaian.checked}})
      .then(function(){ location.hash='#home'; location.reload(); })
      .catch(function(x){ err.textContent=x.message; err.hidden=false; btn.disabled=false; });
  });

  // Referral
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click',function(){
      var t=b.getAttribute('data-copy'), old=b.textContent;
      (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ b.textContent='Copied ✓'; setTimeout(function(){b.textContent=old;},1500); })
        .catch(function(){ prompt('Copy this:',t); });
    });
  });
  var rf=document.getElementById('rewardForm');
  if(rf) rf.addEventListener('change',function(e){
    var m=document.getElementById('rewardMsg'); m.textContent='Saving…';
    post('/api/practice/referral',{reward_pref:e.target.value}).then(function(){ m.textContent='Saved ✓'; }).catch(function(x){ m.textContent=x.message; });
  });
})();
