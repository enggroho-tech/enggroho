(function(){
'use strict';
var BOOT = JSON.parse(document.getElementById('boot').textContent);
var $ = function(id){ return document.getElementById(id); };

if ('serviceWorker' in navigator) { navigator.serviceWorker.register('/practice-sw.js', { scope: '/practice' }).catch(function(){}); }

// ---------- login ----------
if (!BOOT.student) {
  var f = $('login');
  f.addEventListener('submit', function(e){
    e.preventDefault();
    var btn = f.querySelector('button'); btn.disabled = true; $('loginErr').hidden = true;
    fetch('/api/practice/login', { method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ email: f.email.value, password: f.password.value }) })
      .then(function(r){ return r.json().then(function(j){ return [r.ok, j]; }); })
      .then(function(res){ if (res[0]) location.reload(); else { $('loginErr').textContent = res[1].error || 'Login failed.'; $('loginErr').hidden = false; btn.disabled = false; } })
      .catch(function(){ $('loginErr').textContent = 'No connection. Try again.'; $('loginErr').hidden = false; btn.disabled = false; });
  });
  return;
}

$('logout').addEventListener('click', function(){
  fetch('/api/practice/login', { method:'DELETE' }).finally(function(){ location.reload(); });
});

// ---------- app ----------
var SESS = BOOT.sessions, DRAW = 15, ONLY = BOOT.only, PASS = BOOT.pass;
var byId = {};
function index(){ byId = {}; SESS.forEach(function(b){ byId[b.id] = b; }); }
index();
var banks = {};
var cur = null, items = [], state = {}, attempt = null, gen = 0, pending = [];

