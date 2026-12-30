(()=>{
'use strict';
const key='hwaseong.session:'+new URL('.',location.href).pathname+':'+APP_CONFIG.clientId;
let token='',resolve,active=false,timer;

// Keep preview contents in memory only. Recheck the source on every screen.
let seed216=null,next216=0,attempt216=0
const ticketKey216=key+':fast217'
function purge216(){
 clear217()
 ++attempt216;seed216=null;next216=0
 try{sessionStorage.removeItem(ticketKey216)}catch{}
}
async function warm216(role,enable){
 if(!role||enable===false){purge216();return}
 if(!active||!token||!window.currentUser?.dispatchAllowed)return
 if(seed216?.team!==role&&seed216)purge216()
 if(Date.now()<next216)return
 const seq=++attempt216,auth=token
 next216=Date.now()+45000
 try{
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(auth)))).join('-')
 let t
 try{const old=JSON.parse(sessionStorage.getItem(ticketKey216));if(old?.hash===hash&&old.role===role&&old.until>Date.now()+15000)t=old}catch{}
 if(!t&&enable)t=await window.api('fast216')
 if(seq!==attempt216||token!==auth||!t?.bearer||!/^u_[\w-]+$/.test(t.uid)||!/^[-a-z0-9]+$/.test(t.project)||t.until<=Date.now())return
 const url='https://firestore.googleapis.com/v1/projects/'+t.project+'/databases/(default)/documents/fast216/'+t.uid
 const response=await fetch(url,{headers:{Authorization:'Bearer '+t.bearer},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(4500)})
 if(!response.ok)throw Error('preview')
 const snap=JSON.parse((await response.json()).fields.payload.stringValue)
 if(seq!==attempt216||token!==auth||snap.team!==role||Date.now()-snap.at>180000)return
 seed216=snap;for(const k of ['chat','news','jobs'])if(snap[k])save217(k,snap[k],snap.at)
 next216=Math.min(t.until-10000,Date.now()+120000)
 try{sessionStorage.setItem(ticketKey216,JSON.stringify({...t,role,hash}))}catch{}
 }catch(e){if(seq===attempt216)next216=Date.now()+60000}
}
window.authReady=new Promise(r=>resolve=r);
function read(){try{return sessionStorage.getItem(key)||''}catch{return ''}}
const prefsKey=key+':light36';
const metaKey=key+':ui';
// Display hints only. All protected reads and writes still require server authorization.
window.cacheMenu204=(allowed,count)=>{
 try{
  if(!active||!token||read()!==token)return
  const m=JSON.parse(sessionStorage.getItem(metaKey))
  if(!m||!['success','admin'].includes(m.role))return
  m.dispatchAllowed=allowed===true
  if(!allowed)m.chatCount=0
  else if(Number.isSafeInteger(count)&&count>=0)m.chatCount=count
  sessionStorage.setItem(metaKey,JSON.stringify(m))
 }catch{}
}
function cachedUser(){
 try{
 const u=JSON.parse(sessionStorage.getItem(metaKey));
 if(['admin','success'].includes(u?.role)&&sessionStorage.getItem(prefsKey))return {...u,options:JSON.parse(sessionStorage.getItem(prefsKey))};
 }catch{}
 return null;
}
const shield=document.createElement('style');
shield.textContent='body{visibility:hidden!important}';
if(expires(read())<=Date.now())document.head.append(shield);
function clear(){purge216();try{sessionStorage.removeItem(prefsKey);sessionStorage.removeItem(metaKey);sessionStorage.removeItem(key)}catch{}}
function expires(t){
 try{const value=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
 const exp=Number(JSON.parse(atob(value.padEnd(Math.ceil(value.length/4)*4,'='))).exp);
 return Number.isFinite(exp)?exp*1000:0}catch{return 0}
}
function exit(){document.head.append(shield);active=false;clearTimeout(timer);token='';clear();window.currentUser=null;location.reload()}

let layer47, pending47=0, timer47, bar47;
function stop47(){
 clearTimeout(timer47);clearTimeout(bar47);
 if(layer47){if(layer47.open)layer47.close();layer47.remove();layer47=null}
}
function stage47(label){
 if(layer47)layer47.querySelector('span').textContent=label;
}
function begin47(full){
 if(layer47)return;
 const el=layer47=document.createElement(full?'dialog':'div');
 el.id='hw-load47';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
 el.innerHTML=`<style>
 #hw-load47{position:fixed;inset:0 0 auto;z-index:2147483647;width:100%;margin:0;padding:0;border:none;max-width:none;max-height:none;font:500 15px/1.6 system-ui,sans-serif;color:#203754;text-align:center;pointer-events:none}
 dialog#hw-load47[open]{height:100%;display:grid;place-content:center;background:radial-gradient(ellipse at 50% 38%,#fff 12%,#eef5ff 78%);pointer-events:auto}
 #hw-load47 svg{display:block;margin:0 auto 22px;width:130px;height:108px}
 #hw-load47 strong{display:block;font-size:23px;letter-spacing:-1px;margin-bottom:6px}
 #hw-load47 span{color:#547092}
 #hw-load47 i{display:block;height:4px;background:#dce8f8;overflow:hidden}
 dialog#hw-load47 i{width:min(278px,80vw);margin:24px auto 0;border-radius:8px}
 #hw-load47 i:after{content:"";display:block;width:44%;height:100%;border-radius:8px;background:linear-gradient(90deg,#8bc9ff,#2568d6,#53aafc);animation:hw47 1.45s ease-in-out infinite alternate}
 #hw-load47 g{animation:pin47 1.45s ease-in-out infinite alternate}
 div#hw-load47 span{position:absolute;clip-path:inset(50%)}
 @keyframes hw47{from{transform:translateX(-10%)}to{transform:translateX(139%)}}
 @keyframes pin47{to{transform:translateY(-7px)}}
 @media(prefers-reduced-motion:reduce){#hw-load47 g,#hw-load47 i:after{animation:none;width:100%}}
 </style>`+(full?`<svg viewBox="0 0 130 108" aria-hidden="true">
 <path fill="#deecff" stroke="#a6caff" stroke-width="2" d="M5 87L28 57L66 65L100 54L125 84L84 101L46 94Z"/>
 <path stroke="white" stroke-width="4" fill="none" d="M18 71L84 85L112 69M49 61L37 93M84 100L80 61"/>
 <ellipse cx="65" cy="83" rx="14" ry="4" fill="#4685c8" opacity=".25"/>
 <g><path fill="#2868cd" d="M65 80Q36 55 36 39A29 29 0 1 1 94 39Q94 56 65 80"/>
 <rect x="48" y="29" width="24" height="19" rx="4" fill="white"/><path fill="white" d="M75 35L83 30V47L75 42Z"/></g></svg>
 <strong>시설 현황을 준비하고 있어요</strong>`:'')+'<span>시설 자료를 불러오는 중입니다</span><i></i>';
 document.body.append(el);
 if(full){el.oncancel=e=>e.preventDefault();el.showModal();
 timer47=setTimeout(()=>stage47('평소보다 조금 더 걸리고 있어요'),12000)}
}
function complete47(){
 if(--pending47)return;
 clearTimeout(bar47);clearTimeout(timer47);
 stage47('화면에 표시할 자료를 정리하고 있어요');
 const finish=()=>{if(!pending47)stop47()};
 timer47=setTimeout(finish,900);
 requestAnimationFrame(()=>requestAnimationFrame(finish));
}
let initial199=null;
const request217=async(action,values={})=>{
 if(!token||expires(token)<=Date.now()){if(active)exit();throw Error('로그인 시간이 만료되었습니다.')}
 const assets=action==='assets'||action==='assets37';
 let timeout47;
 const controller47=assets?new AbortController():null;
 if(assets){
  if(!pending47++&&!layer47)bar47=setTimeout(()=>begin47(false),180);
  timeout47=setTimeout(()=>controller47.abort(),90000);
 }
 try{
 if(assets&&typeof DecompressionStream==='function'){
 const fresh=values.fresh===true;
 values={...values,pack38:true,fresh};
 }
 let data;
 if(assets&&initial199&&!values.fresh){data=initial199;initial199=null}
 else{
 const startParcel206=performance.now()
 const res=await fetch(APP_CONFIG.apiUrl,{signal:controller47?.signal,method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...values,action,token})});
 if(!res.ok)throw Error('서버 연결 실패 ('+res.status+')');
 if(action==='parcelBoundary'){
 const headers=performance.now(),str=await res.text(),received=performance.now()
 data=JSON.parse(str)
 console.debug('[필지 HTTP ms]',{requestToHeaders:headers-startParcel206,body:received-headers,parse:performance.now()-received})
 }else data=await res.json();}
 if(assets)stage47("개소와 카메라 정보를 정리하고 있어요");
 if(data.error){if(active&&/인증 실패|다시 로그인|관리자 승인이 필요|로그인이 만료|관리자 전용 기능|관리자만 위치/.test(data.error))exit();throw Error(data.error)}
 if(assets&&data.packed38){
 const raw=atob(data.packed38),bytes=new Uint8Array(raw.length);
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 const rows=await new Response(stream).json();
 window.assetRead38={at:data.at,cached:data.cached};
 return action==='assets'?rows:{data:rows,rev:data.rev};
 }
 if(action==='assets'&&Array.isArray(data.data))return data.data;
 return data;
 }finally{if(assets){clearTimeout(timeout47);complete47()}}
};

