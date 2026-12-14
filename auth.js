let credential='';
let resolveLogin;
window.authReady=new Promise(r=>resolveLogin=r);
window.api=async(action,values={})=>{
 const res=await fetch(APP_CONFIG.apiUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...values,action,token:credential})});
 const data=await res.json();if(data.error)throw Error(data.error);return data;
};
window.addEventListener('DOMContentLoaded',()=>{
 const cover=document.createElement('div');cover.style.cssText='position:fixed;inset:0;z-index:99999;background:#101b2d;color:white;display:grid;place-content:center;gap:20px;text-align:center';
 cover.innerHTML='<h2>CCTV 관리 시스템</h2><p>승인된 Google 계정으로 로그인하세요.</p><div id="google-login"></div><p id="auth-error"></p>';document.body.append(cover);
 const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';
 script.onload=()=>{google.accounts.id.initialize({client_id:APP_CONFIG.clientId,callback:async result=>{try{credential=result.credential;const user=await api('login');window.currentUser=user;cover.remove();resolveLogin(user);}catch(e){document.getElementById('auth-error').textContent=e.message;}}});google.accounts.id.renderButton(document.getElementById('google-login'),{theme:'outline',size:'large'});};
 script.onerror=()=>document.getElementById('auth-error').textContent='Google 로그인 연결 실패. 새로고침하세요.';document.head.append(script);
});
