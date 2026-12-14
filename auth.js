(()=>{
'use strict';
const key='hwaseong.session:'+new URL('.',location.href).pathname+':'+APP_CONFIG.clientId;
let token='',resolve,active=false,timer;
window.authReady=new Promise(r=>resolve=r);
function read(){try{return sessionStorage.getItem(key)||''}catch{return ''}}
const prefsKey=key+':light36';
const metaKey=key+':ui';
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
function clear(){try{sessionStorage.removeItem(prefsKey);sessionStorage.removeItem(metaKey);sessionStorage.removeItem(key)}catch{}}
function expires(t){
 try{const value=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
 const exp=Number(JSON.parse(atob(value.padEnd(Math.ceil(value.length/4)*4,'='))).exp);
 return Number.isFinite(exp)?exp*1000:0}catch{return 0}
}
function exit(){document.head.append(shield);active=false;clearTimeout(timer);token='';clear();window.currentUser=null;location.reload()}
window.api=async(action,values={})=>{
 if(!token||expires(token)<=Date.now()){if(active)exit();throw Error('로그인 시간이 만료되었습니다.')}
 const assets=action==='assets'||action==='assets37';
 if(assets&&typeof DecompressionStream==='function'){
 const fresh=performance.getEntriesByType('navigation')[0]?.type==='reload';
 values={...values,pack38:true,fresh};
 }
 const res=await fetch(APP_CONFIG.apiUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...values,action,token})});
 if(!res.ok)throw Error('서버 연결 실패 ('+res.status+')');
 const data=await res.json();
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
};
window.addEventListener('pageshow',e=>{if(e.persisted&&((active&&(read()!==token||expires(token)<=Date.now()))||(!active&&read()))){document.head.append(shield);location.reload()}});
function memberPanel(nav,count){
 const icon=document.createElement('button');
 icon.type='button';icon.title='회원관리';icon.setAttribute('aria-label','회원관리');
 icon.style.cssText='flex:none;position:relative;width:38px;height:38px;padding:8px;display:grid;place-items:center;color:#2269cd;background:#edf5ff;border:0;border-radius:12px;cursor:pointer';
 icon.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3.4"/><path d="M2 20v-2a7 5 0 0 1 14 0v2M16 5a3 3 0 0 1 0 6m2 3q4 1 4 6"/></svg><b style="position:absolute;right:-3px;top:-5px;background:#e53552;color:white;border-radius:14px;font:bold 11px/18px sans-serif;min-width:18px"></b>';
 nav.append(icon);const fit=()=>{nav.style.overflowY=nav.scrollHeight>nav.clientHeight+1?'auto':'visible'};window.addEventListener('resize',fit);requestAnimationFrame(fit);
 const badge=icon.querySelector('b');
 function update(n){try{if(read()===token)sessionStorage.setItem(metaKey,JSON.stringify({role:'admin',pending:n}))}catch{}badge.hidden=!n;badge.textContent=n>99?'99+':n;icon.title='회원관리 · 승인 대기 '+n+'명'}
 update(count);
 const dialog=document.createElement('dialog');
 dialog.id='hc-members';dialog.setAttribute('aria-label','회원관리');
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
 </style><section><div class="line"><strong>회원관리</strong><button>새로고침</button><button aria-label="닫기">✕</button></div>
 <div class="line" style="margin-top:16px"><input type="search" placeholder="이름 또는 이메일 검색" aria-label="회원 검색"><select aria-label="상태 필터"><option value="">전체 상태</option></select></div><output aria-live="polite"></output></section><div class="users"></div>`;
 document.body.append(dialog);
 const [refresh,close]=dialog.querySelectorAll('button'),find=s=>dialog.querySelector(s);
 const filter=find('select'),search=find('input'),list=find('.users'),note=find('output');
 const labels={pending:'승인 대기',approved:'승인 완료',blocked:'차단',rejected:'거절',admin:'관리자'};
 for(const [k,v] of Object.entries(labels))filter.add(new Option(v,k));
 let users=[],busy=false;
 function render(){
 list.replaceChildren();
 const q=search.value.trim().toLowerCase();
 const matches=users.filter(u=>(!filter.value||filter.value===u.status)&&(u.name+' '+u.email).toLowerCase().includes(q));
 note.textContent='승인 대기 '+users.filter(u=>u.status==='pending').length+'명  ·  검색 결과 '+matches.length+'명';
 for(const u of matches){
 const row=document.createElement('article');row.className='line';
 const name=document.createElement('div');name.style.cssText='flex:1;min-width:140px;overflow-wrap:anywhere;font-weight:600';
 name.textContent=u.name||'일반 사용자';
 const mail=document.createElement('small');mail.textContent=u.email;name.append(mail);
 const state=document.createElement('span');state.textContent=labels[u.status]||'확인 필요';
 state.style.cssText='font-size:12px;margin-right:6px;color:'+({admin:'#285db0',approved:'#008462',pending:'#a85a00'}[u.status]||'#af364c');
 row.append(name,state);
 function action(title,status){
 const b=document.createElement('button');b.textContent=title;b.className=status==='approved'?'primary':'danger';
 b.onclick=()=>{if(!busy&&confirm(u.email+' 계정을 '+title+' 처리할까요?'))load({email:u.email,previous:u.status,status})};
 row.append(b);
 }
 if(u.status==='pending'){action('승인','approved');action('거절','rejected')}
 if(u.status==='approved')action('차단','blocked');
 if(['blocked','rejected'].includes(u.status))action('재승인','approved');
 list.append(row);
 }
 }
 async function load(change){
 if(busy)return;
 busy=true;refresh.disabled=filter.disabled=search.disabled=true;
 note.textContent='처리 중…';list.replaceChildren();users=[];
 try{
 const data=await window.api(change?'changeMember':'members',change);
 users=data.users.sort((a,b)=>Number(b.status==='pending')-Number(a.status==='pending'));
 update(data.pending);render();
 }catch(e){note.textContent=e.message+' · 새로고침해 주세요.'}
 finally{busy=false;refresh.disabled=filter.disabled=search.disabled=false}
 }
 icon.onclick=()=>{filter.value=search.value='';dialog.showModal();load()};
 close.onclick=()=>dialog.close();refresh.onclick=()=>load();filter.onchange=search.oninput=render;
 setInterval(async()=>{if(active&&!document.hidden&&!dialog.open&&!busy)try{const r=await window.api('login');if(r.role!=='admin')exit();else update(r.pending)}catch{}},120000);
}


window.addEventListener('DOMContentLoaded',async()=>{
 const cover=document.createElement('dialog');
 cover.style.cssText='position:fixed;inset:0;margin:0;border:none;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;z-index:99999;background:#101b2d;color:white;display:grid;place-content:center;gap:20px;text-align:center';
 cover.innerHTML='<h2>CCTV 관리 시스템</h2><p id="login-status">승인된 Google 계정으로 로그인하세요.</p><div id="google-login"></div><p id="auth-error" role="alert"></p>';
 function lock(){
 if(cover.open)return;
 document.body.append(cover);
 cover.oncancel=e=>e.preventDefault();
 cover.showModal();shield.remove();
 }
 const status=cover.querySelector('#login-status'),error=cover.querySelector('#auth-error');
 async function login(t,cached){
 token=t;
 const user=cached||await window.api('login');
 const notice={pending:'승인 요청이 접수되었습니다. 관리자 승인 후 다시 로그인해 주세요.',blocked:'접근이 차단된 계정입니다. 관리자에게 문의하세요.',rejected:'승인 요청이 거절되었습니다. 관리자에게 문의하세요.'};
 if(Object.hasOwn(notice,user?.role))throw Error(notice[user.role]);
 if(!['admin','success'].includes(user?.role))throw Error('로그인 응답을 확인하세요.');
 if(!cached)try{
 sessionStorage.removeItem(metaKey);
 sessionStorage.setItem(key,t);
 sessionStorage.setItem(metaKey,JSON.stringify({role:user.role,pending:user.pending}));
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
 active=true;window.currentUser=user;if(cover.open)cover.close();cover.remove();shield.remove();resolve(user);
 timer=setTimeout(exit,Math.max(0,expires(t)-Date.now()));
 const nav=document.querySelector('.app-rail, .rail');
 if(user.role==='success'){
 const edit=document.querySelector('#editBtn');if(edit)edit.style.setProperty('display','none','important');
 }
 if(nav&&user.role==='admin'&&typeof user.pending==='number')memberPanel(nav,user.pending);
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
 try{if((await window.api('login')).role!=='success')exit()}catch{if(active)exit()}finally{checking=false}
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
 error.textContent='';try{await login(result.credential)}catch(e){token='';clear();error.textContent=e.message}
 }});
 google.accounts.id.renderButton(cover.querySelector('#google-login'),{theme:'outline',size:'large'});
 };
 script.onerror=()=>error.textContent='Google 로그인 연결 실패. 새로고침하세요.';
 document.head.append(script);
});
})();
