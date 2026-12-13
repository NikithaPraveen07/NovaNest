const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const L=(k,d)=>{try{return JSON.parse(localStorage.getItem('nn_'+k))??d}catch{return d}};
const W=(k,v)=>{try{localStorage.setItem('nn_'+k,JSON.stringify(v))}catch{alert('Browser storage is full. Remove something or use a smaller image.')}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now()+Math.random().toString(36).slice(2,6);
const ymd=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const TD=()=>ymd(new Date());
const D={tasks:L('tasks',[]),folders:L('folders',['General']),notes:L('notes',[]),career:L('career',[]),hobbies:L('hobbies',[]),money:L('money',[]),journal:L('journal',[]),goals:L('goals',[]),quotes:L('quotes',["Small steps every day lead to big dreams. ✨","You are allowed to grow at your own pace. 🌱","Stars can't shine without darkness. 🌌","Do it for the person you'll be next year. 🚀"]),img:L('img',{}),habits:L('habits',['💧 Drink enough water','🏃 Enjoy some movement','🌤️ Get fresh air','☕ Take relaxing breaks','😴 Regular sleep routine','💜 Do something kind for myself'].map(t=>({id:uid(),t,days:{}}))),pin:L('pin',''),theme:L('theme','galaxy')};
let flt='all',selF=null,qi=0,calD=new Date(),selDay=TD(),unlocked=false;
/* themes */
const T={galaxy:['Deep Galaxy','#0a1030','#1b1450','#a78bfa','#f0abfc','#eef0ff'],pink:['Pink','#3b0a2a','#6b1d4d','#f472b6','#fbcfe8','#fff0f7'],lavender:['Lavender','#ede9fe','#ddd6fe','#7c3aed','#c084fc','#2a1a5e'],sage:['Sage','#e8efe4','#cfdcc6','#5f8f68','#a3c9a8','#1f3a2a'],cream:['Cream','#fbf5e6','#f2e6c9','#c08457','#e9b97c','#3d2b1f']};
function theme(k,c){const r=document.documentElement.style;let t=T[k];if(k=='custom'){t=['','#0b0b1e',c+'44',c,c,'#f5f5ff']}
['bg','bg2','ac','ac2','tx'].forEach((n,i)=>r.setProperty('--'+n,t[i+1]));const dark=['galaxy','pink','custom'].includes(k);r.setProperty('--cd',dark?'rgba(255,255,255,.07)':'rgba(255,255,255,.55)');r.setProperty('--bd',dark?'rgba(255,255,255,.14)':'rgba(0,0,0,.12)');D.theme=k;W('theme',k);W('tc',c||'')}
$('#themes').innerHTML=Object.keys(T).map(k=>`<button data-th="${k}">${T[k][0]}</button>`).join('');
$('#cc').oninput=e=>theme('custom',e.target.value);
/* nav */
function show(p){if(p=='well')rWell();$$('.pg').forEach(s=>s.classList.toggle('on',s.id==p));$$('#side a').forEach(a=>a.classList.toggle('on',a.dataset.p==p));$('#side').classList.remove('open');scrollTo(0,0);W('page',p)}
$('#menu').onclick=()=>$('#side').classList.toggle('open');
/* actions */
const A={
th:k=>theme(k),fl:k=>{flt=k;rTasks()},
tg:i=>{const t=D.tasks.find(x=>x.id==i);t.done=!t.done;W('tasks',D.tasks);rTasks()},
td:i=>{D.tasks=D.tasks.filter(x=>x.id!=i);W('tasks',D.tasks);rTasks()},
fd:i=>{if(!confirm('Delete this folder and its notes?'))return;D.folders=D.folders.filter(x=>x!=i);D.notes=D.notes.filter(n=>n.s!=i);selF=null;W('folders',D.folders);W('notes',D.notes);rAcad();st('readonly',o=>o.getAll(),'f').then(a=>Promise.all(a.filter(x=>x.s==i).map(x=>st('readwrite',o=>o.delete(x.id),'f')))).then(rFiles)},
fs:i=>{selF=selF==i?null:i;rAcad()},
ne:i=>{const n=D.notes.find(x=>x.id==i),f=$('[data-f=note]');f.id.value=n.id;f.t.value=n.t;f.s.value=n.s;f.b.value=n.body;f.scrollIntoView()},
nd:i=>{D.notes=D.notes.filter(x=>x.id!=i);W('notes',D.notes);rAcad()},
cd:i=>{D.career=D.career.filter(x=>x.id!=i);W('career',D.career);rCareer()},
hd:i=>{D.hobbies=D.hobbies.filter(x=>x.id!=i);W('hobbies',D.hobbies);rHob()},
md:i=>{D.money=D.money.filter(x=>x.id!=i);W('money',D.money);rMoney()},
jd:i=>{D.journal=D.journal.filter(x=>x.id!=i);W('journal',D.journal);rJ()},
gt:i=>{const g=D.goals.find(x=>x.id==i);g.done=!g.done;W('goals',D.goals);rGoals()},
gd:i=>{D.goals=D.goals.filter(x=>x.id!=i);W('goals',D.goals);rGoals()},
cs:i=>{selDay=i;rCal()},
sp:i=>play(i),sx:i=>delSong(i)};
document.addEventListener('click',e=>{const p=e.target.closest('[data-p]');if(p&&!e.target.closest('label'))return show(p.dataset.p);
for(const k in A){const el=e.target.closest(`[data-${k}]`);if(el){A[k](el.dataset[k]);return}}});
document.addEventListener('change',e=>{const el=e.target;if(el.dataset.tg)A.tg(el.dataset.tg);if(el.dataset.wt)A.wt(el.dataset.wt);if(el.dataset.gt)A.gt(el.dataset.gt);
if(el.dataset.img&&el.files[0])shrink(el.files[0],d=>{D.img[el.dataset.img]=d;W('img',D.img);rImg()})});
function shrink(f,cb,mx=1200){const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const s=Math.min(1,mx/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82))};i.src=r.result};r.readAsDataURL(f)}
function rImg(){[['vbp','vb'],['vbb','vb'],['favp','fav']].forEach(([id,k])=>{const im=$('#'+id);im.src=D.img[k]||'';im.style.display=D.img[k]?'block':'none'})}
/* forms */
const F={
task:(d,f)=>{D.tasks.push({id:uid(),t:d.t.trim(),imp:d.imp,due:d.due||(f.closest('#dash')?TD():''),done:false});W('tasks',D.tasks);rTasks()},
quote:d=>{D.quotes.push(d.t.trim());qi=D.quotes.length-1;W('quotes',D.quotes);rQ()},
folder:d=>{const n=d.n.trim();if(D.folders.includes(n))return alert('That folder already exists.');D.folders.push(n);W('folders',D.folders);rAcad()},
note:d=>{if(d.id){const n=D.notes.find(x=>x.id==d.id);Object.assign(n,{t:d.t,s:d.s,body:d.b})}else D.notes.push({id:uid(),t:d.t.trim(),s:d.s,body:d.b});W('notes',D.notes);rAcad()},
career:d=>{D.career.push({id:uid(),c:d.c,t:d.t.trim()});W('career',D.career);rCareer()},
hobby:d=>{D.hobbies.push({id:uid(),t:d.t.trim(),s:d.s});W('hobbies',D.hobbies);rHob()},
money:d=>{const a=parseFloat(d.a);if(!(a>0))return alert('Enter an amount above 0.');D.money.push({id:uid(),k:d.k,a,d:d.d.trim(),dt:TD()});W('money',D.money);rMoney()},
journal:d=>{D.journal.unshift({id:uid(),t:d.t.trim(),m:d.m,b:d.b,dt:TD()});W('journal',D.journal);rJ()},
goal:d=>{D.goals.push({id:uid(),t:d.t.trim(),done:false});W('goals',D.goals);rGoals()}};
document.addEventListener('submit',e=>{const f=e.target;if(!f.dataset.f)return;e.preventDefault();const d=Object.fromEntries(new FormData(f));if(!Object.values(d).some(v=>String(v).trim()))return;F[f.dataset.f](d,f);f.reset();if(f.dataset.f=='note')f.id.value=''});
/* renderers */
const btn=(a,i,t='✕')=>`<button data-${a}="${i}" aria-label="Delete">${t}</button>`;
const tLi=t=>`<li class="${t.imp}${t.done?' done':''}"><input type="checkbox" data-tg="${t.id}" ${t.done?'checked':''}><span>${esc(t.t)}<small>${t.due||'No date'}</small></span>${btn('td',t.id)}</li>`;
function rTasks(){const t=TD(),s=[...D.tasks].sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
$('#dtasks').innerHTML=s.filter(x=>!x.done&&(!x.due||x.due<=t)).map(tLi).join('')||'<li><span class="muted">Nothing due today 🌙</span></li>';
const fl={all:x=>1,today:x=>x.due==t&&!x.done,up:x=>x.due>t&&!x.done,done:x=>x.done}[flt];
$$('#tf button').forEach(b=>b.classList.toggle('on',b.dataset.fl==flt));
$('#tlist').innerHTML=s.filter(fl).map(tLi).join('')||'<li><span class="muted">No tasks here yet.</span></li>';rCal()}
function rQ(){$('#q').textContent=D.quotes[qi%D.quotes.length]}$('#nq').onclick=()=>{qi++;rQ()};
function rAcad(){$('#aov').innerHTML=`<b>${D.folders.length}</b> subjects · <b>${D.notes.length}</b> notes`;
$('#folders').innerHTML=D.folders.map(f=>`<span class="chip ${f==selF?'on':''}" data-fs="${esc(f)}">📁 ${esc(f)} <b data-fd="${esc(f)}">✕</b></span>`).join('');
$('#nsub').innerHTML=D.folders.map(f=>`<option>${esc(f)}</option>`).join('');
$('#notes').innerHTML=D.notes.filter(n=>!selF||n.s==selF).map(n=>`<li><span data-ne="${n.id}" style="cursor:pointer"><b>${esc(n.t)}</b><small>📁 ${esc(n.s)} · click to read/edit</small></span><button data-nwd="${n.id}">Word</button><button data-npd="${n.id}">PDF</button>${btn('nd',n.id)}</li>`).join('')||'<li><span class="muted">No notes yet.</span></li>';rFiles()}
function rCal(){const y=calD.getFullYear(),m=calD.getMonth(),first=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),dues=new Set(D.tasks.map(t=>t.due));
$('#cm').textContent=calD.toLocaleString('default',{month:'long',year:'numeric'});let h='SMTWTFS'.split('').map(x=>`<b>${x}</b>`).join('')+'<span></span>'.repeat(first);
for(let d=1;d<=n;d++){const k=ymd(new Date(y,m,d));h+=`<i data-cs="${k}" class="${dues.has(k)?'dot ':''}${k==TD()?'td ':''}${k==selDay?'sel':''}">${d}</i>`}
$('#cal').innerHTML=h;$('#cday').innerHTML=D.tasks.filter(t=>t.due==selDay).map(tLi).join('')||`<li><span class="muted">No tasks on ${selDay}</span></li>`}
$('#cp').onclick=()=>{calD.setMonth(calD.getMonth()-1);rCal()};$('#cn').onclick=()=>{calD.setMonth(calD.getMonth()+1);rCal()};
function rCareer(){$('#clist').innerHTML=['Career goal','Skill to develop','Project','Internship plan','Certification','Learning goal'].map(c=>{const x=D.career.filter(i=>i.c==c);return x.length?`<h3>${c}</h3><ul class="list">${x.map(i=>`<li><span>${esc(i.t)}</span>${btn('cd',i.id)}</li>`).join('')}</ul>`:''}).join('')||'<p class="muted">Add your first goal above 🚀</p>'}
function rHob(){$('#hlist').innerHTML=D.hobbies.map(h=>`<li><span>${esc(h.t)}<small>${h.s}</small></span>${btn('hd',h.id)}</li>`).join('')||'<li><span class="muted">Add a hobby 🎨</span></li>'}
function rMoney(){const s=k=>D.money.filter(m=>m.k==k).reduce((a,m)=>a+m.a,0),f=n=>'₹'+n.toLocaleString('en-IN');
$('#mtot').innerHTML=`<div>Saved<b>${f(s('saved'))}</b></div><div>Spent<b>${f(s('spent'))}</b></div><div>Invested<b>${f(s('invested'))}</b></div>`;
$('#mlist').innerHTML=D.money.slice().reverse().map(m=>`<li><span>${esc(m.d)}<small>${m.k} · ${m.dt}</small></span><b>${f(m.a)}</b>${btn('md',m.id)}</li>`).join('')||'<li><span class="muted">No entries yet.</span></li>'}
function rJ(){const lk=$('#lock');$('#jbox').style.display=!D.pin||unlocked?'block':'none';
lk.innerHTML=!D.pin?'<input id="pin" type="password" placeholder="Set a PIN to lock journal"><button id="sp">Set lock 🔒</button>':unlocked?'<button id="lk">Lock now 🔒</button>':'<input id="pin" type="password" placeholder="Enter PIN"><button id="un">Unlock 🔓</button>';
const g=id=>$(id);if(g('#sp'))g('#sp').onclick=()=>{const v=$('#pin').value;if(v.length<4)return alert('Use at least 4 characters.');D.pin=btoa(v);W('pin',D.pin);unlocked=true;rJ()};
if(g('#un'))g('#un').onclick=()=>{if(btoa($('#pin').value)==D.pin){unlocked=true;rJ()}else alert('Wrong PIN.')};if(g('#lk'))g('#lk').onclick=()=>{unlocked=false;rJ()};
$('#jl').innerHTML=D.journal.map(j=>`<li><span><b>${esc(j.t)}</b> ${j.m}<small>${j.dt}</small>${esc(j.b)}</span>${btn('jd',j.id)}</li>`).join('')}
function rGoals(){$('#gl').innerHTML=D.goals.map(g=>`<li class="${g.done?'done':''}"><input type="checkbox" data-gt="${g.id}" ${g.done?'checked':''}><span>${esc(g.t)}</span>${btn('gd',g.id)}</li>`).join('')||'<li><span class="muted">Add a goal ✨</span></li>'}
/* music (IndexedDB) */
const db=new Promise((r,j)=>{const q=indexedDB.open('novanest',3);q.onupgradeneeded=()=>{['s','f','b'].forEach(n=>{if(!q.result.objectStoreNames.contains(n))q.result.createObjectStore(n,{keyPath:'id'})})};q.onsuccess=()=>r(q.result);q.onerror=j});
const st=async(m,f,s='s')=>{const d=await db;return new Promise(r=>{const q=f(d.transaction(s,m).objectStore(s));q.onsuccess=()=>r(q.result)})};
let songs=[],cur=null;const au=$('#au');
async function rSongs(){songs=await st('readonly',o=>o.getAll());$('#songs').innerHTML=songs.map((s,i)=>`<div class="song" style="--h:${(i*47+260)%360}"><b>🎵 ${esc(s.name)}</b><div class="row"><button data-sp="${s.id}">${cur==s.id&&!au.paused?'⏸':'▶'}</button><button data-sx="${s.id}">Remove</button></div></div>`).join('')||'<p class="muted">Add songs to build your library 🎧</p>'}
$('#songin').onchange=async e=>{for(const f of e.target.files)await st('readwrite',o=>o.put({id:uid(),name:f.name.replace(/\.[^.]+$/,''),blob:f}));e.target.value='';rSongs()};
function play(id){const s=songs.find(x=>x.id==id);if(!s)return;if(cur==id){au.paused?au.play():au.pause();return}cur=id;au.src=URL.createObjectURL(s.blob);au.play();$('#now').textContent='🎶 '+s.name}
async function delSong(id){await st('readwrite',o=>o.delete(id));if(cur==id){au.pause();au.removeAttribute('src');cur=null;$('#now').textContent='Pick a song'}rSongs()}
$('#pp').onclick=()=>{if(!cur&&songs[0])play(songs[0].id);else au.paused?au.play():au.pause()};
au.onplay=au.onpause=()=>{$('#pp').textContent=au.paused?'▶':'⏸';rSongs()};au.ontimeupdate=()=>$('#seek').value=au.duration?au.currentTime/au.duration*100:0;
au.onended=()=>{const i=songs.findIndex(s=>s.id==cur);if(songs[i+1])play(songs[i+1].id)};
$('#seek').oninput=e=>{if(au.duration)au.currentTime=e.target.value/100*au.duration};$('#vol').oninput=e=>au.volume=e.target.value;au.volume=.8;

