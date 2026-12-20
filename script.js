var USER=null,ROLE="student",S={},cur="home",unlocked=false,T=null,secs=null,mode="focus";
function save(){if(!USER)return;try{localStorage.setItem(dkey(USER),JSON.stringify(S))}catch(e){}}
function g(k,d){if(S[k]===undefined)S[k]=d;return S[k]}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function $(i){return document.getElementById(i)}
function setTheme(t){document.documentElement.setAttribute("data-theme",t==="light"?"":t);if(t==="light")document.documentElement.removeAttribute("data-theme");S.theme=t;try{localStorage.setItem("nn_theme",t)}catch(e){}save()}
function today(){return new Date().toISOString().slice(0,10)}
function go(p){cur=p;render()}
function nav(){$("nav").innerHTML=pages().map(function(p){return '<button class="'+(p[0]===cur?"on":"")+'" onclick="go(\''+p[0]+'\')">'+p[1]+'</button>'}).join("")}
function head(t,s){return '<h1>'+t+'</h1><p class="sub">'+s+'</p>'}

/* generic to-do style list */
function list(key,title,ph,dated,seed){
 var a=g(key,seed||[]);
 var h='<div class="card"><h3>'+title+'</h3><div class="row"><input id="in-'+key+'" placeholder="'+ph+'" onkeydown="if(event.key===\'Enter\')add(\''+key+'\','+!!dated+')">'+(dated?'<input type="date" id="dt-'+key+'">':'')+'<button class="b" onclick="add(\''+key+'\','+!!dated+')">Add</button></div><ul>';
 a.forEach(function(x,i){h+='<li class="'+(x.x?"x":"")+'"><input type="checkbox" '+(x.x?"checked":"")+' onchange="tog(\''+key+'\','+i+')"><span>'+esc(x.t)+(x.d?' <small>· '+x.d+'</small>':'')+'</span><button class="d" onclick="del(\''+key+'\','+i+')">✕</button></li>'});
 var done=a.filter(function(x){return x.x}).length;
 return h+'</ul><div class="bar"><i style="width:'+(a.length?done/a.length*100:0)+'%"></i></div><small class="sub">'+done+' / '+a.length+' done</small></div>'}
function add(k,d){var v=$("in-"+k).value.trim();if(!v)return;var o={t:v,x:0};if(d&&$("dt-"+k).value)o.d=$("dt-"+k).value;S[k].push(o);if(d)S[k].sort(function(a,b){return (a.d||"9").localeCompare(b.d||"9")});save();render()}
function tog(k,i){S[k][i].x=S[k][i].x?0:1;save();render()}
function del(k,i){S[k].splice(i,1);save();render()}

/* HOME */
var QUOTES=["Small steps every day beat big plans someday.","You don't have to be perfect, just consistent.","Discipline is self-love in action.","Study hard now, travel the world later.","She believed she could, so she did.","Rest is part of the plan, not a break from it."];
function home(){
 var d=new Date(),hr=d.getHours(),gr=hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";
 var gd=g("gate",""),left=gd?Math.ceil((new Date(gd)-new Date(today()))/864e5):null;
 var goals=g("goals",defGoals()),avg=Math.round(goals.reduce(function(s,x){return s+x.p},0)/(goals.length||1));
 var allT=["todo","stu","car"].reduce(function(n,k){return n.concat(g(k,[]))},[]),dn=allT.filter(function(x){return x.x}).length;
 var hb=g("hab",{}),m=today().slice(0,7),hc=0;Object.keys(hb).forEach(function(n){Object.keys(hb[n]).forEach(function(k){if(k.indexOf(m)===0)hc++})});
 return head(gr+", "+esc(NAME())+" ✨",d.toDateString())+
 '<div class="grid"><div class="card hero"><h3>⏱ Focus timer</h3><div id="tmode" style="font-weight:600">'+(mode==="focus"?"📖 Focus time":"☕ Break time")+'</div><div class="big" id="tm">'+fmt(secs)+'</div>'+
 '<div class="row"><button class="b" style="background:#fff3" onclick="tstart()">Start / Pause</button><button class="b" style="background:#fff3" onclick="treset()">Reset</button></div>'+
 '<div class="row" style="align-items:center">Focus <input type="number" id="fm" min="1" max="180" value="'+g("fm",RC().fm)+'" onchange="setT()"> min · Break <input type="number" id="bm" min="1" max="60" value="'+g("bm",RC().bm)+'" onchange="setT()"> min</div>'+
 '<div class="row"><button class="b" style="background:#fff3" onclick="preset(25,5)">25/5</button><button class="b" style="background:#fff3" onclick="preset(50,10)">50/10</button><button class="b" style="background:#fff3" onclick="preset(90,15)">90/15</button></div><small>Type your own focus and break minutes, or tap a preset.</small></div>'+
 '<div class="card"><h3>🎓 '+RC().ct+'</h3><div class="row"><input type="date" value="'+gd+'" onchange="S.gate=this.value;save();render()"><input id="gl" placeholder="Label" value="'+esc(g("gl",RC().cl))+'" onchange="S.gl=this.value;save()"></div><div class="big">'+(left===null?"—":left>=0?left+" days":"done!")+'</div><small class="sub">until '+esc(g("gl",RC().cl))+'</small></div>'+
 '<div class="card"><h3>📊 Your progress</h3><div class="grid" style="grid-template-columns:repeat(3,1fr)"><div class="stat"><b>'+avg+'%</b>goals</div><div class="stat"><b>'+dn+'/'+allT.length+'</b>tasks</div><div class="stat"><b>'+hc+'</b>habit ticks</div></div></div></div>'+
 '<div class="grid" style="margin-top:14px">'+list("todo","✅ Today's to-do","What must happen today?")+'<div class="card"><h3>💬 Quote of the day</h3><p class="big" style="font-size:20px">“'+QUOTES[d.getDate()%QUOTES.length]+'”</p></div></div>'}
function fmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function dur(){return Math.max(1,g(mode==="focus"?"fm":"bm",mode==="focus"?RC().fm:RC().bm))*60}
function tick(){var e=$("tm");if(e)e.textContent=fmt(secs)}
function tlabel(){var e=$("tmode");if(e)e.textContent=mode==="focus"?"📖 Focus time":"☕ Break time"}
function tstart(){if(T){clearInterval(T);T=null;return}T=setInterval(function(){secs--;tick();if(secs<=0){clearInterval(T);T=null;mode=mode==="focus"?"break":"focus";secs=dur();tick();tlabel();try{navigator.vibrate&&navigator.vibrate(400)}catch(e){}}},1000)}
function treset(){clearInterval(T);T=null;mode="focus";secs=dur();tick();tlabel()}
function setT(){var f=parseInt($("fm").value),b=parseInt($("bm").value);S.fm=f>0?Math.min(f,180):25;S.bm=b>0?Math.min(b,60):5;save();treset()}
function preset(f,b){S.fm=f;S.bm=b;save();treset();render()}

/* STUDY */
function ttd(){
 var t=g("tt2",null);
 if(!t){var r=RC();t=S.tt2={slots:r.slots.slice(),days:r.days.map(function(n){return{n:n,c:[]}})}}
 t.days.forEach(function(d){while(d.c.length<t.slots.length)d.c.push("")});
 return t}
function nfo(){return g("notes",{"Finance":"","Learning":"","Ideas":""})}
function study(){
 var t=ttd(),h='<div class="card" style="margin-bottom:14px"><h3>🗓 Weekly timetable</h3><p class="sub">Edit any time slot or day name. Add or remove columns and rows to fit your college schedule.</p>'+
 '<div class="row"><input id="ns" placeholder="New time slot e.g. 5:30-6:30"><button class="b" onclick="addSlot()">+ Time slot</button><input id="nd" placeholder="New day e.g. Sun"><button class="b" onclick="addDay()">+ Day</button></div>'+
 '<div class="scroll"><table><tr><th></th>';
 t.slots.forEach(function(s,i){h+='<th><input class="ti" value="'+esc(s)+'" onchange="S.tt2.slots['+i+']=this.value;save()"><br><button class="d" style="background:none;border:0;cursor:pointer;color:var(--mut)" onclick="delSlot('+i+')">✕</button></th>'});
 h+='</tr>';
 t.days.forEach(function(d,r){h+='<tr><th><input class="ti" value="'+esc(d.n)+'" onchange="S.tt2.days['+r+'].n=this.value;save()"><br><button class="d" style="background:none;border:0;cursor:pointer;color:var(--mut)" onclick="delDay('+r+')">✕</button></th>'+d.c.map(function(c,i){return '<td><input value="'+esc(c)+'" onchange="S.tt2.days['+r+'].c['+i+']=this.value;save()"></td>'}).join("")+'</tr>'});
 h+='</table></div></div>';
 var nf=nfo(),keys=Object.keys(nf);
 var fl=keys.map(function(k,i){return '<div class="card"><div class="row" style="justify-content:space-between"><h3>📁 '+esc(k)+'</h3><button class="d" style="background:none;border:0;cursor:pointer;color:var(--mut)" onclick="delF('+i+')">✕ folder</button></div>'+
  '<textarea onchange="setNote('+i+',this.value)" placeholder="Notes, formulas, mind-map points, Cornell cues...">'+esc(nf[k])+'</textarea>'+
  '<div class="row" style="margin-top:8px;align-items:center"><label class="b" style="cursor:pointer;display:inline-block;border-radius:10px;padding:8px 10px;background:linear-gradient(90deg,var(--ac),var(--ac2));color:#fff">📎 Add PDF / PPT / files<input type="file" multiple accept=".pdf,.ppt,.pptx,.doc,.docx,.png,.jpg,.jpeg,.txt" style="display:none" onchange="fUp('+i+',this)"></label></div>'+
  '<ul id="fl'+i+'"></ul></div>'}).join("");
 return head(RC().st,RC().ss)+h+'<div class="grid">'+list("stu",RC().l1,RC().p1,true)+list("dl",RC().l2,RC().p2,true)+'</div>'+
 '<h3 style="margin:18px 0 8px">🗒 Note folders</h3><div class="card" style="margin-bottom:14px"><div class="row"><input id="nfn" placeholder="Create a folder e.g. Operating Systems"><button class="b" onclick="addF()">Add folder</button></div></div><div class="grid">'+(fl||'<p class="sub">No folders yet. Name your first folder above and tap Add folder, then upload your PDFs, PPTs and notes into it.</p>')+'</div>'}