function api(path, body){
  return fetch(path, body ? { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) } : {})
    .then(function(r){ if (r.status === 401) { location.reload(); throw new Error('login'); } return r.json(); });
}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function norm(s){return String(s).toLowerCase().replace(/[“”"'’.!?,]/g,'').replace(/\s+/g,' ').trim();}
function draw(bank){
  var groups={}; bank.forEach(function(q){(groups[q.t]=groups[q.t]||[]).push(q);});
  var picked=[];
  Object.keys(groups).forEach(function(t){var n=Math.round(DRAW*groups[t].length/bank.length); picked=picked.concat(shuffle(groups[t]).slice(0,n));});
  var rest=shuffle(bank.filter(function(q){return picked.indexOf(q)<0;}));
  while(picked.length<DRAW&&rest.length) picked.push(rest.pop());
  return shuffle(picked.slice(0,DRAW)).map(function(q){
    if(q.t==='mc'){var idx=shuffle(q.o.map(function(_,i){return i;})); return Object.assign({},q,{o:idx.map(function(i){return q.o[i];}),a:idx.indexOf(q.a)});}
    if(q.t==='build') return Object.assign({},q,{pool:shuffle(q.w)});
    return q;
  });
}
function buildPicker(){
  var cycles=[]; SESS.forEach(function(b){ if(cycles.indexOf(b.cycle)<0) cycles.push(b.cycle); });
  var names={1:'Cycle 1 · Correct',2:'Cycle 2 · Construct',3:'Cycle 3 · Certify'};
  $('picker').innerHTML='';
  cycles.forEach(function(c){
    var row=document.createElement('div'); row.className='row';
    row.innerHTML='<span class="lab">'+(names[c]||'Cycle '+c)+'</span>';
    SESS.filter(function(b){return b.cycle===c;}).forEach(function(b){
      var ch=document.createElement('button'); ch.type='button'; ch.id='chip-'+b.id;
      ch.className='chip'+(b.status!=='open'?' locked':b.best!==null&&b.best>=PASS?' passed':b.best!==null?' tried':'');
      ch.textContent=(b.status!=='open'?'🔒 ':'')+b.num;
      ch.title=b.title+(b.best!==null?' · best '+b.best+'%':'')+(b.status==='locked'?' · locked':b.status==='cycle'?' · not in your plan':'');
      ch.setAttribute('aria-label','Session '+b.num+': '+b.title+(b.status!=='open'?' (locked)':''));
      ch.addEventListener('click',function(){select(b.id); try{history.replaceState(null,'','#'+b.id);}catch(e){}});
      row.appendChild(ch);});
    $('picker').appendChild(row);
  });
}
function select(id){
  cur=byId[id]||SESS[0];
  document.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed',c.id==='chip-'+cur.id?'true':'false');});
  $('sKick').textContent=cur.cycleName+' · Session '+cur.num;
  $('sTitle').textContent=cur.title;
  $('sBest').textContent=cur.best!==null?'Your best: '+cur.best+'%'+(cur.best>=PASS?' · passed ✓':' · '+PASS+'% needed to pass'):'';
  var locked = cur.status==='cycle' || (cur.status==='locked' && !ONLY);
  $('play').hidden = locked; $('lockMsg').hidden = !locked;
  if (locked) {
    try{speechSynthesis.cancel();}catch(e){}
    gen++;
    $('lockMsg').innerHTML = cur.status==='cycle'
      ? '<b>🔒 This cycle is not open for you yet.</b><br>Register for <b>'+cur.cycleName+'</b> with the Enggroho team to unlock its sessions.'
      : '<b>🔒 Locked.</b><br>Finish the previous session with at least '+PASS+'% to open this one.';
    return;
  }
  newSet();
}
function firstOpen(){
  var open = SESS.filter(function(s){ return s.status==='open'; });
  var todo = open.filter(function(s){ return s.best===null || s.best<PASS; });
  return (todo[0] || open[open.length-1] || SESS[0]).id;
}
function showScript(btn,text){
  if(btn.nextSibling&&btn.nextSibling.className==='script') return;
  var d=document.createElement('p'); d.className='script';
  d.innerHTML='<b>Audio is not available here.</b> Ask someone to read the script aloud:<br><i>'+text+'</i>';
  btn.after(d);}
var player=null;
function speak(text,lang,btn,file){
  try{speechSynthesis.cancel();}catch(e){}
  if(file){
    if(player){player.pause();}
    player=new Audio('/practice/audio/'+file);
    player.play().catch(function(){ttsSpeak(text,lang,btn);});
    return;
  }
  ttsSpeak(text,lang,btn);
}
function ttsSpeak(text,lang,btn){
  var synth=window.speechSynthesis;
  if(!synth||typeof SpeechSynthesisUtterance==='undefined'){showScript(btn,text);return;}
  try{
    synth.cancel(); var u=new SpeechSynthesisUtterance(text); u.lang=lang||'en-US'; u.rate=0.92;
    var vs=synth.getVoices(); var v=vs.find(function(x){return x.lang===u.lang;})||vs.find(function(x){return x.lang&&x.lang.indexOf('en')===0;}); if(v) u.voice=v;
    var started=false; u.onstart=function(){started=true;}; u.onerror=function(){showScript(btn,text);};
    synth.speak(u);
    setTimeout(function(){ if(!started&&!synth.speaking) showScript(btn,text); },1500);
  }catch(e){showScript(btn,text);}
}
function newSet(){
  try{speechSynthesis.cancel();}catch(e){}
  if(player){player.pause();}
  var my=++gen; attempt=null; state={}; pending=[]; $('done').hidden=true;
  var go=function(){ if(my!==gen) return; items=draw(banks[cur.id]); render(); };
  if(banks[cur.id]) return go();
  $('list').innerHTML='<p class="lead">Loading…</p>';
  api('/api/practice/bank?id='+encodeURIComponent(cur.id)+(ONLY?'&link=1':'')).then(function(j){ if(!j.bank) throw new Error(j.error||'x'); banks[cur.id]=j.bank; go(); })
    .catch(function(e){ if(e.message!=='login') $('list').innerHTML='<p class="lead">Could not load questions. Check your connection and press New set.</p>'; });
}
function typeName(t){return {mc:'Multiple choice',fill:'Fill in',err:'Find the error',build:'Build a sentence'}[t];}
function record(i, ok, answer){
  var q=items[i], sid=cur.id, total=items.length;
  if(!attempt) attempt=api('/api/practice/attempt',{action:'start',session_id:sid,total:total,link:!!ONLY}).then(function(j){return j.id;});
  pending.push(attempt.then(function(id){ return api('/api/practice/attempt',{action:'answer',attempt_id:id,question_id:q.qid,correct:ok,answer:answer}); }).catch(function(){}));
}
function render(){
  var list=$('list'); list.innerHTML='';
  items.forEach(function(q,i){
    var c=document.createElement('section'); c.className='q'; c.id='q'+(i+1);
    c.innerHTML='<div class="meta"><b>Question '+(i+1)+'</b><span class="type">'+(q.audio?'Listening':typeName(q.t))+'</span></div>'+(q.q?'<p class="stem">'+q.q+'</p>':'');
    if(q.audio){var pb=document.createElement('button'); pb.type='button'; pb.className='btn alt'; pb.style.marginBottom='10px'; pb.textContent='▶ Play audio';
      pb.addEventListener('click',function(){speak(q.audio,q.voice,pb,q.audio_file);}); c.appendChild(pb);}
    if(q.t==='mc'){
      var o=document.createElement('div'); o.className='opts';
      q.o.forEach(function(t,j){var b=document.createElement('button'); b.type='button'; b.className='opt';
        b.innerHTML='<span class="k">'+'ABCDE'[j]+'</span><span>'+t+'</span>'; b.addEventListener('click',function(){ansMC(i,j,c);}); o.appendChild(b);});
      c.appendChild(o);
    } else if(q.t==='err'){
      var p=document.createElement('p'); p.className='errsent'; var k=0;
      q.p.forEach(function(part){ if(Array.isArray(part)){var s=document.createElement('button'); s.type='button'; s.className='seg';
          var kk=k; s.innerHTML=part[0]+'<sub>'+'ABCD'[k]+'</sub>'; s.addEventListener('click',function(){ansErr(i,kk,c);}); p.appendChild(s); k++;}
        else {var sp=document.createElement('span'); sp.innerHTML=part; p.appendChild(sp);} });
      c.appendChild(p);
    } else if(q.t==='fill'){
      var f=document.createElement('form'); f.className='fill';
      f.innerHTML='<input autocomplete="off" autocapitalize="off" aria-label="Your answer for question '+(i+1)+'" placeholder="Type your answer"><button class="btn" type="submit">Check</button>';
      f.addEventListener('submit',function(e){e.preventDefault(); ansFill(i,f,c);}); c.appendChild(f);
    } else if(q.t==='build'){
      var w=document.createElement('div'); w.className='build';
      w.innerHTML='<div class="ans" aria-label="Your sentence"></div><div class="pool"></div><div class="ctl"><button class="btn chk" type="button">Check</button><button class="btn alt clr" type="button">Clear</button></div>';
      c.appendChild(w);
      var ans=w.querySelector('.ans'), pool=w.querySelector('.pool');
      q.pool.forEach(function(t){var b=document.createElement('button'); b.type='button'; b.className='tile'; b.textContent=t;
        b.addEventListener('click',function(){ if(state[i]!==undefined) return; (b.parentNode===pool?ans:pool).appendChild(b);}); pool.appendChild(b);});
      w.querySelector('.clr').addEventListener('click',function(){ if(state[i]!==undefined) return; Array.prototype.slice.call(ans.children).forEach(function(t){pool.appendChild(t);});});
      w.querySelector('.chk').addEventListener('click',function(){ansBuild(i,ans,pool,c);});
    }
    list.appendChild(c);
  });
  update();
}
function fb(c,ok,q,extra){var d=document.createElement('div'); d.className='fb '+(ok?'right':'wrong');
  d.innerHTML='<b class="v">'+(ok?'Correct.':'Not quite.')+'</b> '+(extra||'')+' '+(q.x||'')+(q.id?'<div class="id">'+q.id+'</div>':''); c.appendChild(d);}
function ansMC(i,j,c){ if(state[i]!==undefined) return; var q=items[i], ok=j===q.a; state[i]=ok;
  c.querySelectorAll('.opt').forEach(function(b,k){b.disabled=true; if(k===q.a) b.classList.add('right'); else if(k===j) b.classList.add('wrong');});
  fb(c,ok,q,''); record(i,ok,q.o[j]); update(); }
function ansErr(i,k,c){ if(state[i]!==undefined) return; var q=items[i], ok=k===q.a; state[i]=ok;
  c.querySelectorAll('.seg').forEach(function(b,n){b.disabled=true; if(n===q.a) b.classList.add('right'); else if(n===k) b.classList.add('wrong');});
  fb(c,ok,q,ok?'':'The error is <b>'+'ABCD'[q.a]+'</b>.'); record(i,ok,'ABCD'[k]); update(); }
function ansFill(i,f,c){ if(state[i]!==undefined) return; var q=items[i], inp=f.querySelector('input'), v=norm(inp.value);
  if(!v){inp.placeholder='Type an answer first'; return;}
  var ok=q.acc.some(function(a){return norm(a)===v;}); state[i]=ok; inp.classList.add(ok?'right':'wrong'); inp.disabled=true; f.querySelector('button').disabled=true;
  fb(c,ok,q,ok?'':'Answer: <b>'+q.acc[0]+'</b>.'); record(i,ok,inp.value.slice(0,200)); update(); }
function ansBuild(i,ans,pool,c){ if(state[i]!==undefined) return; var q=items[i];
  if(pool.children.length){ans.style.borderColor='var(--accent)'; return;}
  var s=Array.prototype.map.call(ans.children,function(t){return t.textContent;}).join(' '); var ok=q.acc.some(function(a){return norm(a)===norm(s);}); state[i]=ok;
  c.querySelectorAll('.tile,.ctl button').forEach(function(b){b.disabled=true;}); ans.style.borderStyle='solid'; ans.style.borderColor=ok?'var(--good)':'var(--bad)';
  fb(c,ok,q,ok?'':'Answer: <b>'+q.acc[0]+'</b>'); record(i,ok,s); update(); }
function update(){ var n=Object.keys(state).length, s=Object.keys(state).filter(function(k){return state[k];}).length;
  $('score').firstChild.nodeValue=s+' / '+items.length; $('answered').textContent=n+' answered'; $('meter').style.width=(items.length?n/items.length*100:0)+'%';
  if(items.length&&n===items.length){ var p=Math.round(s/items.length*100);
    $('doneTitle').textContent=s+' of '+items.length+' correct ('+p+'%)';
    $('doneText').textContent=p>=80?'Strong result. Try another set to see new questions.':p>=60?'Good base. Review the explanations, then try a new set.':'Review the session material, then try a new set.';
    if(p>=PASS) $('doneText').textContent+=' Passed ✓';
    $('done').hidden=false; $('next').hidden=true;
    refreshAccess(p);
  } }
// setelah selesai: ambil status akses terbaru (nilai disimpan dulu, lalu cek apakah sesi berikutnya terbuka)
function refreshAccess(p){
  var id=cur.id;
  Promise.all(pending).then(function(){ return api('/api/practice/attempt'); })
    .then(function(j){
      if(!j.sessions) return;
      SESS=j.sessions; index(); cur=byId[id]||cur;
      $('sBest').textContent=cur.best!==null?'Your best: '+cur.best+'%'+(cur.best>=PASS?' · passed ✓':' · '+PASS+'% needed to pass'):'';
      if(ONLY) return;
      buildPicker();
      document.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed',c.id==='chip-'+cur.id?'true':'false');});
      var i=SESS.indexOf(cur), nx=SESS[i+1];
      if(p>=PASS && nx && nx.status==='open'){ $('next').hidden=false; $('next').textContent='Next: Session '+nx.num+' →'; $('next').onclick=function(){ select(nx.id); try{history.replaceState(null,'','#'+nx.id);}catch(e){} window.scrollTo({top:0}); }; }
    }).catch(function(){});
}
$('newset').addEventListener('click',function(){newSet(); window.scrollTo({top:0});});
$('again').addEventListener('click',function(){newSet(); window.scrollTo({top:0});});

if (ONLY) { select(ONLY); }
else {
  buildPicker();
  var h=(location.hash||'').replace('#','');
  select(byId[h]?h:firstOpen());
  window.addEventListener('hashchange',function(){var k=location.hash.replace('#',''); if(byId[k]) select(k);});
}
})();