/* spotify */
D.spots=L('spots',[]);
F.spot=d=>{const m=d.u.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/);if(!m)return alert('Paste a Spotify link like https://open.spotify.com/track/…');D.spots.push({id:uid(),k:m[1],i:m[2]});W('spots',D.spots);rSpots()};
A.sdl=i=>{D.spots=D.spots.filter(x=>x.id!=i);W('spots',D.spots);rSpots()};
function rSpots(){$('#spots').innerHTML=D.spots.map(s=>`<div class="sp"><iframe src="https://open.spotify.com/embed/${s.k}/${s.i}" height="152" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe><button data-sdl="${s.id}">Remove</button></div>`).join('')}
rSpots();
/* note export + files */
const nHtml=n=>`<h1>${esc(n.t)}</h1><p><i>${esc(n.s)}</i></p><div style="white-space:pre-wrap;font-family:Georgia,serif;font-size:14pt">${esc(n.body)}</div>`;
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove()}
const toWord=n=>dl(new Blob(['<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"></head><body>'+nHtml(n)+'</body></html>'],{type:'application/msword'}),n.t+'.doc');
function toPdf(n){const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';document.body.appendChild(f);f.contentDocument.write('<title>'+esc(n.t)+'</title>'+nHtml(n));f.contentDocument.close();f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),5e3)}
const formNote=()=>{const f=$('[data-f=note]');return f.t.value.trim()?{t:f.t.value.trim(),s:f.s.value,body:f.b.value}:(alert('Add a title first.'),null)};
$('#nw').onclick=()=>{const n=formNote();n&&toWord(n)};$('#np').onclick=()=>{const n=formNote();n&&toPdf(n)};
A.nwd=i=>toWord(D.notes.find(x=>x.id==i));A.npd=i=>toPdf(D.notes.find(x=>x.id==i));
async function rFiles(){const a=(await st('readonly',o=>o.getAll(),'f')).filter(x=>!selF||x.s==selF);$('#files').innerHTML=a.map(x=>`<li><span>📄 ${esc(x.name)}<small>📁 ${esc(x.s)}</small></span><button data-fo="${x.id}">Open</button>${btn('fx',x.id)}</li>`).join('')||'<li><span class="muted">No files yet.</span></li>'}
$('#fup').onchange=async e=>{const s=$('#nsub').value;if(!s)return alert('Create a subject folder first.');for(const f of e.target.files)await st('readwrite',o=>o.put({id:uid(),name:f.name,s,blob:f}),'f');e.target.value='';rFiles()};
A.fo=async i=>{const x=(await st('readonly',o=>o.getAll(),'f')).find(y=>y.id==i);/pdf$/i.test(x.name)?window.open(URL.createObjectURL(x.blob)):dl(x.blob,x.name)};
A.fx=async i=>{await st('readwrite',o=>o.delete(i),'f');rFiles()};
rFiles();
/* daily refresh */
let day=TD();setInterval(()=>{if(TD()!=day){day=TD();rWell();rTasks()}},6e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden){rWell();rTasks()}});

