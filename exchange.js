(()=>{
'use strict';
const $=id=>document.getElementById(id),dlg=$('exModal'),body=$('exContent');
let busy=false,admin=false,lib;
const show=(title,txt='')=>{$('xlsTitle').textContent=title;body.replaceChildren();if(txt)line(txt);if(!dlg.open)dlg.showModal()};
function line(txt,parent=body){const p=document.createElement('p');p.textContent=txt;parent.append(p);return p}
function button(text,fn,parent=body,primary=true){const b=document.createElement('button');b.textContent=text;if(primary)b.className='primary';b.onclick=()=>task(fn);parent.append(b)}
async function task(fn){
 if(busy)return;busy=true;$('exClose').disabled=true;
 try{await fn()}catch(e){show('처리 확인',e.message||String(e))}
 finally{busy=false;$('exClose').disabled=false}
}
$('exClose').onclick=()=>dlg.close();
dlg.oncancel=e=>{if(busy)e.preventDefault()};
async function excel(){
 if(!window.ExcelJS){
 if(!lib)lib=new Promise((ok,fail)=>{const script=document.createElement('script');script.src='exceljs.min.js?v=37';script.onload=ok;script.onerror=()=>{lib=null;fail(Error('exceljs.min.js 파일이 없습니다.'))};document.head.append(script)});
 await lib;
 }
 return new window.ExcelJS.Workbook();
}
function maskNow(){
 if(!filteredRows.length)throw Error('검색 결과가 없습니다.');
 if(!$('detailSearch').disabled||norm($('searchInput').value)!==appliedQuery)throw Error('검색 또는 조건 적용을 먼저 눌러 목록에 반영하세요.');
 const set=new Set(filteredRows);return allRows.map(r=>set.has(r)?'1':'0').join('');
}
async function download(mask){
 show('엑셀 생성 중','창을 닫지 마세요.');
 const full=mask===null;
 if(admin)await api('adminExport');
 const wb=await excel(),ws=wb.addWorksheet(full?'생활방범':'검색결과',{views:[{state:'frozen',xSplit:4,ySplit:1}]});
 const names=full?headers:['개소 대표번호','개소 내 검색 일치 대수',...headers];
 ws.addRow(names);
 if(full){for(const r of allRows)ws.addRow(r)}
 else{
 const included=new Set(allRows.filter((r,i)=>mask[i]==='1'));
 for(const g of groups){
 const rows=g.rows.filter(r=>included.has(r));
 for(const r of rows)ws.addRow([cell(g.head,'관리번호'),rows.length,...r.map((v,i)=>['행정동','구','통신망','동/서'].includes(headers[i])?filterValue(r,g,String(i)):v)]);
 }
 }
 ws.getRow(1).height=25;ws.getRow(1).eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF1959A5'}};c.alignment={vertical:'middle',horizontal:'center'}});
 names.forEach((name,i)=>{ws.getColumn(i+1).width=Math.max(15,names[i].length*2.5+4,names[i]==='개소명'?38:0)});
 ws.autoFilter={from:{row:1,column:1},to:{row:ws.rowCount,column:names.length}};
 const buffer=await wb.xlsx.writeBuffer();
 const url=URL.createObjectURL(new Blob([buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
 const name='CCTV_'+(full?'전체원본':'검색결과')+'_'+new Date().toISOString().slice(0,10)+'.xlsx';
 function save(){const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove()}
 show('엑셀 준비 완료',name+' · 헤더 제외 '+(ws.rowCount-1).toLocaleString()+'행\n아래 파일 저장을 누르면 다운로드가 시작됩니다.');
 button('파일 저장',()=>{save();dlg.close()});dlg.addEventListener('close',()=>setTimeout(()=>URL.revokeObjectURL(url),3000),{once:true});
}
async function upload(f){
 show('전체 자료 비교 중','원본은 아직 변경되지 않았습니다.');
 if(!/\.xlsx$/i.test(f.name)||f.size>20*1024**2)throw Error('20MB 이하의 .xlsx 파일을 선택하세요.');
 const wb=await excel();await wb.xlsx.load(await f.arrayBuffer());
 const ws=wb.getWorksheet('생활방범')||(wb.worksheets.length===1?wb.worksheets[0]:null);
 if(!ws||ws.name==='검색결과'||ws.rowCount>35001)throw Error('전체 원본의 생활방범 시트를 선택하세요. 검색결과 파일은 사용할 수 없습니다.');
 const file=[];
 ws.eachRow((row,n)=>{
 const cells=Array(headers.length).fill('');
 row.eachCell((c,j)=>{
 let v=c.value;
 if(v==null||v==='')return;
 if(j>headers.length)throw Error(n+'행 · 양식 밖의 값이 있습니다.');
 if(v instanceof Date)v=v.toISOString().slice(0,10);
 if(v&&v.richText)v=v.richText.map(x=>x.text).join('');
 if(typeof v==='object'||typeof v==='string'&&/^\s*=/.test(v))throw Error(c.address+' · 수식이나 특수 셀은 값으로 붙여넣어 주세요.');
 cells[j-1]=v;
 });
 if(cells.some(v=>String(v).trim()))file.push(cells);
 });
 if(!file.length)throw Error('빈 파일입니다.');
 file[0]=file[0].map(x=>String(x).replace(/\s/g,'').replace(/^10진수(위도|경도)$/,'$1'));
 const result=await api('previewUpload',{file});
 const {added,changed,kept,coords,missing,missingIds,examples,stamp}=result;
 show('엑셀 비교 결과','신규 '+added+'대  ·  변경 '+changed+'대  ·  동일 '+kept+'대  ·  누락 '+missing+'대\n기존 좌표 유지 '+coords+'대 · 기존 카메라의 엑셀 좌표 변경은 반영하지 않습니다.');
 if(examples.length)line('변경 예시 (최대 15건)\n'+examples.join('\n'));
 if(missing)return line('누락된 관리번호가 있어 반영을 중단했습니다. '+missingIds.join(', '));
 if(!added&&!changed)return line('반영할 변경사항이 없습니다.');
 line('반영 전 같은 문서에 백업 탭을 만듭니다. 작업 중 시트를 직접 편집하지 마세요.');
 button('백업 후 변경사항 반영',async()=>{
 if(!confirm('신규 '+added+'대, 변경 '+changed+'대를 원본에 반영할까요?'))return;
 show('반영 중','완료될 때까지 창을 닫지 마세요.');
 try{
 const r=await api('commitUpload',{file,stamp});
 show('반영 완료','백업 탭 · '+r.backup+'\n새 자료를 불러오기 위해 페이지를 새로고침합니다.');
 }catch(e){show('저장 상태 확인',e.message+'\n다시 반영하기 전에 원본과 백업 탭을 확인하세요.')}
 dlg.addEventListener('close',()=>location.reload(),{once:true});
 button('새로고침',()=>dlg.close());
 });
}
function ask(){
 const mask=maskNow();
 show('자료 다운로드 요청',$('resultCount').textContent+' · 현재 조건에 맞는 전체 페이지의 카메라 행을 요청합니다.');
 const reason=document.createElement('textarea');reason.maxLength=200;reason.placeholder='자료 이용 사유 (필수)';body.append(reason);
 button('승인 요청',async()=>{
 const why=reason.value.trim();if(!why){reason.focus();return}
 show('신청 중');await api('askExport',{mask,why,rev:window.revision37});show('신청 완료','승인 후 내 요청에서 24시간 동안 다운로드할 수 있습니다.');
 });
}
async function requests(){
 show('요청 조회 중');const {rows}=await api('requests');
 show(admin?'자료 반출 관리':'내 요청',rows.length?'':'신청 내역이 없습니다.');
 for(const r of rows){
 const a=document.createElement('article');body.append(a);
 const title=document.createElement('strong');title.textContent=r.state+' · '+r.email;a.append(title);
 line(new Date(r.date).toLocaleString('ko-KR')+'\n'+r.scope+'\n사유 · '+r.why,a);
 if(admin&&r.state==='대기')for(const decision of ['승인','거절'])button(decision,async()=>{
 if(!confirm(r.email+' · '+r.scope+'\n'+decision+' 처리할까요?'+(decision==='승인'?' 승인 안내 메일을 발송합니다.':'')))return;
 const result=await api('decideExport',{id:r.id,decision});await requests();
 if(decision==='승인')alert(result.mailed?'승인 완료 · 안내 메일 발송':'승인 완료 · 메일 발송 실패. 사용자는 내 요청에서 받을 수 있습니다.');
 },a,decision==='승인');
 if(!admin&&r.state==='승인'){
 line('만료 '+new Date(Number(r.expires)).toLocaleString('ko-KR'),a);
 button('승인 자료 다운로드',async()=>{
 const result=await api('approvedExport',{id:r.id});
 if(result.rev!==window.revision37)throw Error('새로고침 후 다시 시도하세요.');
 await download(result.mask);
 },a);
 }
 }
}
window.refreshExcel37=()=>{$('xlsCount').textContent='검색 결과  '+filteredGroups.length.toLocaleString()+'개소 · '+filteredRows.length.toLocaleString()+'대'};
window.initExcel37=()=>{
 admin=currentUser.role==='admin';$('excelTools').hidden=false;refreshExcel37();
 if(admin){
 for(const n of ['xlsFull','xlsUpload']){$(n).hidden=false;$(n).style.display='inline-block'}
 $('xlsManage').textContent='반출 요청 관리';$('xlsFiltered').textContent='검색 결과 다운로드';
 $('xlsFull').onclick=()=>task(()=>download(null));
 $('xlsUpload').onclick=()=>$('xlsFile').click();
 $('xlsFile').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)task(()=>upload(file))};
 }else for(const n of ['xlsFull','xlsUpload'])$(n).style.display='none';
 $('xlsFiltered').onclick=()=>task(()=>admin?download(maskNow()):ask());
 $('xlsManage').onclick=()=>task(requests);
 if(location.hash==='#requests')task(requests);
};
})();