/* timetable actions */
function addSlot(){var v=$("ns").value.trim()||"New";S.tt2.slots.push(v);S.tt2.days.forEach(function(d){d.c.push("")});save();render()}
function delSlot(i){S.tt2.slots.splice(i,1);S.tt2.days.forEach(function(d){d.c.splice(i,1)});save();render()}
function addDay(){var v=$("nd").value.trim()||"New day";S.tt2.days.push({n:v,c:[]});save();render()}
function delDay(r){S.tt2.days.splice(r,1);save();render()}

/* notes folders */
function addF(){var v=$("nfn").value.trim();if(v&&S.notes[v]===undefined){S.notes[v]="";save();render()}}
function setNote(i,v){S.notes[Object.keys(S.notes)[i]]=v;save()}
function delF(i){var k=Object.keys(S.notes)[i];if(!confirm("Delete folder '"+k+"' and its files?"))return;
 dbOpen(function(db){if(db){var st=db.transaction("f","readwrite").objectStore("f");st.getAll().onsuccess=function(e){e.target.result.forEach(function(f){if(f.folder===k)st.delete(f.id)})}}});
 delete S.notes[k];save();render()}

/* file storage (IndexedDB) */
var DB=null;
function dbOpen(cb){
 if(DB)return cb(DB);
 try{var r=indexedDB.open("nn_files_"+USER,1);r.onupgradeneeded=function(){r.result.createObjectStore("f",{keyPath:"id"})};r.onsuccess=function(){DB=r.result;cb(DB)};r.onerror=function(){cb(null)}}catch(e){cb(null)}}
function fUp(i,inp){
 var k=Object.keys(S.notes)[i],fs=Array.prototype.slice.call(inp.files);if(!fs.length)return;
 dbOpen(function(db){if(!db){alert("File storage isn't available in this browser.");return}
  var tx=db.transaction("f","readwrite"),st=tx.objectStore("f");
  fs.forEach(function(f){st.put({id:Date.now()+Math.random().toString(36).slice(2,7),folder:k,name:f.name,blob:f})});
  tx.oncomplete=function(){inp.value="";loadFiles()}})}
function loadFiles(){
 dbOpen(function(db){if(!db)return;
  db.transaction("f").objectStore("f").getAll().onsuccess=function(e){
   var all=e.target.result;
   Object.keys(S.notes).forEach(function(k,i){var el=$("fl"+i);if(!el)return;
    var fs=all.filter(function(f){return f.folder===k});
    el.innerHTML=fs.length?fs.map(function(f){var ex=f.name.split(".").pop().toLowerCase(),ic=ex==="pdf"?"📕":(ex==="ppt"||ex==="pptx")?"📙":(ex==="doc"||ex==="docx")?"📘":"📄";
     return '<li><span>'+ic+' '+esc(f.name)+' <small>'+Math.round(f.blob.size/1024)+' KB</small></span><button class="d" onclick="fOpen(\''+f.id+'\')">Open</button><button class="d" onclick="fDl(\''+f.id+'\')">⬇</button><button class="d" onclick="fDel(\''+f.id+'\')">✕</button></li>'}).join(""):'<li><small>No files yet</small></li>'})}})}
function fGet(id,cb){dbOpen(function(db){if(db)db.transaction("f").objectStore("f").get(id).onsuccess=function(e){if(e.target.result)cb(e.target.result)}})}
function fOpen(id){fGet(id,function(f){var ex=f.name.split(".").pop().toLowerCase();if(ex==="pdf"||ex==="png"||ex==="jpg"||ex==="jpeg"||ex==="txt"){window.open(URL.createObjectURL(f.blob),"_blank")}else{fDl(id)}})}
function fDl(id){fGet(id,function(f){var a=document.createElement("a");a.href=URL.createObjectURL(f.blob);a.download=f.name;document.body.appendChild(a);a.click();a.remove()})}
function fDel(id){dbOpen(function(db){if(db){var tx=db.transaction("f","readwrite");tx.objectStore("f").delete(id);tx.oncomplete=loadFiles}})}

/* GOALS */
function goals(){
 var a=g("goals",defGoals());
 var h=head("Goals","Drag each slider as you move forward. Add as many goals as you like.")+'<div class="card" style="margin-bottom:14px"><div class="row"><input id="gn" placeholder="New goal e.g. Learn Python"><button class="b" onclick="addG()">Add goal</button></div></div><div class="grid">';
 a.forEach(function(x,i){h+='<div class="card"><div class="row" style="justify-content:space-between"><b>'+esc(x.n)+'</b><button class="d" style="background:none;border:0;cursor:pointer;color:var(--mut)" onclick="S.goals.splice('+i+',1);save();render()">✕</button></div><div class="bar"><i id="gb'+i+'" style="width:'+x.p+'%"></i></div><input type="range" min="0" max="100" value="'+x.p+'" style="width:100%" oninput="S.goals['+i+'].p=+this.value;$(\'gb'+i+'\').style.width=this.value+\'%\';$(\'gv'+i+'\').textContent=this.value+\'%\'" onchange="save()"><small id="gv'+i+'">'+x.p+'%</small></div>'});
 return h+'</div><div class="grid" style="margin-top:14px">'+list("wk","🗓 This week\'s big 3","What are your 3 priorities?")+list("cert","🏅 Courses & certificates","e.g. NPTEL Week 4 assignment",true)+'</div>'}