// Per-tab, short-lived display copies. Never use these for authorization or writes.
const prefix217=key+':display217:',memory217=new Map(),pending217=new Map()
let generation217=0,role217='',warming217
const eligible217=()=>active&&token&&read()===token&&expires(token)>Date.now()&&(window.currentUser?.role==='admin'||window.currentUser?.dispatchAllowed)
function clear217(){
 generation217++;memory217.clear();pending217.clear();warming217=null
 try{for(const k of Object.keys(sessionStorage))if(k.startsWith(prefix217))sessionStorage.removeItem(k)}catch{}
}
const enc217=new TextEncoder()
async function key217(t){
 const raw=await crypto.subtle.digest('SHA-256',enc217.encode(prefix217+t))
 return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
}
async function save217(name,value,at=Date.now()){
 if(!eligible217()||!value)return
 const g=generation217,t=token,old=memory217.get(name)
 if(old&&old.at>at)return
 const item={value,at,role:role217};memory217.set(name,item)
 try{
 const bytes=enc217.encode(JSON.stringify(item));if(bytes.length>300000)return
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const out=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc217.encode(name)},await key217(t),bytes))
 let b='';for(let i=0;i<out.length;i+=8192)b+=String.fromCharCode(...out.subarray(i,i+8192))
 if(g===generation217&&eligible217()&&t===token&&memory217.get(name)===item)sessionStorage.setItem(prefix217+name,JSON.stringify([[...iv],btoa(b)]))
 }catch{}
}
async function read217(name){
 if(!eligible217())return
 const g=generation217,t=token
 try{
 let item=memory217.get(name)
 if(!item){
 const raw=sessionStorage.getItem(prefix217+name);if(!raw)return
 const [iv,b]=JSON.parse(raw)
 item=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(iv),additionalData:enc217.encode(name)},await key217(t),Uint8Array.from(atob(b),c=>c.charCodeAt(0)))))
 }
 if(!eligible217()||g!==generation217||t!==token||role217&&item.role&&item.role!==role217)return
 const age=Date.now()-item.at
 if(age<0||age>120000){memory217.delete(name);sessionStorage.removeItem(prefix217+name);return}
 return item.value
 }catch{}
}
function begin217(team,enabled){
 if(!team||enabled===false){if(role217||seed216)purge216();role217='';return}
 if(role217&&role217!==team)purge216()
 role217=team
 if(!warming217)warming217=warm216(team,enabled).catch(()=>{}).finally(()=>{warming217=null})
 return warming217
}
window.preview216=async name=>{
 const hit=await read217(name)
 if(hit){console.debug('[217] 탭 캐시',name);return hit}
 if(warming217)await warming217
 return read217(name)
}
function start217(user){
 if(!eligible217())return
 const role=user.dispatchTeam||cachedUser()?.dispatchTeam||(user.role==='admin'?'관리자':'')
 if(role)begin217(role,true)
 const month=new Date(Date.now()+32400000).toISOString().slice(0,7)
 if(!location.pathname.endsWith('calendar.html'))read217('cal'+month).then(v=>{
 if(!v&&eligible217())window.api('calendar203',{request:{op:'list',month}}).catch(()=>{})
 })
}
function sync217(action,q){
 if(!q)return
 if((action==='calendar203'&&q.op==='list')||(action==='notice198'&&q.op==='list'))return action==='calendar203'?'cal'+q.month:'news'
 if(action==='chat200'&&q.op==='sync'&&q.directory)return 'chat'
}
window.api=(action,values={})=>{
 const q=values.request,n=sync217(action,q)
 if(!n){
 if(q&&((action==='calendar203'&&['save','cancel'].includes(q.op))||(action==='notice198'&&['post','close'].includes(q.op))||(action==='chat200'&&['leave','invite','create'].includes(q.op))))purge216()
 return request217(action,values)
 }
 if(pending217.has(n))return pending217.get(n)
 const g=generation217,start=performance.now()
 const promise=request217(action,values).then(r=>{
 if(g===generation217&&eligible217()){
 if(n==='chat'&&r.people)save217(n,{people:r.people,chatRooms:r.chatRooms,recent210:r.recent210})
 else if(n==='news')save217(n,{items:r.items})
 else if(n.startsWith('cal'))save217(n,{...r,items:r.items.map(o=>({...o,can:false}))})
 }
 console.debug('[217] 원본 응답 ms',n,Math.round(performance.now()-start));return r
 }).catch(e=>{if(/권한|로그인|승인|접근/.test(e.message))purge216();throw e}).finally(()=>{if(pending217.get(n)===promise)pending217.delete(n)})
 pending217.set(n,promise);return promise
}


