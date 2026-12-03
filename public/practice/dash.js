// Dashboard murid: tab (Home, Practice, Materials, Tasks, Feedback) + centang tugas.
(function(){
  var TABS=['home','practice','materials','tasks','feedback'];
  function show(){
    var h=(location.hash||'').replace('#','');
    var tab=TABS.indexOf(h)>=0?h:(h?'practice':'home'); // hash lain = id sesi -> tab Practice
    document.querySelectorAll('[data-panel]').forEach(function(p){p.hidden=p.getAttribute('data-panel')!==tab;});
    document.querySelectorAll('#tabs a').forEach(function(a){a.setAttribute('aria-current',a.getAttribute('data-tab')===tab?'page':'false');});
    if(h&&TABS.indexOf(h)<0||h==='practice') window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',show); show();
  document.querySelectorAll('input[data-task]').forEach(function(cb){
    cb.addEventListener('change',function(){
      var item=cb.closest('.item'); cb.disabled=true;
      fetch('/api/practice/task',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:Number(cb.getAttribute('data-task')),done:cb.checked})})
        .then(function(r){ if(!r.ok) throw 0; item.classList.toggle('done',cb.checked);
          var b=document.querySelector('#tabs .badge'), n=document.querySelectorAll('input[data-task]:not(:checked)').length;
          if(b){ b.textContent=n; b.hidden=n===0; } })
        .catch(function(){ cb.checked=!cb.checked; alert('Could not save. Please try again.'); })
        .finally(function(){ cb.disabled=false; });
    });
  });
})();
