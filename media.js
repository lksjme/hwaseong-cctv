(()=>{
'use strict';
const $=id=>document.getElementById(id);
const records=new Map();
let enabled=false,indexPromise;
function index(force=false){
 if(!force&&indexPromise)return indexPromise;
 return indexPromise=api('mediaIndex').then(data=>{
  records.clear();for(const [id,photo,pin] of data.items)records.set(id,{photo,pin});
  enabled=data.enabled;return records;
 }).catch(e=>{indexPromise=null;throw e});
}
function rec(id){return records.get(id)||{photo:'',pin:null}}
async function prepare(file){
 if(!file||!(/\.(jpe?g|png|webp)$/i.test(file.name))||file.size>20*1024*1024)throw Error('20MB 이하 JPG, PNG, WebP 사진만 지원합니다.');
 const img=await createImageBitmap(file,{imageOrientation:'from-image'});
 try{
  function resize(size,max){
   const canvas=document.createElement('canvas'),r=Math.min(1,size/Math.max(img.width,img.height));
   canvas.width=Math.max(1,Math.round(img.width*r));canvas.height=Math.max(1,Math.round(img.height*r));
   const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   for(const q of [.85,.72,.55,.4]){
    const data=canvas.toDataURL('image/jpeg',q).split(',')[1];
    if(data.length<=max)return data;
   }
   throw Error('압축 후에도 사진이 큽니다. 작은 파일을 선택하세요.');
  }
  return {small:resize(480,360000),large:resize(1600,2350000)};
 }finally{img.close()}
}
async function upload(id,file,previous){
 const payload=await prepare(file);
 const updated=await api('photoWrite',{id,previous,...payload});records.set(id,updated);return payload.small;
}
function plan(files,ids,replace){
 const names=files.map(f=>f.name.replace(/\.[^.]+$/,'').trim()),cnt=new Map();
 for(const n of names)cnt.set(n,(cnt.get(n)||0)+1);
 return files.map((file,i)=>{
 const id=names[i],previous=rec(id).photo;
 const why=!/\.(jpe?g|png|webp)$/i.test(file.name)||file.size>20971520?'형식·용량 확인':cnt.get(id)>1?'파일명 중복':ids.get(id)!==1?'대표번호 불일치 또는 중복':previous&&!replace?'기존 사진 유지':'';
 return {file,id,previous,why};
 });
}
function settings(){
 const msg=$('photoMessage'),files=$('photoFiles'),replace=$('photoReplace'),preview=$('photoPlan'),start=$('photoStart'),connect=$('photoConnect'),input=$('photoFolder'),stop=$('photoStop');
 let ids=null,batch=[],stopFlag=false;
 function status(data){
  enabled=data.enabled;input.value=data.folder||'';input.disabled=connect.disabled=!data.driver;
  files.disabled=replace.disabled=!enabled;
  msg.textContent=!data.driver?'미연결 · 사진을 사용할 때 공용 계정의 Apps Script에 PhotoDrive.gs를 추가하세요.':enabled?'연결됨 · 개소 대표 관리번호와 파일명이 같은 사진만 등록됩니다.':'전용 폴더를 연결한 뒤 등록할 수 있습니다.';
 }
 connect.onclick=async()=>{
  const folder=input.value.trim().match(/\/folders\/([\w-]+)/)?.[1]||input.value.trim();
  if(!folder||!confirm('사진 전용 폴더를 연결할까요? 폴더를 바꾸면 이전 사진은 자동으로 옮겨지지 않습니다.'))return;
  connect.disabled=true;
  try{status(await api('photoConnect',{folder}));files.value='';batch=[];start.disabled=true;preview.textContent='';indexPromise=null}
  catch(e){msg.textContent=e.message}finally{connect.disabled=false}
 };
 async function compare(){
  start.disabled=true;batch=[];
  if(!files.files.length){preview.textContent='';return}
  files.disabled=replace.disabled=connect.disabled=true;
  preview.textContent='대표 관리번호 확인 중…';
  try{
   const [data]=await Promise.all([api('assets'),index(true)]);
   ids=new Map();const c=data[0].indexOf('개소수'),k=data[0].indexOf('관리번호');
   for(const row of data.slice(1))if(Number(row[c])>0){const v=String(row[k]??'').trim();if(v)ids.set(v,(ids.get(v)||0)+1)}
   const list=plan(Array.from(files.files),ids,replace.checked);batch=list.filter(r=>!r.why);
   preview.textContent='등록 대상 '+batch.length+'장 · 제외 '+(list.length-batch.length)+'장\n'+list.map(r=>r.file.name+'  ·  '+(r.why||(r.previous?'교체':'신규'))).join('\n');
   start.disabled=!batch.length;
  }catch(e){preview.textContent=e.message}finally{files.disabled=replace.disabled=connect.disabled=false}
 }
 files.onchange=replace.onchange=compare;
 stop.onclick=()=>{stopFlag=true;stop.disabled=true};
 start.onclick=async()=>{
  if(!batch.length||!confirm(batch.length+'장 등록을 시작할까요? 교체 전 파일은 Drive에 보관됩니다.'))return;
  stopFlag=false;stop.hidden=stop.disabled=false;start.disabled=files.disabled=replace.disabled=connect.disabled=true;
  let count=0;const errors=[];
  for(const row of batch){
   if(stopFlag)break;
   preview.textContent='처리 중 '+(count+errors.length+1)+' / '+batch.length+' · '+row.file.name;
   try{await upload(row.id,row.file,row.previous);count++}catch(e){errors.push(row.file.name+' · '+e.message)}
  }
  preview.textContent='등록 '+count+'장 · 실패 '+errors.length+'장 · 미처리 '+(batch.length-count-errors.length)+'장\n'+errors.join('\n');
  stop.hidden=true;batch=[];files.value='';files.disabled=replace.disabled=connect.disabled=false;
 };
 $('tab-photos').addEventListener('click',async()=>{
  if(!stop.hidden||files.files.length)return;
  try{status(await api('photoStatus'))}catch(e){msg.textContent=e.message}
 });
}
function popup(){
 const parent=document.querySelector('.facility-rv-wrap'),heading=document.querySelector('.facility-rv-heading');
 const admin=currentUser.role==='admin';
 const btn=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;heading.append(b);return b};
 const expand=$('facility-rv-expand');heading.replaceChildren();
 const photo=document.createElement('img');photo.alt='현장사진';photo.hidden=true;parent.append(photo);
 let busy=false;
 const menu=document.createElement('div');menu.hidden=true;
 menu.style.cssText='position:absolute;right:0;top:calc(100% + 5px);display:grid;gap:4px;padding:6px;background:white;border:1px solid #dbe5f4;border-radius:12px;box-shadow:0 5px 20px #173b6626;z-index:120';
 const tab=btn('현장사진',()=>{
  hideMenu();if(!facilityItem||busy)return;
  if(admin&&!rec(facilityItem.mgmtId).photo){selectFile();return}
  display(true);
 }),road=btn('로드뷰',()=>display(false));
 const pin=btn('',()=>{
  if(!facilityItem)return;
  if(!rec(facilityItem.mgmtId).pin)return pinView(false);
  toggleMenu(false);
 });
 const reset=btn('현재 시점으로 변경',()=>{hideMenu();pinView(false)}),unpin=btn('고정 해제',()=>{hideMenu();pinView(true)});
 const more=btn('•••',()=>toggleMenu(true));more.title='사진 관리';more.setAttribute('aria-label',more.title);
 function hideMenu(){menu.style.display='none';menu.hidden=true;pin.setAttribute('aria-expanded','false');more.setAttribute('aria-expanded','false')}
 function toggleMenu(isPhoto){
  if(!menu.hidden)return hideMenu();
  reset.hidden=unpin.hidden=isPhoto;add.hidden=remove.hidden=!isPhoto;
  menu.style.display='grid';menu.hidden=false;(isPhoto?more:pin).setAttribute('aria-expanded','true');
 }
 document.addEventListener('pointerdown',e=>{if(!heading.contains(e.target))hideMenu()});
 document.addEventListener('keydown',e=>{if(!menu.hidden&&e.key==='Escape'){e.preventDefault();hideMenu()}},true);
 function selectFile(){
  if(!enabled)return alert('환경설정 → 현장사진에서 저장 폴더를 먼저 연결하세요.');
  choose.click();
 }
 const choose=document.createElement('input');choose.type='file';choose.accept='.jpg,.jpeg,.webp,.png';choose.hidden=true;parent.append(choose);
 const add=btn('사진 교체',()=>{hideMenu();selectFile()});
 const remove=btn('사진 삭제',async()=>{
  hideMenu();
  const it=facilityItem;if(!it)return;const id=it.mgmtId,previous=rec(id).photo;
  if(!confirm(id+' 지도와 자산에서 함께 사용하는 현장사진과 썸네일을 Drive 휴지통으로 옮길까요?'))return;
  try{const result=await api('photoDelete228',{id,previous});records.set(id,result);if(it===facilityItem)openFacility(it)}catch(e){alert(e.message)}
 });
 const full=btn('크게 보기 ↗',async()=>{
  if(!facilityItem)return;const id=facilityItem.mgmtId,v=facilityVersion,version=rec(id).photo;
  full.disabled=true;
  try{
   const result=await api('photoRead',{id,version,large:true});
   if(v!==facilityVersion||!chosen||version!==rec(id).photo)return;
   const dlg=document.createElement('dialog');dlg.style.cssText='padding:10px;border:0;border-radius:15px;background:white;max-width:96vw;max-height:94vh';
   const close=document.createElement('button');close.textContent='닫기 ×';close.style.cssText='display:block;margin:0 0 8px auto;border:none;padding:8px 16px;border-radius:8px;cursor:pointer';close.onclick=()=>dlg.close();
   const big=new Image();big.src='data:image/jpeg;base64,'+result.jpeg;big.style.cssText='display:block;max-width:90vw;max-height:80vh;object-fit:contain';big.alt=id+' 현장사진';
   dlg.append(close,big);document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();
  }catch(e){alert(e.message)}finally{full.disabled=false}
 });
 menu.append(reset,unpin,add,remove);
 heading.append(expand,menu);
 for(const b of [reset,unpin,add,remove])b.style.cssText='font:600 12px "Malgun Gothic";color:#284569;padding:10px 14px;background:#f3f7fc;border-radius:7px;white-space:nowrap;text-align:left';
 for(const b of [expand,full]){
  b.title='크게 보기';b.setAttribute('aria-label',b.title);
  b.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
 }

 let chosen=false,loaded=false,selectVersion=0;
 const hint=document.createElement('div');hint.style.cssText='position:absolute;inset:0;z-index:12;background:#f2f6fc;color:#506787;text-align:center;padding:50px 12px;font-size:13px';hint.hidden=true;parent.append(hint);
 photo.style.cssText='position:absolute;inset:0;z-index:10;width:100%;height:100%;object-fit:contain;background:#e8eff7';
 heading.style.cssText='position:relative;display:flex;flex-wrap:nowrap;align-items:center;gap:5px;justify-content:flex-start;z-index:100';
 const hiddenRule=document.createElement('style');hiddenRule.textContent='.facility-rv-heading [hidden],.facility-rv-wrap [hidden]{display:none!important}';document.head.append(hiddenRule); function controls(){
  hideMenu();
  const info=rec(facilityItem?.mgmtId);
  for(const b of [tab,road,pin,more,full,expand]){
   b.style.cssText='height:28px;display:inline-flex;justify-content:center;align-items:center;font:600 12px "Malgun Gothic";padding:0 7px;border-radius:6px;background:#eff5fd;color:#356094;white-space:nowrap;cursor:pointer';
   if(b!==tab&&b!==road)b.style.cssText+=';width:31px;padding:0;flex:none';
  }
  tab.setAttribute('aria-pressed',String(chosen));road.setAttribute('aria-pressed',String(!chosen));
  (chosen?tab:road).style.background='#196ce0';(chosen?tab:road).style.color='#fff';
  pin.title=info.pin?'고정 시점 변경 또는 해제':'현재 로드뷰 시점 고정';
  pin.setAttribute('aria-label',pin.title);pin.setAttribute('aria-pressed',String(!!info.pin));
  pin.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="'+(info.pin?'currentColor':'none')+'"><path d="M14 3l7 7-2 1-4 4-1 4-9-9 4-1 4-4zM10 14l-7 7"/></svg>';
  if(info.pin){pin.style.color='#1261d8';pin.style.background='#dceaff'}
  pin.hidden=!admin||chosen;more.hidden=!admin||!chosen||!info.photo;
  full.hidden=!chosen||!loaded;expand.hidden=chosen;
  if(!pin.hidden)pin.style.marginLeft='auto';
  else if(!more.hidden)more.style.marginLeft='auto';
  else{full.style.marginLeft='auto';expand.style.marginLeft='auto'}
 }
 async function display(value){
  if(!facilityItem)return;
  const id=facilityItem.mgmtId,version=rec(id).photo,seq=++selectVersion,v=facilityVersion;
  chosen=value;hint.hidden=true;photo.hidden=!value||!loaded;controls();
  if(!value){facilityRoadview?.relayout();return}
  if(loaded)return;
  hint.hidden=false;hint.textContent=version?'현장사진을 불러오는 중…':'등록된 현장사진이 없습니다.';
  if(!version)return;
  try{
   const result=await api('photoRead',{id,version});
   if(v!==facilityVersion||seq!==selectVersion)return;
   photo.src='data:image/jpeg;base64,'+result.jpeg;loaded=true;photo.hidden=false;hint.hidden=true;controls();
  }catch(e){if(v===facilityVersion&&seq===selectVersion)hint.textContent='사진 조회 실패 · 로드뷰를 선택하거나 다시 시도하세요.'}
 }
 choose.onchange=async()=>{
  const it=facilityItem,f=choose.files[0];choose.value='';if(!it||!f)return;
  const id=it.mgmtId,previous=rec(id).photo;
  if(previous&&!confirm(id+' 현장사진을 교체할까요?'))return;
  busy=true;tab.disabled=more.disabled=true;tab.textContent='등록 중';
  try{
   const jpeg=await upload(id,f,previous);
   if(it===facilityItem){photo.src='data:image/jpeg;base64,'+jpeg;loaded=true;display(true)}
  }catch(e){alert(e.message)}finally{busy=false;tab.disabled=more.disabled=false;tab.textContent='현장사진'}
 };
 async function pinView(clear){
  const it=facilityItem;if(!it)return;
  const id=it.mgmtId;
  try{
   if(!clear&&(!facilityPano||!facilityRoadview?.getPanoId()))throw Error('로드뷰가 표시된 뒤 시도하세요.');
   let value=null;
   if(!clear){const p=facilityRoadview.getPosition(),v=facilityRoadview.getViewpoint();value={id:Number(facilityRoadview.getPanoId()),lat:p.getLat(),lng:p.getLng(),pan:v.pan,tilt:v.tilt,zoom:v.zoom}}
   if(!confirm(id+(clear?' 고정 시점을 해제할까요?':' 현재 로드뷰 위치와 방향을 고정할까요?')))return;
   const result=await api('roadPin',{id,pin:value});records.set(id,result);
   if(it===facilityItem){controls();if(clear)openFacility(it);else alert('로드뷰 시점을 저장했습니다.')}
  }catch(e){alert(e.message)}
 }
 return async(item,version)=>{
  loaded=false;photo.removeAttribute('src');display(false);const before=selectVersion;tab.disabled=pin.disabled=more.disabled=true;
  expand.disabled=true;facilityPano=null;$('facility-roadview').style.visibility='hidden';$('facility-rv-status').hidden=false;$('facility-rv-status').textContent='주변 로드뷰를 찾는 중…';
  let info;
  try{await index();info=rec(item.mgmtId)}catch{info={};}
  if(version!==facilityVersion)return;
  controls();tab.disabled=more.disabled=busy;pin.disabled=!indexPromise;
  if((before===selectVersion&&info.photo&&enabled)||chosen)display(true);
  loadFacilityRoadview(item,version,info.pin);
 };
}
window.media40={popup,index,plan};
window.authReady.then(u=>{if($('photoMessage')&&u.role==='admin')settings()});
})();