window.addEventListener('pageshow',e=>{if(e.persisted&&((active&&(read()!==token||expires(token)<=Date.now()))||(!active&&read()))){document.head.append(shield);location.reload()}});
function memberPanel(nav,count){
 const icon=document.createElement('button');
 icon.type='button';icon.title='인원관리';icon.id='members194';icon.setAttribute('aria-label','인원관리');
 icon.style.cssText='flex:none;position:relative;width:38px;height:38px;padding:8px;display:grid;place-items:center;color:#2269cd;background:#edf5ff;border:0;border-radius:12px;cursor:pointer';
 icon.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3.4"/><path d="M2 20v-2a7 5 0 0 1 14 0v2M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/></svg><b style="position:absolute;right:-3px;top:-5px;background:#e53552;color:white;border-radius:14px;font:bold 11px/18px sans-serif;min-width:18px"></b>';
 nav.append(icon);const fit=()=>{nav.style.overflowY=nav.scrollHeight>nav.clientHeight+1?'auto':'visible'};window.addEventListener('resize',fit);requestAnimationFrame(fit);
 const badge=icon.querySelector('b');
 function update(n){try{if(read()===token)sessionStorage.setItem(metaKey,JSON.stringify({...JSON.parse(sessionStorage.getItem(metaKey)||'{}'),role:'admin',pending:n}))}catch{}badge.hidden=!n;badge.textContent=n>99?'99+':n;icon.title='인원관리 · 승인 대기 '+n+'명'}
 update(count);
 const dialog=document.createElement('dialog');
 dialog.id='hc-members';dialog.setAttribute('aria-label','인원관리');
 dialog.innerHTML=`<style>
 #hc-members{margin:auto;padding:0;border:0;border-radius:20px;width:min(640px,94vw);max-height:84vh;background:white;color:#1a314e;box-shadow:0 20px 80px #10294640;font:14px/1.5 "Malgun Gothic",sans-serif}
 #hc-members::backdrop{background:#10233f70}
 #hc-members section{padding:20px;position:sticky;top:0;background:white;border-bottom:1px solid #e7edf5}
 #hc-members .line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
 #hc-members strong{font-size:21px;flex:1}
 #hc-members button,#hc-members select,#hc-members input{box-sizing:border-box;border-radius:9px;font:inherit;font-size:13px;color:#294669;background:#eff4fa;padding:8px 11px;cursor:pointer;border:0;height:36px}
 #hc-members input{flex:1;min-width:100px;width:50%;cursor:text}
 #hc-members button.primary{background:#1769dd;color:white}
 #hc-members button.danger{color:#ba2944;background:#fff0f3}
 #hc-members button:hover{filter:brightness(.94)}
 #hc-members article{padding:15px 20px;border-bottom:1px solid #edf1f7}
 #hc-members small{display:block;color:#617591;font-size:12px}
 #hc-members output{display:block;margin-top:12px;color:#2462ad;font-size:13px}
 </style><section><div class="line"><strong>인원관리</strong><button>새로고침</button><button aria-label="닫기">✕</button></div>
 <div class="line" style="margin-top:16px"><input type="search" placeholder="이름 또는 이메일 검색" aria-label="회원 검색"><select aria-label="상태 필터"><option value="">전체 상태</option></select></div><output aria-live="polite"></output></section><div class="users"></div>`;
 document.body.append(dialog);
 const [refresh,close]=dialog.querySelectorAll('button'),find=s=>dialog.querySelector(s);
 const filter=find('select'),search=find('input'),list=find('.users'),note=find('output');
 const labels={pending:'승인 대기',approved:'승인 완료',blocked:'차단',rejected:'거절',admin:'관리자'};
 for(const [k,v] of Object.entries(labels))filter.add(new Option(v,k));
 let fieldTeams233=['1팀','2팀','3팀'],users=[],busy=false;
 let canManageCapture=false;
 function render(){
 list.replaceChildren();
 const q=search.value.trim().toLowerCase();
 const matches=users.filter(u=>(!filter.value||filter.value===u.status)&&(u.name+' '+u.email).toLowerCase().includes(q));
 note.textContent='접속 중 '+users.filter(u=>u.online).length+'명 · 승인 대기 '+users.filter(u=>u.status==='pending').length+'명  ·  검색 결과 '+matches.length+'명';
 for(const u of matches){
 const row=document.createElement('article');row.className='line';
 const name=document.createElement('div');name.style.cssText='flex:1;min-width:140px;overflow-wrap:anywhere;font-weight:600';
 name.textContent=u.name||'일반 사용자';
 const mail=document.createElement('small');mail.textContent=u.email;name.append(mail);
 const state=document.createElement('span');state.textContent=labels[u.status]||'확인 필요';
 state.style.cssText='font-size:12px;margin-right:6px;color:'+({admin:'#285db0',approved:'#008462',pending:'#a85a00'}[u.status]||'#af364c');
 row.append(name,state);
 const online=document.createElement('small')
 online.textContent=u.online?'● 접속 중 · '+u.online:'최근 접속 신호 없음'
 online.style.color=u.online?'#00826c':'#70849a';name.append(online)
 if(u.status==='approved'&&typeof u.team194==='string'){
 const select=document.createElement('select');select.setAttribute('aria-label',u.email+' 업무 권한')
 for(const [id,title] of [['','기본권한'],...fieldTeams233.map(t=>[t,'현장 · '+t]),['지원관리팀','모든 장애권한 · 지원관리팀']]){
 select.add(new Option(title,id,false,u.team194===id))
 }
 select.onchange=()=>{
 if(!busy&&confirm(u.email+' 계정을 '+select.selectedOptions[0].text+'으로 변경할까요?'))load({email:u.email,previous:u.team194,team:select.value},'permissions194')
 else select.value=u.team194
 }
 row.append(select)
 }
 function action(title,status){
 const b=document.createElement('button');b.textContent=title;b.className=status==='approved'?'primary':'danger';
 b.onclick=()=>{if(!busy&&confirm(u.email+' 계정을 '+title+' 처리할까요?'))load({email:u.email,previous:u.status,status})};
 row.append(b);
 }
 if(u.status==='pending'){action('승인','approved');action('거절','rejected')}
 if(u.status==='admin'){const tip=document.createElement('small');tip.textContent='앱 캡처 허용';row.append(tip)}
 if(u.status==='approved'){
  if(canManageCapture){
   const allowed=u.captureAllowed===true;
   const btn=document.createElement('button');
   btn.textContent=allowed?'앱 캡처 회수':'앱 캡처 허용';
   btn.className=allowed?'':'primary';
   btn.onclick=()=>{if(!busy&&confirm(u.email+' 계정의 안드로이드 화면 캡처 권한을 '+(allowed?'회수':'허용')+'할까요?'))load({email:u.email,previous:allowed,enabled:!allowed},'captureAccess')};
   row.append(btn);
  }
  action('차단','blocked');
 }
 if(['blocked','rejected'].includes(u.status))action('재승인','approved');
 list.append(row);
 }
 }
 async function load(change,operation){
 if(busy)return;
 busy=true;refresh.disabled=filter.disabled=search.disabled=true;
 note.textContent='처리 중…';list.replaceChildren();users=[];
 try{
 const data=await window.api(operation||(change?'changeMember':'members'),change);
 fieldTeams233=data.teams233||['1팀','2팀','3팀'];canManageCapture=data.captureSupport===true;
 users=data.users.sort((a,b)=>Number(b.status==='pending')-Number(a.status==='pending'));
 update(data.pending);render();
 }catch(e){note.textContent=e.message+' · 새로고침해 주세요.'}
 finally{busy=false;refresh.disabled=filter.disabled=search.disabled=false}
 }
 setInterval(()=>{if(dialog.open&&!busy&&!document.hidden&&document.activeElement?.tagName!=='SELECT')load()},45000)
 icon.onclick=()=>{filter.value=search.value='';dialog.showModal();load()};
 close.onclick=()=>dialog.close();refresh.onclick=()=>load();filter.onchange=search.oninput=render;
 setInterval(async()=>{if(active&&!document.hidden&&!dialog.open&&!busy)try{const r=await window.api('login');if(r.role!=='admin')exit();else update(r.pending)}catch{}},120000);
}