function addG(){var v=$("gn").value.trim();if(v){S.goals.push({n:v,p:0});save();render()}}

/* CAREER */
function career(){
 var pro=ROLE==="pro",a=g("intern",[]),st=pro?["Planned","In progress","Achieved"]:["Wishlist","Applied","Interview","Offer"];
 var h=head(pro?"Career growth":"Career & projects",pro?"Promotions, new skills, projects and your side hustle.":"Internships, projects and your side hustle.")+
 '<div class="grid"><div class="card"><h3>'+(pro?"📈 Growth tracker":"🏢 Internship tracker")+'</h3><div class="row"><input id="ic" placeholder="'+(pro?"e.g. Get certified / apply for senior role":"Company / role")+'"><select id="is">'+st.map(function(x){return '<option>'+x+'</option>'}).join("")+'</select><button class="b" onclick="addI()">Add</button></div><ul>';
 a.forEach(function(x,i){h+='<li><span>'+esc(x.c)+'</span><small>'+esc(x.s)+'</small><button class="d" onclick="S.intern.splice('+i+',1);save();render()">✕</button></li>'});
 return h+'</ul></div>'+list("proj","🛠 Projects","e.g. Portfolio website, security lab")+(pro?list("skill","🎓 Skills to learn","e.g. Cloud, public speaking"):"")+list("hust","🚀 Side hustle / business","Idea or next step")+list("res","🔗 Saved links & resources","Paste a link or note")+'</div>'}
function addI(){var v=$("ic").value.trim();if(v){S.intern.push({c:v,s:$("is").value});save();render()}}

/* MONEY */
function money(){
 var a=g("mon",[]),inc=0,out=0;a.forEach(function(x){x.k==="in"?inc+=x.a:out+=x.a});
 var h=head("Money","Track what you earn and spend (₹).")+'<div class="grid"><div class="card"><h3>💸 Add entry</h3><div class="row"><input id="mt" placeholder="What for?"><input id="ma" type="number" placeholder="₹" style="max-width:90px"><select id="mk"><option value="in">Earned</option><option value="out">Spent</option></select><button class="b" onclick="addM()">Add</button></div><div class="grid" style="grid-template-columns:repeat(3,1fr)"><div class="stat"><b>₹'+inc+'</b>earned</div><div class="stat"><b>₹'+out+'</b>spent</div><div class="stat"><b>₹'+(inc-out)+'</b>saved</div></div></div><div class="card"><h3>📜 History</h3><ul>';
 a.slice().reverse().forEach(function(x,j){var i=a.length-1-j;h+='<li><span>'+esc(x.t)+'</span><small style="color:'+(x.k==="in"?"#2fa36b":"#e0556b")+'">'+(x.k==="in"?"+":"-")+'₹'+x.a+'</small><button class="d" onclick="S.mon.splice('+i+',1);save();render()">✕</button></li>'});
 return h+'</ul></div>'+list("idea","💡 Earning ideas","Freelancing, tutoring, design...")+(ROLE==="pro"?list("inv","📈 Savings & investment goals","e.g. Emergency fund of 6 months"):"")+'</div>'}
function addM(){var t=$("mt").value.trim(),n=parseFloat($("ma").value);if(t&&n>0){S.mon.push({t:t,a:n,k:$("mk").value});save();render()}}

