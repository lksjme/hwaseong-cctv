(()=>{
'use strict';
window.authReady.then(()=>{
 const rail=document.querySelector('.app-rail,.rail'),base=rail?.querySelector('.rail-bottom');
 if(!rail||document.getElementById('wx39'))return;
 const opts=window.lightOptions||{},lat=Number(opts.lat??37.1995).toFixed(2),lng=Number(opts.lng??126.8312).toFixed(2);
 const key='forecast39:'+lat+','+lng;
 const endpoint='https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lng+'&timezone=Asia%2FSeoul&forecast_days=7&wind_speed_unit=ms&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m,is_day&daily=weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max,wind_speed_10m_max';
 const style=document.createElement('style');style.textContent=`
 #wx39{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:1px;width:42px;flex:none;height:57px;border:1px solid #dce9fb;background:#f1f7ff;color:#214982;font:700 13px/1.2 "Malgun Gothic",sans-serif;border-radius:14px;cursor:pointer;padding:0;margin:auto 0 0}
 #wx39:hover,#wx39[aria-expanded=true]{background:#e3efff;border-color:#85b4fa}
 #wx39 svg{width:29px;height:29px}
 #wxForecast{position:fixed;inset:auto auto 18px 79px;margin:0;width:min(405px,calc(100vw - 95px));max-width:none;max-height:calc(100dvh - 36px);border:1px solid #dbe6f3;border-radius:21px;padding:0;background:white;color:#1c3656;box-shadow:0 18px 60px #1c3b6538;box-sizing:border-box;overflow:auto;font:14px/1.5 "Malgun Gothic",sans-serif;letter-spacing:-.025em;text-align:left;color-scheme:light}
 #wxForecast::backdrop{background:#183d660f}
 #wxForecast *{box-sizing:border-box}
 #wxForecast button{padding:6px;border:none;border-radius:8px;font:600 13px "Malgun Gothic",sans-serif;cursor:pointer;background:transparent;color:#526b8b}
 #wxForecast button:hover{background:#e1edff}
 #wxForecast .wxTop{display:flex;align-items:center;gap:8px;padding:15px 18px 8px}
 #wxForecast .wxTop strong{flex:1;font-size:16px;overflow-wrap:anywhere}
 #wxForecast .wxHero{margin:4px 15px 12px;border-radius:16px;background:linear-gradient(115deg,#eaf4ff,#f2f9ff);padding:15px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
 #wxForecast .wxHero svg{width:55px;height:55px}
 #wxForecast .wxHero b{font-size:32px;letter-spacing:-1px}
 #wxForecast small{display:block;color:#57708e;font-size:12px}
 #wxForecast .wxMeta{width:100%;font-size:12px;border-top:1px solid #d7e7fa;padding-top:10px}
 #wxForecast .wxTabs{display:flex;background:#f2f5fa;margin:0 15px 9px;padding:4px;border-radius:11px}
 #wxForecast .wxTabs button{flex:1}
 #wxForecast button[aria-pressed=true]{background:white;color:#146add;box-shadow:0 2px 5px #123b6b18}
 #wxForecast .wxScroll{max-height:min(314px,43dvh);overflow:auto;margin:0 14px;overscroll-behavior:contain}
 #wxForecast .wxRow{display:grid;grid-template-columns:1fr 32px 1.25fr .85fr .8fr;min-height:39px;align-items:center;text-align:center;font-size:13px;border-bottom:1px solid #eff3f8;font-variant-numeric:tabular-nums}
 #wxForecast .wxRow svg{width:27px;height:27px}
 #wxForecast .wxHead{position:sticky;top:0;background:white;color:#708298;font-size:11px;min-height:30px}
 #wxForecast .wxCredit{display:flex;justify-content:space-between;padding:12px 17px;font-size:11px;color:#627890;gap:6px;flex-wrap:wrap}
 #wxForecast a{color:#336cb2;text-decoration:underline;font-size:11px}
 @media(max-width:600px){#wxForecast{inset:auto 8px 9px 8px;width:auto}#wxForecast .wxRow{font-size:12px}}
 `;document.head.append(style);
 const btn=document.createElement('button');btn.id='wx39';btn.type='button';btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
 if(base){base.style.setProperty('margin-top','0','important');rail.insertBefore(btn,base)}else rail.append(btn);
 const panel=document.createElement('dialog');panel.id='wxForecast';panel.setAttribute('aria-label','날씨와 예보');
 panel.innerHTML='<div class="wxTop"><strong></strong><button type="button" aria-label="날씨 새로고침">↻ 새로고침</button><button type="button" aria-label="날씨 닫기">✕</button></div><div class="wxBody"></div><div class="wxCredit"><span>지도 중심 기준 · 한국 시간</span><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Weather data by Open-Meteo ↗</a></div>';
 document.body.append(panel);
 panel.querySelector('strong').textContent=(opts.org||'화성시')+' 날씨';
 const body=panel.querySelector('.wxBody'),[retry,close]=panel.querySelectorAll('button');
 function describe(code,day=1){
 const c=Number(code),night=day===0,wet=c>=51,snow=(c>=71&&c<=77)||c===85||c===86,storm=c>=95,fog=c===45||c===48;
 const label=storm?'뇌우':snow?'눈':fog?'안개':c>=80?'소나기':c>=61?'비':wet?'이슬비':c===3?'흐림':c===2?'구름 많음':c===1?'대체로 맑음':'맑음';
 const sky=night?'<path d="M22 4a13 13 0 1 0 14 17A13 13 0 0 1 22 4" fill="#7997ce"/>':'<g stroke="#f5a823" stroke-width="2.5" stroke-linecap="round"><circle cx="20" cy="19" r="8" fill="#ffcf49"/><path d="M20 4v3m0 24v3M5 19h3m24 0h3M9 8l2 2m18 18 2 2M9 30l2-2M29 10l2-2"/></g>';
 const cloud='<path d="M12 32a7 7 0 1 1 1-14 11 11 0 0 1 21 2 6 6 0 1 1 0 12Z" stroke="#618cc3" stroke-width="2" fill="'+(wet?'#a6c5eb':'#e4f2ff')+'"/>';
 const extra=storm?'<path d="M21 28h7l-5 7h5L17 46l3-9h-4z" fill="#f5a623"/>':snow?'<g fill="#5096d9"><circle cx="14" cy="38" r="2"/><circle cx="23" cy="42" r="2"/><circle cx="32" cy="38" r="2"/></g>':wet?'<path d="M16 36l-3 6m12-6-3 6m12-6-3 6" stroke="#247bd7" stroke-width="3" stroke-linecap="round"/>':fog?'<path d="M7 37h23m-17 5h25" stroke="#7994b4" stroke-width="2.5" stroke-linecap="round"/>':'';
 return {label,icon:'<svg viewBox="0 0 46 46" role="img" aria-label="'+label+'"><title>'+label+'</title>'+(c<3?sky:'')+(c>0?cloud:'')+extra+'</svg>'};
 }
 let data,stamp=0,mode='day',pending=false,failed=false;
 const num=(x,s='',digits=0)=>Number.isFinite(x)?Number(x.toFixed(digits))+s:'—';
 const temp=v=>num(v,'°');
 function render(){
 const c=data?.current;
 if(!c){btn.innerHTML=describe(2).icon+(failed?'—':'…');btn.title='날씨 보기';btn.setAttribute('aria-label',btn.title);body.innerHTML='<div class="wxHero">'+(failed?'날씨를 불러오지 못했습니다. 새로고침해 주세요.':'예보를 가져오는 중입니다.')+'</div>';return}
 const d=data.daily,sky=describe(c.weather_code,c.is_day),day=mode==='day',f=day?d:data.hourly;
 btn.innerHTML=sky.icon+'<span>'+temp(c.temperature_2m)+'</span>';btn.title=(failed?'이전 예보 · ':'')+sky.label+' '+temp(c.temperature_2m)+' · 오늘 '+temp(d.temperature_2m_min[0])+' ~ '+temp(d.temperature_2m_max[0]);btn.setAttribute('aria-label','날씨 보기 · '+btn.title);
 const head='<div class="wxHero">'+sky.icon+'<b>'+temp(c.temperature_2m)+'</b><div>'+sky.label+' · 체감 '+temp(c.apparent_temperature)+'<small>최저 '+temp(d.temperature_2m_min[0])+'　최고 '+temp(d.temperature_2m_max[0])+'</small></div><div class="wxMeta">오늘 강수확률 '+num(d.precipitation_probability_max[0],'%')+'　현재 풍속 '+num(c.wind_speed_10m,' m/s',1)+'<small>'+(failed?'갱신 실패 · 이전 자료 ':'')+String(c.time).replace(/[^0-9T:-]/g,'').replace('T',' ')+' 기준</small></div></div>';
 const start=day?0:Math.max(0,f.time.findIndex(t=>t>=c.time.slice(0,13)+':00'));
 let rows='';
 for(let i=start;i<Math.min(start+(day?7:24),f.time.length);i++){
 const t=String(f.time[i]);if(!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(t))continue;const date=new Date(t.slice(0,10)+'T00:00:00Z'),name=day?(i===0?'오늘':i===1?'내일':(date.getUTCMonth()+1)+'/'+date.getUTCDate()+' ('+'일월화수목금토'[date.getUTCDay()]+')'):(i===start?'현재':(t.endsWith('T00:00')?'내일 ':'')+t.slice(11,13)+'시');
 const degrees=day?'<span style="color:#246fc7">'+temp(f.temperature_2m_min[i])+'</span> / <span style="color:#ce5640">'+temp(f.temperature_2m_max[i])+'</span>':temp(f.temperature_2m[i]);
 rows+='<div class="wxRow"><span>'+name+'</span>'+describe(f.weather_code[i],day?1:f.is_day[i]).icon+'<span>'+degrees+'</span><span style="color:#136bc6">'+num((day?f.precipitation_probability_max:f.precipitation_probability)[i],'%')+'</span><span>'+num((day?f.wind_speed_10m_max:f.wind_speed_10m)[i],'',1)+'</span></div>';
 }
 body.innerHTML=head+'<div class="wxTabs"><button aria-pressed="'+day+'">7일 예보</button><button aria-pressed="'+!day+'">시간별 예보</button></div><div class="wxScroll" tabindex="0"><div class="wxRow wxHead"><span>'+(day?'날짜':'시간')+'</span><span>날씨</span><span>'+(day?'최저 / 최고':'기온')+'</span><span>강수확률</span><span>'+(day?'최대풍속':'풍속')+'<br>m/s</span></div>'+rows+'</div>';
 body.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{mode=i?'hour':'day';render();body.querySelectorAll('button')[i].focus()});
 }
 const today=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
 async function load(force=false){
 if(pending||(!force&&data&&Date.now()-stamp<900000&&data.daily.time[0]===today()))return;
 pending=true;retry.disabled=true;retry.textContent='조회 중…';
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),10000);
 try{
 const r=await fetch(endpoint,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error();
 const v=await r.json();
 if(!v.current||v.daily.time.length!==7||v.hourly.time.length<24||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v.current.time))throw Error();
 data=v;stamp=Date.now();failed=false;
 try{sessionStorage.setItem(key,JSON.stringify({data,stamp}))}catch{}
 }catch{failed=true;if(data?.daily.time[0]!==today())data=null}
 finally{pending=false;clearTimeout(timeout);retry.disabled=false;retry.textContent='↻ 새로고침';render()}
 }
 try{const hit=JSON.parse(sessionStorage.getItem(key));if(hit?.data.daily.time[0]===today()&&Date.now()-hit.stamp<3600000){data=hit.data;stamp=hit.stamp}}catch{}
 btn.onclick=()=>{if(panel.open){panel.close();return}panel.showModal();btn.setAttribute('aria-expanded','true');load()};
 panel.onclose=()=>btn.setAttribute('aria-expanded','false');close.onclick=()=>panel.close();retry.onclick=()=>load(true);
 panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}};
 render();load();
 const refresh=()=>{if(!document.hidden)load()};
 setInterval(refresh,900000);document.addEventListener('visibilitychange',refresh);
 requestAnimationFrame(()=>{if(rail.scrollHeight>rail.clientHeight+1)rail.style.overflowY='auto'});
});
})();