window.addEventListener('DOMContentLoaded',async()=>{
 const cover=document.createElement('dialog');
 cover.id='access49';cover.setAttribute('aria-labelledby','sign49');
 cover.innerHTML=`<style>
#access49{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;padding:26px;margin:0;border:0;box-sizing:border-box;overflow:auto;color:#112d50;background:radial-gradient(ellipse at 15% 10%,#cbe2ff,transparent 58%),radial-gradient(ellipse at 90% 90%,#d3f5f1,transparent 55%),#f4f8ff;font:15px/1.6 "Malgun Gothic",sans-serif;text-align:left}
#access49[open]{display:flex}#access49 *{box-sizing:border-box}#access49 .frame49{margin:auto;display:grid;grid-template-columns:1.18fr 1fr;width:min(940px,100%);background:white;border-radius:30px;overflow:hidden;box-shadow:0 26px 72px #16376f26;border:1px solid white}
#access49 .art49{height:530px;position:relative;overflow:hidden;background:radial-gradient(circle at 86% 35%,#1761a6,transparent 62%),linear-gradient(145deg,#081d40,#123e73);color:#fff;padding:42px}
#access49 .cam{position:absolute;width:64%;right:-2px;top:19%}
#access49 .street49{position:absolute;bottom:-4%;width:105%;left:0}
#access49 .pulse49{animation:halo49 2.4s ease-out infinite;transform-origin:127px 143px}
@keyframes halo49{0%{transform:scale(.4);opacity:1}100%{transform:scale(2);opacity:0}}
#access49 .badge49{color:#79f4df;font:bold 12px Arial;letter-spacing:2.5px}
#access49 h2{color:white;font-size:31px;font-weight:700;line-height:1.35;letter-spacing:-1.7px;margin:18px 0}
#access49 .form49{align-self:center;text-align:center;padding:35px 20px}
#access49 h3{font-size:26px;letter-spacing:-1px;color:#122f54;margin:19px 0 10px}
#access49 p{font-size:14px;color:#56708b;margin:0 0 28px;word-break:keep-all}
#access49 #google-login{display:flex;justify-content:center;min-height:44px}
#access49 #auth-error{color:#b43a49;max-width:310px;margin:8px auto;font-size:13px}
#access49 small{display:block;margin:26px auto 0;padding-top:19px;border-top:1px solid #e2eaf4;font-size:12px;max-width:285px;color:#5f738c}
@media(max-width:760px){#access49{padding:10px}#access49 .frame49{display:block;max-width:430px}#access49 .art49{height:222px;padding:22px}#access49 .cam{width:47%;top:15%}#access49 h2{font-size:22px}#access49 .street49{width:65%;bottom:-18%}#access49 .form49{padding:22px 5px}}
@media(prefers-reduced-motion:reduce){#access49 .pulse49{animation:none}}
</style>
<div class="frame49"><div class="art49"><div class="badge49"><span style="font:700 25px Arial;letter-spacing:-1px;color:white">Field<span style="color:#79f4df">One</span></span>　화성시</div><h2>방범CCTV<br>통합관리 시스템</h2>
<svg class="street49" viewBox="0 0 520 232" aria-hidden="true"><defs><pattern id="grid49" width="74" height="35" patternUnits="userSpaceOnUse" patternTransform="skewX(-36)"><rect width="74" height="35" fill="none" stroke="#9acfff" opacity=".28"/></pattern></defs>
<path d="M0 88L280 42L520 74V232H0Z" fill="url(#grid49)"/><path d="M-20 179L127 143L208 159L308 111L404 120L535 57" fill="none" stroke="#55e4d6" stroke-width="3"/><g fill="#8ff9ef"><circle cx="127" cy="143" r="6"/><circle cx="308" cy="111" r="6"/><circle cx="404" cy="120" r="6"/></g><circle class="pulse49" cx="127" cy="143" r="18" fill="none" stroke="#68ffe3" stroke-width="2"/><path d="M127 137Q98 112 98 96A29 29 0 0 1 156 96Q156 112 127 137" fill="#4fe5d2"/><circle cx="127" cy="96" r="11" fill="#10365e"/></svg><svg class="cam" viewBox="0 0 330 290">
<defs><linearGradient id="metal" x2=".3" y2="1"><stop stop-color="white"/><stop offset=".6" stop-color="#d8eaff"/><stop offset="1" stop-color="#739bc7"/></linearGradient><radialGradient id="lens"><stop stop-color="#84faf6"/><stop offset=".25" stop-color="#196dbc"/><stop offset=".62" stop-color="#08192e"/><stop offset="1" stop-color="#366c9f"/></radialGradient></defs>
<g stroke="#78e1ff" opacity=".28" fill="none"><circle cx="141" cy="132" r="109"/><circle cx="141" cy="132" r="130" stroke-dasharray="4 7"/></g>
<path d="M75 155L0 256L168 245L104 151" fill="#3be8ed" opacity=".09"/>
<path d="M216 102L241 161H335" stroke="#93b3d7" stroke-width="24" fill="none"/><circle cx="225" cy="125" r="21" fill="url(#metal)"/><circle cx="225" cy="125" r="9" fill="#37567e"/>
<g transform="rotate(-22 145 125)"><rect x="69" y="81" width="206" height="88" rx="22" fill="url(#metal)"/><rect x="62" y="84" width="82" height="83" rx="21" fill="#112846" stroke="#91b1d6" stroke-width="4"/><circle cx="102" cy="126" r="31" fill="#05172e"/><circle cx="102" cy="126" r="23" fill="url(#lens)"/><circle cx="94" cy="116" r="5" fill="#fff" opacity=".7"/><circle cx="130" cy="151" r="3" fill="#56ffdf"/><path d="M48 100Q51 69 79 69H252Q281 69 282 95H144Q135 84 115 84H77Q60 84 48 100" fill="white"/><path d="M177 141H246" stroke="#7392b5" stroke-width="3" stroke-dasharray="4 4"/></g>
<g fill="#6ef9da"><circle cx="40" cy="90" r="5"/><circle cx="198" cy="225" r="4"/></g></svg></div>
<div class="form49"><svg width="58" height="58" viewBox="0 0 58 58"><rect width="58" height="58" rx="18" fill="#eaf3ff"/><path d="M29 10L45 16V28Q44 40 29 48Q14 40 13 28V16Z" fill="#2268dc"/><path d="M22 28L27 33L37 23" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/></svg>
<h3 id="sign49">FieldOne 로그인</h3><p id="login-status" aria-live="polite">승인된 Google 계정으로 로그인하세요.</p><div id="google-login"></div><p id="auth-error" role="alert"></p><small>첫 로그인 시 관리자에게 승인을 요청합니다.</small></div></div>`;
 function lock(){
 if(cover.open)return;
 document.body.append(cover);
 cover.oncancel=e=>e.preventDefault();
 cover.showModal();shield.remove();
 }
 const status=cover.querySelector('#login-status'),error=cover.querySelector('#auth-error');
 async function login(t,cached,first=false){
 token=t;
 const start199=typeof DecompressionStream==='function'&&/(?:\/|\/(?:index|map|list)\.html)$/.test(location.pathname)
 const user=cached||await window.api('login',{start199});
 if(user.assets199){initial199=user.assets199;delete user.assets199}
 const notice={pending:'승인 요청이 접수되었습니다. 관리자 승인 후 다시 로그인해 주세요.',blocked:'접근이 차단된 계정입니다. 관리자에게 문의하세요.',rejected:'승인 요청이 거절되었습니다. 관리자에게 문의하세요.'};
 if(Object.hasOwn(notice,user?.role))throw Error(notice[user.role]);
 if(!['admin','success'].includes(user?.role))throw Error('로그인 응답을 확인하세요.');
 if(!cached)try{
 purge216();sessionStorage.removeItem(metaKey);
 sessionStorage.setItem(key,t);
 sessionStorage.setItem(metaKey,JSON.stringify({role:user.role,dispatchTeam:user.dispatchTeam||'',pending:user.pending,dispatchAllowed:user.dispatchAllowed===true||user.role==='admin',chatCount:0}));
 }catch{}
 window.applyLightOptions=opts=>{
 window.lightOptions=opts||{};
 try{sessionStorage.setItem(prefsKey,JSON.stringify(window.lightOptions))}catch{}
 const o=window.lightOptions;
 if(!o.org)return;
 document.title=document.title.replace(/^화성(특례)?시/,o.org);
 document.querySelectorAll('.title-city,.app-brand-city,h1').forEach(el=>{for(const n of el.childNodes)if(n.nodeType===3)n.nodeValue=n.nodeValue.replace('화성시',o.org)});
 const link=document.querySelector('a.rail-bottom');if(link&&/^https:\/\//.test(o.home)){
 link.href=o.home;link.setAttribute('aria-label',o.org+' 홈페이지');link.querySelector('span').textContent=o.org+' 홈페이지';
 }
 };
 window.applyLightOptions(user.options);
 if(first&&/(?:\/|\/(?:index|map|list)\.html)$/.test(location.pathname)){
  begin47(true);
  setTimeout(()=>{if(!pending47&&layer47?.open)stop47()},15000);
 }
 active=true;window.currentUser=user;if(cover.open)cover.close();cover.remove();shield.remove();resolve(user);start217(user);
 timer=setTimeout(exit,Math.max(0,expires(t)-Date.now()));
 const nav=document.querySelector('.app-rail, .rail');
 if(user.role==='success'){
 const edit=document.querySelector('#editBtn');if(edit)edit.style.setProperty('display','none','important');
 }
 if(nav&&user.role==='admin')memberPanel(nav,Number(user.pending)||0);
 if(nav&&user.role==='admin'){
 const gear=document.createElement('a');gear.href='settings.html';gear.title='환경설정';gear.setAttribute('aria-label','환경설정');
 if(location.pathname.endsWith('/settings.html'))gear.className='active';
 gear.innerHTML='<svg class="icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M10 2h4l.7 2.6 2 .9 2.5-1.2 2.6 3.6-1.8 2.3v3.6l1.8 2.3-2.6 3.6-2.5-1.2-2 .9L14 22h-4l-.7-2.6-2-.9-2.5 1.2-2.6-3.6L4 13.8v-3.6L2.2 7.9l2.6-3.6 2.5 1.2 2-.9z"/><circle cx="12" cy="12" r="3.5"/></svg><span>환경설정</span>';
 nav.append(gear);
 }
 if(user.role==='success'){
 let checking=false;
 async function check(){
 if(checking||!active||document.hidden)return;
 checking=true;
 try{const next=await window.api('login');if(next.role!=='success')exit();else window.dispatchEvent(new CustomEvent('permissions192',{detail:next}))}catch{if(active)exit()}finally{checking=false}
 }
 setInterval(check,120000);
 window.addEventListener('pageshow',e=>{if(e.persisted)check()});
 document.addEventListener('visibilitychange',check);
 }
 if(nav){const button=document.createElement('button');button.type='button';button.title='이 탭에서 로그아웃';button.textContent='로그아웃';button.style.cssText='font:11px sans-serif;padding:8px 0;border:0;background:transparent;color:#52677f;cursor:pointer;white-space:nowrap';button.onclick=exit;nav.append(button)}
 }
 const saved=read();
 if(saved&&expires(saved)>Date.now()){
 const cached=cachedUser();
 if(!cached){lock();status.textContent='기존 로그인 연결 중…'}
 try{await login(saved,cached);return}catch(e){error.textContent=e.message}
 }
 lock();clear();token='';status.textContent='승인된 Google 계정으로 로그인하세요.';
 const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';
 script.onload=()=>{
 google.accounts.id.initialize({client_id:APP_CONFIG.clientId,callback:async result=>{
 error.textContent='';status.textContent='계정을 확인하고 있어요…';try{await login(result.credential,null,true)}catch(e){stop47();status.textContent='다시 로그인해 주세요.';token='';clear();error.textContent=e.message}
 }});
 google.accounts.id.renderButton(cover.querySelector('#google-login'),{theme:'outline',size:'large',width:260,shape:'pill'});
 };
 script.onerror=()=>error.textContent='Google 로그인 연결 실패. 새로고침하세요.';
 document.head.append(script);
});
;window.authReady.then(()=>{
 let running=false,last,key
 window.ack194=()=>{
 if(last&&key)localStorage.setItem(key,last.id)
 const target194=document.getElementById('incident192');if(target194){target194.classList.remove('unread194');target194.onclick=null;target194.title='장애관리'}
 document.getElementById('done194')?.remove()
 }
 async function pulse(){
 const utc203=new Date()
 if(running||(document.hidden&&!(utc203.getUTCHours()===0&&utc203.getUTCMinutes()<3))||!window.currentUser)return
 running=true
 try{
 let r
 try{r=await window.api('pulse194')}catch(e){
  window.faults199=[];window.faultStatus240='error';window.dispatchEvent(new Event('faults199'));return
 }
 if(!active||!token)return
 window.faults199=r.team&&Array.isArray(r.faults199)?r.faults199:[]
 window.faultStatus240=!r.team?'hidden':Array.isArray(r.faults199)?'ok':'missing'
 window.dispatchEvent(new Event('faults199'))
 if(!r.team||r.team!==role217&&role217)purge216()
 if(window.currentUser){window.currentUser.dispatchAllowed=!!r.team;window.currentUser.dispatchTeam=r.team||''}
 try{if(read()===token)sessionStorage.setItem(metaKey,JSON.stringify({...cachedUser(),options:undefined,dispatchTeam:r.team||'',dispatchAllowed:!!r.team}))}catch{}
 begin217(r.team,!!r.fast216)
 window.dispatchEvent(new CustomEvent('role199',{detail:r.team}))

 window.news198?.(r.bulletin,r.account)
 const menu=r.team?{...r,chatRooms:r.chatRooms||[],chatCount:r.chatCount??window.currentUser?.chatCount??0}:{}
 window.chatBadge200?.(menu)
 window.schedule203?.(menu)
 if(!r.team){document.getElementById('incident192')?.remove();window.ack194();return}
 const e=r.notice
 if(!e||e.kind!=='done')return
 last=e;key='completed194:'+r.account
 const icon=document.getElementById('incident192')
 if(localStorage.getItem(key)===e.id){window.ack194();return}
 if(icon){
 icon.classList.add('unread194')
 icon.title='새 처리완료 내역 확인'
 icon.onclick=ev=>{ev.preventDefault();window.ack194();location.href='dispatch.html?v=199&done='+Date.now()+'#history'}
 }
 let a=document.getElementById('done194')
 if(!a){a=document.createElement('a');a.id='done194';a.href='dispatch.html?v=199#history';document.body.append(a)}
 a.textContent='장애 처리완료 · '+new Date(e.time).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})+'  이력 보기 ›'
 a.onclick=ev=>{ev.preventDefault();window.ack194();location.href='dispatch.html?v=199&done='+Date.now()+'#history'}
 }catch(error){console.warn('알림 갱신 오류',error.name)}finally{running=false}
 }
 if(location.pathname.endsWith('/dispatch.html'))setTimeout(pulse,1800);else pulse();setInterval(pulse,30000);document.addEventListener('visibilitychange',pulse);window.addEventListener('pageshow',e=>{if(e.persisted)pulse()})
})
})();