/* habit tracker */
let wm=new Date();wm.setDate(1);
function rWell(){const y=wm.getFullYear(),m=wm.getMonth(),n=new Date(y,m+1,0).getDate(),t=TD(),pre=y+'-'+String(m+1).padStart(2,'0')+'-';
$('#wm').textContent=wm.toLocaleString('default',{month:'long',year:'numeric'});
$('#habits').innerHTML=D.habits.map(h=>{let c=0,b='';for(let d=1;d<=n;d++){const k=pre+String(d).padStart(2,'0'),on=h.days[k];c+=on?1:0;b+=`<i data-wd="${h.id}|${k}" class="${on?'on ':''}${k>t?'fu ':''}${k==t?'td':''}" title="${k}">${d}</i>`}
return `<div class="card"><div class="row"><input type="checkbox" data-wc="${h.id}" ${h.days[t]?'checked':''} aria-label="Done today"><b style="flex:1">${esc(h.t)}</b><small>${c}/${n} days</small>${btn('wx',h.id)}</div><div class="mgrid">${b}</div></div>`}).join('')||'<div class="card muted">Add your first habit above 🌱</div>';
const dn=D.habits.filter(h=>h.days[t]).length,N=D.habits.length;
$('#wsum').innerHTML=`<h3>✅ Finished today</h3><p><b>${dn}</b> of ${N} done</p><div class="bar"><div style="width:${N?dn/N*100:0}%"></div></div><ul class="list">${D.habits.map(h=>`<li class="${h.days[t]?'done':''}"><span>${h.days[t]?'✔':'○'} ${esc(h.t)}</span></li>`).join('')}</ul>`}
A.wd=v=>{const[i,k]=v.split('|');if(k>TD())return;const h=D.habits.find(x=>x.id==i);h.days[k]?delete h.days[k]:h.days[k]=1;W('habits',D.habits);rWell()};
A.wc=i=>A.wd(i+'|'+TD());
A.wx=i=>{if(!confirm('Delete this habit and its history?'))return;D.habits=D.habits.filter(x=>x.id!=i);W('habits',D.habits);rWell()};
F.habit=d=>{D.habits.push({id:uid(),t:d.t.trim(),days:{}});W('habits',D.habits);rWell()};
$('#wp').onclick=()=>{wm.setMonth(wm.getMonth()-1);rWell()};$('#wn').onclick=()=>{wm.setMonth(wm.getMonth()+1);rWell()};
/* customize pictures */
const B={},C=L('cust',{bgd:.35});
const gr=a=>`linear-gradient(rgba(6,6,24,${a}),rgba(6,6,24,${a}))`;
function applyCust(){document.body.style.background=B.bg?`${gr(C.bgd)},url("${B.bg}") center/cover fixed`:'';
$('#side').style.background=B.side?`${gr(.5)},url("${B.side}") center/cover`:''}
function setImg(k,d){B[k]=d;st('readwrite',o=>o.put({id:k,data:d}),'b');applyCust()}
A.bgr=k=>{delete B[k];st('readwrite',o=>o.delete(k),'b');applyCust()};
document.addEventListener('change',e=>{const el=e.target,k=el.dataset.bgk;if(k&&el.files[0]){shrink(el.files[0],d=>setImg(k,d),1920);el.value=''}});
$('#bgd').value=C.bgd;$('#bgd').oninput=e=>{C.bgd=+e.target.value;W('cust',C);applyCust()};
st('readonly',o=>o.getAll(),'b').then(a=>{a.forEach(x=>{if(x.id=='bg'||x.id=='side')B[x.id]=x.data;else st('readwrite',o=>o.delete(x.id),'b')});applyCust()});
/* init */
const M=["Make today count ✨","One calm step at a time 🌙","Your future self is cheering for you 🚀"];
$('#date').textContent=new Date().toLocaleDateString('default',{weekday:'long',day:'numeric',month:'long',year:'numeric'});$('#motive').textContent=M[new Date().getDate()%M.length];
theme(D.theme,L('tc','#a78bfa')||'#a78bfa');rTasks();rQ();rAcad();rCareer();rHob();rMoney();rWell();rJ();rGoals();rImg();rSongs();rSpots();show(L('page','dash'));