/* WELLNESS */
var EM=["","😄","🙂","😐","😔","😡"];
function well(){
 var d=new Date(),y=d.getFullYear(),mo=d.getMonth(),n=new Date(y,mo+1,0).getDate(),pre=today().slice(0,8);
 var hl=g("hl",RC().hab.slice()),hb=g("hab",{}),md=g("mood",{});
 var h=head("Wellness","Monthly habit tracker and mood calendar for "+d.toLocaleString("default",{month:"long"})+".")+'<div class="card" style="margin-bottom:14px"><h3>✅ Habit tracker</h3><div class="row"><input id="hn" placeholder="New habit"><button class="b" onclick="addH()">Add habit</button></div><div class="scroll"><table><tr><th></th>';
 for(var i=1;i<=n;i++)h+='<th>'+i+'</th>';
 h+='<th>%</th></tr>';
 hl.forEach(function(x,r){hb[x]=hb[x]||{};var c=0;h+='<tr><th style="text-align:left;white-space:nowrap">'+esc(x)+' <button class="d" style="background:none;border:0;cursor:pointer" onclick="S.hl.splice('+r+',1);save();render()">✕</button></th>';
  for(var i=1;i<=n;i++){var k=pre+String(i).padStart(2,"0"),on=hb[x][k];if(on)c++;h+='<td><button class="hb '+(on?"on":"")+'" onclick="hab(\''+esc(x).replace(/'/g,"")+'\',\''+k+'\')"></button></td>'}
  h+='<td>'+Math.round(c/n*100)+'%</td></tr>'});
 h+='</table></div></div><div class="card"><h3>😊 Mood calendar <small class="sub">(tap a box to change, hover to see the day)</small></h3><div class="moods">';
 for(var i=1;i<=n;i++){var k=pre+String(i).padStart(2,"0");h+='<button class="m" title="'+k+' '+(md[k]||"no mood")+'" onclick="mood(\''+k+'\')">'+(md[k]||'<small>'+i+'</small>')+'</button>'}
 return h+'</div></div><div class="grid" style="margin-top:14px">'+list("wo","💪 Workout plan","e.g. Yoga 20 min, cycling 30 min")+list("joy","🌸 Things that make me happy","Add a joy to try")+'</div>'}
function addH(){var v=$("hn").value.trim();if(v){S.hl.push(v);save();render()}}
function hab(n,k){S.hab[n]=S.hab[n]||{};if(S.hab[n][k])delete S.hab[n][k];else S.hab[n][k]=1;save();render()}
function mood(k){var c=EM.indexOf(S.mood[k]||"");c=(c+1)%EM.length;if(c)S.mood[k]=EM[c];else delete S.mood[k];save();render()}

/* TRAVEL */
function travel(){
 return head("Solo travel","Plan your adventures, budget and safety. Fund them with your side hustle!")+'<div class="grid">'+list("trip","🌍 Trip wishlist","Place you want to visit",true)+list("tb","💰 Travel fund goals","e.g. Save ₹15,000 for Goa trip")+list("pack","🎒 Packing checklist","Item",false,[{t:"ID & tickets",x:0},{t:"Power bank",x:0},{t:"First-aid kit",x:0},{t:"Offline maps",x:0}])+list("safe","🛡 Solo safety checklist","Item",false,[{t:"Share live location with family",x:0},{t:"Book verified stays with good reviews",x:0},{t:"Keep emergency numbers saved",x:0},{t:"Arrive before dark",x:0}])+'</div>'}

/* JOURNAL */
function journal(){
 if(!S.pin)return head("Journal","Set a PIN to lock your private journal.")+'<div class="card"><div class="row"><input id="pn" type="password" placeholder="Choose a PIN"><button class="b" onclick="setPin()">Set PIN</button></div></div>';
 if(!unlocked)return head("Journal locked 🔒","Enter your PIN.")+'<div class="card"><div class="row"><input id="pn" type="password" placeholder="PIN"><button class="b" onclick="unlock()">Unlock</button></div></div>';
 var j=g("j",{}),t=today();
 var h=head("Journal 📔","Write freely. Only you can open this.")+'<div class="card"><h3>'+t+'</h3><textarea style="min-height:160px" onchange="S.j[\''+t+'\']=this.value;save()" placeholder="How was your day? What are you proud of? What will you do better?">'+esc(j[t]||"")+'</textarea><div class="row" style="margin-top:8px"><button class="b" onclick="unlocked=false;render()">Lock</button></div></div><h3 style="margin-top:14px">Past entries</h3><div class="grid">';
 Object.keys(j).sort().reverse().filter(function(k){return k!==t&&j[k]}).forEach(function(k){h+='<div class="card"><b>'+k+'</b><p>'+esc(j[k])+'</p></div>'});
 return h+'</div>'}
function setPin(){var v=$("pn").value;if(v){S.pin=v;unlocked=true;save();render()}}
function unlock(){if($("pn").value===S.pin){unlocked=true;render()}else $("pn").value=""}

/* MUSIC */
var mi=0,KN={spotify:"Spotify",youtube:"YouTube","youtube-music":"YouTube Music"};
function parseMusic(u){
 try{
  var x=new URL(u),h=x.hostname.replace(/^www\./,"").replace(/^m\./,"");
  if(h==="open.spotify.com"){
   var p=x.pathname.replace(/^\/intl-[a-z-]+/,"").split("/").filter(Boolean);
   if(p.length>=2&&/^(track|playlist|album|episode|show|artist)$/.test(p[0]))return{k:"spotify",src:"https://open.spotify.com/embed/"+p[0]+"/"+p[1],h:/^(track|episode)$/.test(p[0])?152:352}}
  if(h==="youtube.com"||h==="music.youtube.com"||h==="youtu.be"){
   var v=null,l=x.searchParams.get("list"),k=h==="music.youtube.com"?"youtube-music":"youtube";
   if(h==="youtu.be")v=x.pathname.slice(1);
   else if(x.pathname==="/watch")v=x.searchParams.get("v");
   else if(/^\/(shorts|embed|live)\//.test(x.pathname))v=x.pathname.split("/")[2];
   if(v&&/^[\w-]{6,15}$/.test(v))return{k:k,src:"https://www.youtube.com/embed/"+v+(l?"?list="+encodeURIComponent(l):""),h:230};
   if(l)return{k:k,src:"https://www.youtube.com/embed/videoseries?list="+encodeURIComponent(l),h:315}}
 }catch(e){}
 return null}
function musicLib(){
 var a=g("music",[]);
 if(S.sp&&!S.musicMig){var p=parseMusic(S.sp);if(p)a.push({t:"My saved Spotify link",u:S.sp,k:p.k});S.musicMig=1;save()}
 return a}
function music(){
 var a=musicLib(),c=a[mi]||a[0],pl='<p class="sub">Add your first song or playlist above, then press ▶ to play it here.</p>';
 if(c){var p=parseMusic(c.u);if(p)pl='<h3>▶ '+esc(c.t)+'</h3><iframe src="'+esc(p.src)+'" width="100%" height="'+p.h+'" style="border:0;border-radius:14px" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe><p class="sub"><a href="'+esc(c.u)+'" target="_blank" rel="noopener">Not playing? Open in '+KN[c.k]+' ↗</a></p>'}
 var lib='<ul>'+a.map(function(x,i){return '<li style="'+(x===c?"font-weight:700":"")+'"><span>'+esc(x.t)+' <small>'+KN[x.k]+'</small></span><button class="d" title="Play" onclick="mi='+i+';render()">▶</button><a class="d" style="text-decoration:none" title="Open" href="'+esc(x.u)+'" target="_blank" rel="noopener">↗</a><button class="d" title="Remove" onclick="delMusic('+i+')">✕</button></li>'}).join("")+'</ul>';
 return head("Music corner 🎵","Save Spotify, YouTube and YouTube Music links. Your library stays saved.")+
 '<div class="card" style="margin-bottom:14px"><h3>➕ Add a song or playlist</h3><div class="row"><input id="mtl" placeholder="Name (optional)"><input id="mu" placeholder="Paste a Spotify, YouTube or YouTube Music link" onkeydown="if(event.key===\'Enter\')addMusic()"><button class="b" onclick="addMusic()">Add</button></div><div class="amsg" id="mmsg"></div></div>'+
 '<div class="grid"><div class="card">'+pl+'</div><div class="card"><h3>🎧 My library ('+a.length+')</h3>'+(a.length?lib:'<p class="sub">Nothing saved yet.</p>')+'</div></div>'+
 '<div class="card" style="margin-top:14px"><h3>🎶 Quote card</h3><p class="big" style="font-size:22px">“'+QUOTES[new Date().getDate()%QUOTES.length]+'”</p></div>'}
function addMusic(){
 var u=$("mu").value.trim(),p=parseMusic(u);
 if(!p){$("mmsg").textContent="Please paste a Spotify, YouTube or YouTube Music link.";return}
 var a=musicLib();a.push({t:$("mtl").value.trim()||KN[p.k]+" #"+(a.length+1),u:u,k:p.k});mi=a.length-1;save();render()}
function delMusic(i){S.music.splice(i,1);if(mi>=S.music.length)mi=0;save();render()}

/* ---------- ROLES ---------- */
var ROLES={
 student:{label:"🎓 Student",st:"Study space",ss:"Revision, deadlines, timetable and notes in one place.",l1:"📖 Revision & study tasks",p1:"e.g. Revise Unit 3",l2:"⏰ Deadlines & exams",p2:"e.g. Mid-sem Maths",cl:"Exam",ct:"Exam countdown",
  slots:["8-9","9-10","10-11","11-12","1-2","2-3","3-4","4-5","Evening"],days:["Mon","Tue","Wed","Thu","Fri","Sat"],
  folders:{"Maths":"","Core subject":"","Skill course":"","Competitive exam":"","GK / Current affairs":""},
  hab:["Yoga","Cycling","Water 2L","Sleep 7h","Study 3h"],fm:25,bm:5,
  goals:[{n:"Ace my degree (CGPA)",p:10},{n:"Honours / minor",p:5},{n:"Extra skill course",p:10},{n:"Online certification (NPTEL etc.)",p:5},{n:"Competitive exam prep",p:5},{n:"GK / current affairs",p:5},{n:"Side hustle income",p:5}]},
 pro:{label:"💼 Working professional",st:"Work space",ss:"Your schedule, tasks, meetings and notes in one place.",l1:"🗂 Work tasks",p1:"e.g. Send project report",l2:"📅 Meetings & deadlines",p2:"e.g. Client demo",cl:"Next big deadline",ct:"Deadline countdown",
  slots:["9-10","10-11","11-12","12-1","2-3","3-4","4-5","5-6","Evening"],days:["Mon","Tue","Wed","Thu","Fri"],
  folders:{"Meetings":"","Ideas":"","Learning":"","Finance":""},
  hab:["Workout","Water 2L","Sleep 7h","Read 20 min","Meditate"],fm:50,bm:10,
  goals:[{n:"Career growth / promotion",p:5},{n:"Upskill / certification",p:5},{n:"Savings & investments",p:5},{n:"Side hustle / business",p:5},{n:"Fitness",p:5},{n:"Read books",p:0}]}
};
function RC(){return ROLES[ROLE]||ROLES.student}
function defGoals(){return JSON.parse(JSON.stringify(RC().goals))}
function pages(){return[["home","🏠 Home"],["study",ROLE==="pro"?"💼 Work":"📚 Study"],["goals","🎯 Goals"],["career",ROLE==="pro"?"📈 Growth":"💼 Career"],["money","💰 Money"],["well","🧘 Wellness"],["travel","✈️ Travel"],["journal","🔒 Journal"],["music","🎵 Music"],["set","⚙️ Settings"]]}
function NAME(){var u=users()[USER];return u&&u.n?u.n:"there"}

/* ---------- ACCOUNTS (stored on this device) ---------- */
function dkey(u){return "nn_d_"+u}
function users(){try{return JSON.parse(localStorage.getItem("nn_users")||"{}")}catch(e){return{}}}
function saveUsers(u){try{localStorage.setItem("nn_users",JSON.stringify(u))}catch(e){}}
function hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,"0")}).join("")}
function rnd(){var a=new Uint8Array(16);crypto.getRandomValues(a);return hex(a)}
function hashPw(pw,salt){
 if(window.crypto&&crypto.subtle){var enc=new TextEncoder();
  return crypto.subtle.importKey("raw",enc.encode(pw),"PBKDF2",false,["deriveBits"]).then(function(k){return crypto.subtle.deriveBits({name:"PBKDF2",salt:enc.encode(salt),iterations:150000,hash:"SHA-256"},k,256)}).then(hex)}
 var h=5381,s=salt+pw;for(var i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return Promise.resolve("w"+h)}
var amode="in",arole="student";
function amsg(m,ok){var e=$("am");if(e){e.textContent=m;e.style.color=ok?"#2fa36b":"#e0556b"}}
function pickRole(r){arole=r;$("r-student").className="role"+(r==="student"?" on":"");$("r-pro").className="role"+(r==="pro"?" on":"")}
function showAuth(){
 $("app").hidden=true;var a=$("auth");a.hidden=false;var up=amode==="up",k="onkeydown=\"if(event.key==='Enter')doAuth()\"";
 a.innerHTML='<div class="auth"><div class="abox card"><div class="logo" style="font-size:30px;text-align:center">✦ NovaNest</div>'+
 '<p class="sub" style="text-align:center">'+(up?"Create your free account":"Welcome back! Sign in to continue.")+'</p>'+
 '<div class="row"><button class="b" style="flex:1;'+(up?"opacity:.5":"")+'" onclick="amode=\'in\';showAuth()">Sign in</button><button class="b" style="flex:1;'+(up?"":"opacity:.5")+'" onclick="amode=\'up\';showAuth()">Create account</button></div>'+
 (up?'<input id="an" placeholder="Your name" '+k+'><p class="sub" style="margin:4px 0 8px">I am a…</p><div class="roles"><div class="role'+(arole==="student"?" on":"")+'" id="r-student" onclick="pickRole(\'student\')">🎓<br><b>Student</b><br><small>Study, exams, internships</small></div><div class="role'+(arole==="pro"?" on":"")+'" id="r-pro" onclick="pickRole(\'pro\')">💼<br><b>Working professional</b><br><small>Work, growth, savings</small></div></div><p class="sub" style="font-size:12px;margin:-2px 0 8px">⚠️ This can’t be changed after sign-up. Need the other type? Create a separate account.</p>':'')+
 '<input id="au" placeholder="Username or email" autocomplete="username" '+k+'>'+
 '<input id="ap" type="password" placeholder="Password'+(up?" (6+ characters)":"")+'" autocomplete="'+(up?"new-password":"current-password")+'" '+k+'>'+
 (up?'<input id="ap2" type="password" placeholder="Confirm password" autocomplete="new-password" '+k+'>':'')+
 '<label style="display:block;margin:4px 0 8px"><input type="checkbox" id="ak" checked> Keep me signed in on this device</label>'+
 '<div class="amsg" id="am"></div><button class="b" style="width:100%" onclick="doAuth()">'+(up?"Create my account":"Sign in")+'</button>'+
 (up?'':'<p style="text-align:center;margin:12px 0 0"><button class="lnk" onclick="forgot()">Forgot password?</button></p>')+
 '<p class="sub" style="font-size:12px;margin:12px 0 0;text-align:center">🔒 Your account and data are saved only on this device.</p></div></div>'}
function doAuth(){
 var u=$("au").value.trim().toLowerCase(),p=$("ap").value,all=users();
 if(!u||!p)return amsg("Please fill in all the fields.");
 if(amode==="up"){
  var nm=$("an").value.trim();
  if(!nm)return amsg("Please enter your name.");
  if(p.length<6)return amsg("Password must be at least 6 characters.");
  if(p!==$("ap2").value)return amsg("Passwords don't match.");
  if(all[u])return amsg("That account already exists. Try signing in.");
  var salt=rnd();
  hashPw(p,salt).then(function(h){
   all[u]={n:nm,r:arole,s:salt,h:h};saveUsers(all);
   try{var old=localStorage.getItem("nn_amb");if(old&&Object.keys(all).length===1&&!localStorage.getItem(dkey(u)))localStorage.setItem(dkey(u),old)}catch(e){}
   login(u)})
 }else{
  if(!all[u])return amsg("No account found. Please create one first.");
  hashPw(p,all[u].s).then(function(h){if(h!==all[u].h)return amsg("Wrong password. Try again.");login(u)})}}
function login(u){
 var k=$("ak")&&$("ak").checked;
 try{sessionStorage.setItem("nn_sess",u);if(k)localStorage.setItem("nn_sess",u);else localStorage.removeItem("nn_sess")}catch(e){}
 enter(u)}
function enter(u){
 var all=users();if(!all[u]){showAuth();return}
 USER=u;ROLE=all[u].r;DB=null;unlocked=false;cur="home";clearInterval(T);T=null;mode="focus";
 try{S=JSON.parse(localStorage.getItem(dkey(u))||"{}")}catch(e){S={}}
 var t=S.theme||localStorage.getItem("nn_theme")||"galaxy";
 $("theme").value=t;setTheme(t);secs=dur();
 $("auth").hidden=true;$("app").hidden=false;render();migNotes()}
function migNotes(){
 if(S.nfv2)return;
 if(!S.notes){S.nfv2=1;save();return}
 var old=["Maths","Core subject","Skill course","Competitive exam","GK / Current affairs","Meetings"];
 function fin(has){
  old.forEach(function(k){if(S.notes[k]!==undefined&&!S.notes[k]&&!has[k])delete S.notes[k]});
  ["Finance","Learning","Ideas"].forEach(function(k){if(S.notes[k]===undefined)S.notes[k]=""});
  S.nfv2=1;save();if(cur==="study")render()}
 dbOpen(function(db){
  if(!db)return fin({});
  db.transaction("f").objectStore("f").getAll().onsuccess=function(e){var h={};e.target.result.forEach(function(f){h[f.folder]=1});fin(h)}})}
function logout(){
 try{sessionStorage.removeItem("nn_sess");localStorage.removeItem("nn_sess")}catch(e){}
 USER=null;S={};DB=null;clearInterval(T);T=null;amode="in";showAuth()}
function forgot(){
 var u=$("au").value.trim().toLowerCase(),all=users();
 if(!u||!all[u])return amsg("Type your username or email above first.");
 if(!confirm("Because your data is saved only on this device, the only way to reset a forgotten password is to delete this account and ALL its data. Continue?"))return;
 wipe(u);amsg("Account deleted. You can create a new one.",true)}
function wipe(u){var all=users();delete all[u];saveUsers(all);try{localStorage.removeItem(dkey(u));indexedDB.deleteDatabase("nn_files_"+u)}catch(e){}}
function start(){
 var u=null;try{u=sessionStorage.getItem("nn_sess")||localStorage.getItem("nn_sess")}catch(e){}
 var t=null;try{t=localStorage.getItem("nn_theme")}catch(e){}
 setTheme(t||"galaxy");
 if(u&&users()[u])enter(u);else showAuth()}

/* ---------- SETTINGS ---------- */
function set(){
 var u=users()[USER]||{};
 return head("Settings ⚙️","Manage your account and how NovaNest works for you.")+'<div class="grid">'+
 '<div class="card"><h3>👤 Profile</h3><div class="row"><input id="sn" value="'+esc(u.n||"")+'"><button class="b" onclick="saveName()">Save name</button></div><p class="sub">Signed in as <b>'+esc(USER)+'</b> · '+RC().label+'</p><button class="b" onclick="logout()">Sign out</button></div>'+
 '<div class="card"><h3>🪪 Account type</h3><p class="big" style="font-size:20px">'+RC().label+'</p><p class="sub">Your account type is set when you sign up and can’t be changed. If you need the other type, create a separate account.</p></div>'+
 '<div class="card"><h3>🔑 Change password</h3><div class="row"><input id="op" type="password" placeholder="Current password"><input id="np" type="password" placeholder="New password (6+ chars)"><button class="b" onclick="changePw()">Update</button></div><div id="sm" class="sub"></div></div>'+
 '<div class="card"><h3>💾 Backup</h3><p class="sub">Download your data as a file, or restore it. Uploaded note files stay on this device and are not included.</p><div class="row"><button class="b" onclick="exportD()">Download backup</button><label style="cursor:pointer;border-radius:10px;padding:8px 10px;background:linear-gradient(90deg,var(--ac),var(--ac2));color:#fff">Restore<input type="file" accept=".json" style="display:none" onchange="importD(this)"></label></div></div>'+
 '<div class="card"><h3>🗑 Delete account</h3><p class="sub">Permanently removes this account and all its data from this device.</p><button class="b" style="background:#e0556b" onclick="delAcc()">Delete my account</button></div></div>'}
function saveName(){var n=$("sn").value.trim();if(!n)return;var all=users();all[USER].n=n;saveUsers(all);render()}
function changePw(){
 var all=users(),u=all[USER],o=$("op").value,n=$("np").value;
 if(n.length<6)return sm("New password must be at least 6 characters.");
 hashPw(o,u.s).then(function(h){if(h!==u.h)return sm("Current password is wrong.");var s=rnd();return hashPw(n,s).then(function(h2){u.s=s;u.h=h2;saveUsers(all);$("op").value="";$("np").value="";sm("Password updated ✅",true)})})}
function sm(m,ok){var e=$("sm");if(e){e.textContent=m;e.style.color=ok?"#2fa36b":"#e0556b"}}
function exportD(){var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({app:"novanest",role:ROLE,data:S})],{type:"application/json"}));a.download="novanest-backup-"+today()+".json";document.body.appendChild(a);a.click();a.remove()}
function importD(inp){var f=inp.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var j=JSON.parse(r.result);if(j.app!=="novanest"||!j.data)throw 1;if(!confirm("Replace your current data with this backup?"))return;S=j.data;save();render()}catch(e){alert("That doesn't look like a NovaNest backup file.")}};r.readAsText(f)}
function delAcc(){if(!confirm("Delete your account and ALL its data from this device? This cannot be undone."))return;var u=USER;logout();wipe(u)}

var R={home:home,study:study,goals:goals,career:career,money:money,well:well,travel:travel,journal:journal,music:music,set:set};
function render(){nav();var w=$("who");if(w)w.textContent=NAME()+" · "+RC().label;$("v").innerHTML=R[cur]();if(cur==="study")loadFiles()}
start();