;window.authReady.then(async user=>{
 const nav=document.querySelector('.app-rail,.rail');if(!nav)return
 mountNotice198(nav)
 function controls205(ok){
 for(const id of ['bell198','split198']){
 const el=document.getElementById(id)
 if(el){if(ok)el.style.removeProperty('display');else el.style.setProperty('display','none','important')}
 }
 if(!ok)window.closeNotice205?.()
 }
 controls205(user.role==='admin'||user.dispatchAllowed===true)
 const style=document.createElement('style');style.textContent='#incident192{color:white!important;background:linear-gradient(140deg,#ff8a41,#ed4636)!important;box-shadow:0 4px 12px #ed563438}#incident192.active{outline:3px solid #ffd4b9;outline-offset:2px}';document.head.append(style)
 let generation=0
 async function refresh(known){
 const g=++generation
 const here=location.pathname.endsWith('/dispatch.html')
 const ok=user.role==='admin'||(known??await window.api('dispatchAccess191').then(r=>r.allowed===true).catch(()=>false))
 if(g!==generation)return
 controls205(ok)
 const old=document.getElementById('incident192')
 if(!ok){old?.remove();return}
 const anchor=document.getElementById('split198')
 if(!old&&anchor)anchor.insertAdjacentHTML('afterend','<a href="dispatch.html?v=199" id="incident192" aria-label="장애관리" title="장애관리"><svg class="icon" viewBox="0 0 24 24"><path d="M4 17v-6a8 8 0 0 1 16 0v6M2 17h20v4H2zM12 7v4M12 14v.2"/></svg><span>장애관리</span></a>')
 if(here)document.getElementById('incident192')?.classList.add('active')
 }
 window.addEventListener('permissions192',e=>{
 refresh(e.detail.dispatchAllowed===true)
 window.cacheMenu204(e.detail.dispatchAllowed===true)
 if(!e.detail.dispatchAllowed)window.schedule203?.({})
 if(location.pathname.endsWith('/dispatch.html')&&(!e.detail.dispatchAllowed||(window.team192&&window.team192!==e.detail.dispatchTeam)))location.replace('index.html')
 })
 if(user.role==='admin'||typeof user.dispatchAllowed==='boolean')refresh(user.dispatchAllowed)
 if(user.role==='admin'||user.dispatchAllowed===true){
 const initial={chatRooms:[],chatCount:user.chatCount||0,initial204:true}
 window.chatBadge200?.(initial)
 window.schedule203?.(initial)
 }
 window.addEventListener('role199',e=>refresh(!!e.detail))
})

;const css194=document.createElement('style')
css194.textContent='@keyframes bell194{0%,40%,100%{transform:rotate(0)}8%,24%{transform:rotate(15deg)}16%,32%{transform:rotate(-15deg)}}#incident192.unread194 svg{animation:bell194 1.8s infinite}#incident192.unread194:after{content:"";position:absolute;right:0;top:0;width:11px;height:11px;background:#d9233d;border-radius:50%;border:2px solid white}@media(prefers-reduced-motion:reduce){#incident192.unread194 svg{animation:none}}#done194{position:fixed;bottom:18px;left:78px;z-index:100001;text-decoration:none;padding:13px 17px;background:#153758;color:white;border-radius:12px;box-shadow:0 6px 20px #20335636;font:600 13px sans-serif}'
document.head.append(css194)



function mountNotice198(nav){
 const asset=nav.querySelector('a[href*="list.html"]')
 if(!asset)return
 asset.insertAdjacentHTML('afterend','<div id="split198" role="separator" style="width:55%;flex:none;border-top:1px solid #c6d4e5;margin:4px auto"></div><a href="#notices" id="bell198" title="공지사항" aria-label="공지사항" style="position:relative"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10a7 7 0 0 1 14 0q0 5 2 7H3q2-2 2-7M10 20q2 2 4 0M12 2v1"/></svg><span>공지사항</span><b hidden style="position:absolute;right:-4px;top:-4px;border-radius:15px;padding:3px 5px;background:#e33b50;color:white;font:700 11px Arial"></b></a>')
 const bell=document.getElementById('bell198'),badge=bell.querySelector('b')
 const host=document.createElement('div');document.body.append(host)
 const root=host.attachShadow({mode:'closed'})
 root.innerHTML=`<style>
 *{box-sizing:border-box}dialog{font:14px/1.6 "Malgun Gothic",sans-serif;color:#162e4c;background:#f4f7fc;padding:0;border:0;border-radius:20px;width:min(580px,94vw);max-height:88dvh;box-shadow:0 24px 90px #10234250}dialog::backdrop{background:#0c24476b;backdrop-filter:blur(3px)}
 header,footer,.row{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}header{position:sticky;top:0;background:white;border-bottom:1px solid #dee7f4;padding:16px 22px;z-index:1}strong{font-size:19px}main{padding:20px}button,input,select,textarea{font:inherit;border:1px solid #dae4f0;background:white;color:inherit;border-radius:10px;padding:10px 14px}button{cursor:pointer;font-weight:700}button:hover{border-color:#487bde;background:#eaf3ff}button:disabled{opacity:.6}button.primary{background:#2359b7;color:white;border:0}small{font-size:12px;color:#637a98}article,.item{background:white;border:1px solid #dfe8f5;border-radius:14px;margin:10px 0;padding:17px;overflow-wrap:anywhere}.item{width:100%;text-align:left;display:block;margin:10px 0}.item div,h2{font-size:17px;margin:6px 0}em{font:700 12px sans-serif;color:#c13044;background:#fff0ed;padding:4px 8px;border-radius:7px}i{font:700 12px sans-serif;color:#2359b7}p{white-space:pre-wrap;line-height:1.85}label{display:block;font-weight:bold;margin:13px 0 5px}input:not([type=checkbox]),select,textarea{width:100%;font-weight:400;margin-top:5px}footer{margin-top:18px}img{max-width:100%}summary{cursor:pointer;font-weight:bold}#msg{color:#aa3443}
 </style><dialog><header><strong>공지사항</strong><button aria-label="닫기">닫기 ×</button></header><main></main></dialog>`
 const $=s=>root.querySelector(s),dialog=$('dialog'),main=$('main'),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const api=request=>window.api('notice198',{request})
 let ver=0
 $('header button').onclick=()=>dialog.close()
 dialog.onclose=()=>{ver++;main.replaceChildren()}
 window.closeNotice205=()=>{ver++;dialog.close();main.replaceChildren()}
 function show(html){if(bell.style.display==='none')return;main.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
 function fail(e){show('<article>'+esc(e.message)+'</article><button>목록으로</button>');$('main button').onclick=()=>list()}
 function count(x){if(!x)return;badge.hidden=!x.count;badge.textContent=x.count;bell.title='공지사항 · 미확인 '+x.count+'건'}
 window.news198=(x,account)=>{
 count(x);if(!x?.urgent||dialog.open)return
 const k='urgent198:'+account+':'+x.urgent
 if(sessionStorage.getItem(k))return
 sessionStorage.setItem(k,'1')
 show('<article><em>중요</em><h2>확인이 필요한 공지가 있습니다.</h2><button class="primary">공지 확인하기</button></article>')
 $('main button').onclick=()=>list()
 }
 async function list(note=''){
 const v=++ver;show('공지 불러오는 중…')
 try{
 let pending216=true
 window.preview216('news').then(p=>{
 if(!pending216||v!==ver||!p?.items?.length)return
 show('<small>최근 공지 · 최신 상태 확인 중</small>'+p.items.map(o=>'<button class="item"><small>'+esc(o.date)+'</small><b>'+esc(o.title)+'</b></button>').join(''))
 root.querySelectorAll('.item').forEach((b,i)=>b.onclick=()=>detail(p.items[i],window.currentUser?.role==='admin'))
 }).catch(()=>{})
 const r=await api({op:'list'}).finally(()=>{pending216=false});if(v!==ver)return
 count(r.bulletin)
 show(`<div class="row"><b>게시 중 ${r.items.length}건　·　미확인 ${r.bulletin.count}건</b>${r.admin?'<button class="primary" id="new">＋ 공지 작성</button>':''}</div><small>${esc(note)}</small>`+(r.items.map(o=>`<button class="item"><small>${o.urgent?'<em>중요</em> ':''}${esc(o.target)}　·　${esc(o.date)} ${o.file?' · 첨부 '+esc(o.file):''}</small><div>${esc(o.title)} ${o.read?'':'<i>● NEW</i>'}</div></button>`).join('')||'<article>게시 중인 공지가 없습니다.</article>'))
 if(r.admin)$('#new').onclick=()=>compose(r.teams233||['1팀','2팀','3팀'])
 root.querySelectorAll('.item').forEach((b,i)=>b.onclick=()=>detail(r.items[i],r.admin))
 }catch(e){if(v===ver)fail(e)}
 }
 async function detail(o,admin){
 const v=++ver;show('공지 열기…')
 try{
 const r=await api({op:'open',id:o.id});if(v!==ver)return
 count(r.bulletin)
 show(`<button id="back">‹ 목록</button><article><small>${esc(o.target)}　·　${esc(o.date)} ~ ${esc(o.until)}</small><h2>${esc(o.title)}</h2><p>${esc(r.body)}</p>${r.file?'<button id="file">첨부 열기 · '+esc(r.file)+'</button>':''}</article>`+(admin?`<article><details><summary>읽음 ${r.people.filter(x=>x.read).length} / ${r.people.length}명 · 대상자 확인</summary>${r.people.map(x=>`<div>${x.read?'읽음':'미확인'}　${esc(x.name)} · ${esc(x.email)}</div>`).join('')}</details></article><button id="stop">게시 종료</button>`:''))
 $('#back').onclick=()=>list()
 if(admin)$('#stop').onclick=async()=>{if(confirm('모든 대상에게 게시를 종료할까요?'))try{await api({op:'close',id:o.id});if(v===ver)list()}catch(e){fail(e)}}
 if(r.file)$('#file').onclick=async()=>{try{
 const f=await api({op:'file',id:o.id});if(v!==ver)return
 const el=document.createElement(f.file==='PDF'?'a':'img')
 if(f.file==='PDF'){el.href='data:application/pdf;base64,'+f.bytes;el.download='notice.pdf';el.textContent='PDF 저장';$('#file').replaceWith(el);el.click()}
 else{el.src='data:image/'+f.file.toLowerCase()+';base64,'+f.bytes;$('#file').replaceWith(el)}
 }catch(e){fail(e)}}
 }catch(e){if(v===ver)fail(e)}
 }
 function compose(targets233){
 const v=++ver
 show(`<form><div class="row"><label>게시 대상<select name="target"><option>전체</option>${targets233.map(t=>'<option>'+esc(t)+'</option>').join('')}<option>지원관리팀</option></select></label><label>게시 종료일 (한국 시간)<input type="date" name="until" required value="${new Date(Date.now()+7*86400000+32400000).toISOString().slice(0,10)}"></label></div><label><input type="checkbox" name="urgent"> 중요 공지 · 상단 고정 및 확인 안내</label><label>제목<input name="title" maxlength="90" required></label><label>내용<textarea name="body" rows="6" required maxlength="4000"></textarea></label><label>첨부 1개 · JPG, PNG, PDF (1MB 이하)<input type="file" accept="image/jpeg,image/png,application/pdf"></label><small>게시하면 대상자의 앱에 알림이 발송됩니다.</small><div id="msg"></div><footer><button type="button">취소</button><button class="primary">게시 및 알림 발송</button></footer></form>`)
 $('footer button').onclick=()=>list()
 $('form').onsubmit=async e=>{
 e.preventDefault()
 const q=Object.fromEntries(new FormData(e.target)),f=$('input[type=file]').files[0],b=$('footer .primary')
 b.disabled=true
 try{
 if(f){if(f.size>1048576||!f.size)throw Error('1MB 이하 파일을 선택하세요.')
 q.bytes=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=()=>no(Error('파일 읽기 실패'));reader.readAsDataURL(f)})}
 if(v!==ver)return
 const r=await api({...q,op:'post',urgent:!!q.urgent})
 if(v===ver)list('게시 완료 · '+r.push)
 }catch(e){if(v===ver){$('#msg').textContent=e.message;b.disabled=false}}
 }
 }
 bell.onclick=e=>{e.preventDefault();list()}
}



;(()=>{
 let dlg,btn
 window.closeChat200=()=>{if(location.pathname.endsWith('/workspace.html'))location.replace('index.html')}
 window.chatBadge200=r=>{
 if(!r.initial204)window.cacheMenu204(!!r.chatRooms,r.chatCount)

 if(!r.chatRooms){
 btn?.remove();btn=null;if(location.pathname.endsWith("/workspace.html"))window.closeChat200();return
 }
 if(!btn?.isConnected){
 const anchor=document.getElementById('bell198')
 if(!anchor)return
 anchor.insertAdjacentHTML('afterend','<a href="workspace.html" id="chat200" title="업무 채팅" aria-label="업무 채팅" style="position:relative"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3 6q0-3 3-3h12q3 0 3 3v10q0 3-3 3H9l-5 3v-4q-1-1-1-3zM8 9h8M8 13h5"/></svg><span>업무 채팅</span><b hidden style="position:absolute;right:-4px;top:-4px;border-radius:15px;padding:3px 5px;background:#e33b50;color:white;font:700 11px Arial"></b></a>')
 btn=document.getElementById('chat200')
 if(location.pathname.endsWith('/workspace.html'))btn.classList.add('active')
 }
 const badge=btn.querySelector('b')
 badge.hidden=!r.chatCount;badge.style.display=r.chatCount?'inline-flex':'none';badge.style.alignItems='center';badge.style.gap='2px'
 badge.innerHTML='<svg style="width:11px;height:11px;stroke:white;fill:none;stroke-width:2" viewBox="0 0 24 24"><path d="M5 10a7 7 0 0 1 14 0q0 5 2 7H3q2-2 2-7M10 20q2 2 4 0M12 2v1"/></svg>'
 badge.append(document.createTextNode(r.chatCount>99?'99+':String(r.chatCount)))
 btn.title='업무 채팅 · 미확인 '+r.chatCount+'건'
 }
 window.addEventListener('permissions192',e=>{if(!e.detail.dispatchAllowed)window.chatBadge200({})})
 
})()



;(()=>{
 const here=location.pathname.endsWith('/calendar.html')
 window.schedule203=r=>{
 let link=document.getElementById('schedule203')
 if(!r.chatRooms){link?.remove();document.getElementById('reminder203')?.remove();if(here)location.replace('index.html');return}
 const a=document.getElementById('bell198')
 if(!link&&a){
 a.insertAdjacentHTML('afterend','<a id="schedule203" href="calendar.html" title="일정 캘린더" aria-label="일정 캘린더"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18M8 15l3 3 5-5"/></svg><span>일정</span></a>')
 link=document.getElementById('schedule203');if(here)link.classList.add('active')
 }
 if(r.initial204)return
 const events=r.calendarAlerts||[],key='cal203:'+r.account+':',ids=new Set(events.map(x=>x.id))
 let zone=document.getElementById('reminder203')
 if(zone)for(const row of [...zone.children])if(!ids.has(row.dataset.event))row.remove()
 for(const e of events){
 const path='calendar.html?day='+encodeURIComponent(e.day),text=e.lead?'내일 일정이 있습니다.':'오늘 일정이 있습니다.'
 if(localStorage.getItem(key+e.id))continue
 localStorage.setItem(key+e.id,'1')
 if(!zone){zone=document.createElement('div');zone.id='reminder203';zone.style.cssText='position:fixed;right:18px;top:18px;z-index:2147483646;max-height:55vh;overflow:auto;width:min(338px,80vw)';document.body.append(zone)}
 const row=document.createElement('div');row.dataset.event=e.id
 row.style.cssText='background:#16355e;color:white;padding:16px;margin-bottom:6px;display:flex;align-items:center;border-radius:15px;gap:10px;box-shadow:0 6px 16px #213c622b'
 const b=document.createElement('a');b.href=path;b.style.cssText='flex:1;font:600 14px system-ui;color:white;text-decoration:none';b.textContent='일정 알림 · '+text+'  ›'
 const x=document.createElement('button');x.textContent='×';x.style.cssText='border:0;background:none;color:white;font:20px system-ui;cursor:pointer';x.onclick=()=>row.remove();row.append(b,x);zone.append(row)
 if(window.Notification&&Notification.permission==='granted')try{
 const n=new Notification('일정 알림',{body:text,tag:e.id});n.onclick=()=>{window.focus();location.href=path;n.close()}
 }catch{}
 }
 }
})()

