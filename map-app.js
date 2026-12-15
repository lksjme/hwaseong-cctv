

    
    // 1. 기본 설정
    const map = new kakao.maps.Map(document.getElementById('map'), { center: new kakao.maps.LatLng(lightOptions.lat??37.1995, lightOptions.lng??126.8312), level: lightOptions.level||4 });
    const clusterer=new kakao.maps.MarkerClusterer({map,averageCenter:true,minLevel:lightOptions.cluster||6,gridSize:65,minClusterSize:2,texts:n=>'<span class="cluster-count">'+n.toLocaleString()+'</span><span class="cluster-caption">CCTV</span>',styles:[{width:'54px',height:'54px',background:'linear-gradient(145deg,#2487eb,#155bc5)',color:'#fff',border:'3px solid #ffffff',borderRadius:'18px',textAlign:'center',lineHeight:'normal',fontSize:'12px',fontWeight:'700',boxShadow:'0 0 0 5px #2276d52b,0 4px 12px #12366055'}]});
    let visibleAssetMarkers=[];
    function applyMarkerVisibility(items){
      visibleAssetMarkers=items;clusterer.clear();markers.forEach(item=>item.marker.setMap(null));
      markers.forEach(m=>m.marker.setImage(areaSelected.has(m.mgmtId)?selectedMarkerImage():cctvMarkerImage(m.isDone==='준공')));
      if(isEditMode)items.forEach(marker=>marker.setMap(map));else{const selectedMarkers=new Set(markers.filter(m=>areaSelected.has(m.mgmtId)).map(m=>m.marker));clusterer.addMarkers(items.filter(m=>!selectedMarkers.has(m)));items.filter(m=>selectedMarkers.has(m)).forEach(m=>m.setMap(map));}
    }
    const geocoder = new kakao.maps.services.Geocoder();
    const rv = new kakao.maps.Roadview(document.getElementById('roadview'));
    const rvc = new kakao.maps.RoadviewClient();
    const rvOverlay = new kakao.maps.RoadviewOverlay();
    const infowindow = new kakao.maps.CustomOverlay({zIndex: 100, yAnchor: 1, clickable: true});
    infowindow.close = () => infowindow.setMap(null);
// [추가] 지도를 스카이뷰(하이브리드)로 설정
setMap(lightOptions.kind||'HYBRID');
function openInfo(marker, content) { infowindow.setContent(content); infowindow.setPosition(marker.getPosition()); infowindow.setMap(map); }
    
    let markers = [], isEditMode = false, currentFilter = '전체', isRvMode = false;
    let myLocationMarker = null, myLocationCircle = null, searchCircle = null;
    const rvMarker = new kakao.maps.Marker({ zIndex: 999 });

    // 2. 사이드바 및 메뉴 토글 (복구)
    function toggleSidebar(){const closed=document.getElementById('sidebar').classList.toggle('collapsed');document.body.classList.toggle('menu-hidden',closed);const b=document.getElementById('sidebarToggle');b.textContent=closed?'›':'‹';b.setAttribute('aria-expanded',String(!closed));}
    function toggleMenu(id) {
        document.querySelectorAll('.menu-content').forEach(m => {
            if(m.id !== id) m.classList.remove('show');
        });
        document.getElementById(id).classList.toggle('show');
    }

    // 3. 데이터 로드 및 마커 생성 (인포윈도우 디자인 포함)
function masterGroups(data){
 const [h,...rows]=data,ix=n=>h.indexOf(n),get=(r,n)=>String(r[ix(n)]??'').trim();
 const groups=[];let g;
 for(const row of rows){if(!row.some(v=>String(v??'').trim()))continue;
 if(+get(row,'개소수')>0||!g){g={head:row,rows:[],id:get(row,'관리번호'),get};groups.push(g)}
 g.rows.push(row)}
 return groups;
}
function mapRows(data){
 const groups=masterGroups(data);window.siteLookup=new Map();
 const out=[['관리번호','개소명','수량','통신망','최초설치','주소','위도','경도','','거치방식','목적구분','구','행정동','준공여부']];
 for(const g of groups){const v=n=>g.get(g.head,n),lat=+v('위도'),lng=+v('경도');
 if(!g.id||!(lat>=30&&lat<=45&&lng>=120&&lng<=135))continue;
 window.siteLookup.set(g.id,g.rows);
 out.push([g.id,v('개소명'),g.rows.length,v('통신망'),v('최초설치'),['구','행정동','동/리','번지'].map(v).filter(Boolean).join(' '),lat,lng,'',v('거치방식'),v('목적구분'),v('구'),v('행정동'),v('준공여부')]);}
 window.omittedSites=groups.length-out.length+1;return out;
}

    function loadData() {
            showMapLoadStatus('CCTV 자료를 불러오는 중…');
        return getFacilityAssets().then(mapRows).then(data => {
            if(!Array.isArray(data)||!Array.isArray(data[0]))throw new Error('서버의 자료 형식이 올바르지 않습니다. 새 Code.gs 배포 버전을 확인하세요.');
            clusterer.clear();markers.forEach(m => m.marker.setMap(null));
            markers = [];
            data.slice(1).forEach(row => {
                const [mgmtId, name, count, net, date, addr, lat, lng, col8, col9, col10, gu, dong, isDone] = row;
                if(lat==null||lng==null||String(lat).trim()===''||String(lng).trim()===''||!Number.isFinite(Number(lat))||!Number.isFinite(Number(lng))) return;

                const pos = new kakao.maps.LatLng(Number(lat), Number(lng));
                const marker = new kakao.maps.Marker({position:pos, draggable:isEditMode,
                    image: cctvMarkerImage(String(isDone).trim() === '준공')});
                const openInfo = () => openFacility({mgmtId:String(mgmtId),name:String(name),marker,info:row});

                kakao.maps.event.addListener(marker, 'click', openInfo);
                markers.push({ mgmtId: String(mgmtId), name: String(name), marker, info: row, openInfo, isDone: String(isDone).trim() });
            });
            updateDashboard();
            showMapLoadStatus(markers.length ? 'CCTV '+markers.length.toLocaleString()+'개소 로드 완료 · 좌표/번호 누락 '+window.omittedSites+'개소' : '표시 가능한 CCTV가 없습니다. 시트와 좌표 열을 확인하세요.');
            assetLinkMapReady=true;openLinkedAsset();
        }).catch(error=>showMapLoadStatus('자료 로딩 실패: '+error.message,true));

        
    }

    // 4. 필터 및 대시보드 (복구)
    function setCompletionFilter(type) {
        currentFilter = type;refreshSearchFilter?.();
        document.getElementById('btnFilterAll').className = 'filter-btn' + (type === '전체' ? ' active-all' : '');
        document.getElementById('btnFilterDone').className = 'filter-btn' + (type === '준공' ? ' active-done' : '');
        document.getElementById('btnFilterYet').className = 'filter-btn' + (type === '미준공' ? ' active-yet' : '');
        updateDashboard();
    }

    function updateDashboard() {
        clearAreaSelection(false);
        const shown=[];
        let totalCams = 0, visibleCount = 0, stats = {};
        markers.forEach(item => {
            const matchFilter = (currentFilter === '전체') || (item.isDone === currentFilter);
            if (matchFilter) {
                shown.push(item.marker);
                visibleCount++;
                totalCams += (parseInt(item.info[2]) || 0);
                const gu = item.info[11], dong = item.info[12];
                if(gu && dong) {
                    if(!stats[gu]) stats[gu] = {};
                    stats[gu][dong] = (stats[gu][dong] || 0) + 1;
                }
            } else { item.marker.setMap(null); }
        });
        document.getElementById('totalPoints').innerText = visibleCount.toLocaleString();
        document.getElementById('totalCams').innerText = totalCams.toLocaleString();
        applyMarkerVisibility(shown);
        renderStats(stats);
    }

   function renderStats(stats) {
    const list = document.getElementById('regionList');
    list.innerHTML = "";

    let grandTotal = 0;
    for (let gu in stats) {
        for (let dong in stats[gu]) grandTotal += stats[gu][dong];
    }

    for (let gu in stats) {
        let guTotal = 0;
        for (let dong in stats[gu]) guTotal += stats[gu][dong];
        let percent = grandTotal > 0 ? ((guTotal / grandTotal) * 100).toFixed(1) : 0;

        let g = document.createElement('div'); 
        g.className = "gu-group"; // 클래스명 변경 (그룹 관리용)
        
        // 헤더 영역 (클릭 시 토글)
        g.innerHTML = `
            <div class="gu-header-row" onclick="this.parentElement.classList.toggle('active')">
                <span class="gu-name">${gu}</span>
                <span class="gu-data">${guTotal}개소 (${percent}%) ▾</span>
            </div>
            <div class="dong-container"></div>
        `;

        const dongContainer = g.querySelector('.dong-container');
        for (let dong in stats[gu]) {
            let d = document.createElement('div'); 
            d.className = "dong-item"; 
            d.innerText = `${dong} (${stats[gu][dong]})`;
            d.onclick = (e) => { 
                e.stopPropagation(); // 구 클릭 이벤트 전파 방지
                filterByRegion(gu, dong); 
            };
            dongContainer.appendChild(d);
        }
        
        g.onclick = () => filterByRegion(gu, null);
        list.appendChild(g);
    }
}

    // 6. 위치 및 기타 유틸
    let watchId = null; // 실시간 위치 추적 프로세스 ID 저장 변수

function getCurrentLocation() {
    const btn = document.getElementById('myLocBtn'); // 내 위치 버튼 ID

    // 1. [중지 로직] 이미 추적 중이라면 추적을 멈춤
    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId); // 실시간 추적 중단
        watchId = null; // ID 초기화

        // 지도에서 내 위치 마커와 원 제거
        if (myLocationMarker) myLocationMarker.setMap(null);
        if (myLocationCircle) myLocationCircle.setMap(null);

        // 버튼 상태 복구
        if (btn) {
            btn.innerHTML = "<span>📍</span> 내 위치 추적";
            btn.style.backgroundColor = ""; // 기본 색상으로 복구
            btn.style.color = "";
        }
        alert("위치 추적을 종료합니다.");
        return; // 함수 종료
    }

    // 2. [시작 로직] 추적 중이 아니라면 GPS 감시 시작
    if (!navigator.geolocation) {
        alert("이 브라우저에서는 GPS를 지원하지 않습니다.");
        return;
    }

    // 버튼 상태 변경 (추적 중임을 표시)
    if (btn) {
        btn.innerHTML = "<span>📡</span> 추적 중 (중단하려면 클릭)";
        btn.style.backgroundColor = "#1a5276"; // 헤더와 같은 네이비 색상으로 강조
        btn.style.color = "white";
    }

    // 실시간 위치 감시 시작
    watchId = navigator.geolocation.watchPosition(function(pos) {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const locPosition = new kakao.maps.LatLng(Number(lat), Number(lng));

        // 기존 마커/원 제거 후 새로 생성 (실시간 이동 반영)
        if (myLocationMarker) myLocationMarker.setMap(null);
        if (myLocationCircle) myLocationCircle.setMap(null);

        // 내 위치 파란색 원 (반경 10m)
        myLocationCircle = new kakao.maps.Circle({
            center: locPosition,
            radius: 10,
            strokeWeight: 2,
            strokeColor: '#0054FF',
            strokeOpacity: 0.8,
            fillColor: '#A2C4FF',
            fillOpacity: 0.4
        });

        // 내 위치 마커
        myLocationMarker = new kakao.maps.Marker({
            position: locPosition,
            zIndex: 1000
        });

        myLocationCircle.setMap(map);
        myLocationMarker.setMap(map);

        // 이동할 때마다 지도를 중앙으로 이동 및 확대
        map.setCenter(locPosition);
        if (map.getLevel() > 2) {
            map.setLevel(2); // 10m 원이 잘 보이도록 상세 확대
        }

    }, function(error) {
        // 에러 발생 시 처리
        alert("위치 정보를 가져오는데 실패했습니다. 권한 설정을 확인하세요.");
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
        if (btn) btn.innerHTML = "<span>📍</span> 내 위치 추적";
    }, {
        enableHighAccuracy: true, // 고정밀 GPS 사용 (모바일 필수)
        maximumAge: 0,
        timeout: 10000
    });
}

    // 로드뷰 로직 (위와 동일하게 유지)
    function toggleRVMode() {
    if(areaMode)setAreaMode(false);
    setMeasureMode(null);
        isRvMode = !isRvMode;
        document.getElementById('rvBtn').classList.toggle('active', isRvMode);
        rvOverlay.setMap(isRvMode ? map : null);
        if(!isRvMode) closeRV();
    }

    kakao.maps.event.addListener(map, 'click', function(mouseEvent) {
    if (!isRvMode || measureMode) return; // 로드뷰 모드(버튼 노란색)가 아니면 무시

    const position = mouseEvent.latLng;

    // 클릭한 지점 근처의 로드뷰 데이터 가져오기
    rvc.getNearestPanoId(position, 50, function(panoId) {
        if (panoId) {
            openRV(panoId, position);
        } else {
            alert("이 지점은 로드뷰를 지원하지 않습니다.");
        }
    });
});

// [수정] 로드뷰 실행 함수: 마커 표시 + 컨트롤 숨기기 + 중앙 이동


// [수정] 로드뷰 닫기 함수: 마커 제거 + 컨트롤 복구
function closeRV() {
 if(document.getElementById('roadview-container').classList.contains('rv-full'))toggleRVFullscreen();
 document.body.classList.remove('roadview-maximized');
 document.getElementById('roadview-container').style.display='none';
 rvMarker.setMap(null); isRvMode=false; rvOverlay.setMap(null);
 document.getElementById('rvBtn').classList.remove('active');
}
function getRvMarkerSvg(angle) {
 return `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><g transform="rotate(${Number(angle)||0} 50 50)"><path d="M50 50L22 10Q50 -2 78 10Z" fill="#2583eb" opacity=".25"/><path d="M50 14L44 26H56Z" fill="#1569cf" stroke="white" stroke-width="2"/></g><circle cx="50" cy="50" r="15" fill="white" stroke="#1569cf" stroke-width="3"/><circle cx="50" cy="45" r="4" fill="#1569cf"/><path d="M43 58v-3a7 7 0 0114 0v3" fill="#1569cf"/></svg>`;
}
// [추가] 로드뷰 안에서 움직일 때 지도의 마커도 같이 이동


// [복구] 지도 타입 전환 (ROADMAP / HYBRID)
function setMap(t) {
    const type = (t === 'ROADMAP') ? kakao.maps.MapTypeId.ROADMAP : kakao.maps.MapTypeId.HYBRID;
    map.setMapTypeId(type);
    
    // 버튼 스타일 업데이트
    const btnRoad = document.getElementById('btnRoadmap');
    const btnSky = document.getElementById('btnSkyview');
    if(btnRoad) btnRoad.classList.toggle('active', t === 'ROADMAP');
    if(btnSky) btnSky.classList.toggle('active', t === 'HYBRID');
}

// [수정] 로드뷰 마커를 생성하고 이미지를 업데이트하는 함수
function updateRvMarker(position, angle) {
    const svgBase64 = btoa(unescape(encodeURIComponent(getRvMarkerSvg(angle))));
    const image = new kakao.maps.MarkerImage(
        'data:image/svg+xml;base64,' + svgBase64,
        new kakao.maps.Size(80, 80),
        { offset: new kakao.maps.Point(40, 40) }
    );

    rvMarker.setMap(map);
    rvMarker.setPosition(position);
    rvMarker.setImage(image);
}

// [수정] 로드뷰 실행 시 호출되는 함수


// [추가] 로드뷰 시점(방향)이 변할 때 마커의 화살표도 같이 회전
kakao.maps.event.addListener(rv, 'viewpoint_changed', function() {
    if (rvMarker.getMap()) {
        updateRvMarker(rv.getPosition(), rv.getViewpoint().pan);
    }
});

// [추가] 로드뷰 내에서 위치 이동 시 마커 좌표 동기화


// 편집 모드 토글 (버튼 디자인 활성화용)
function toggleEditMode() {
 if(areaMode)setAreaMode(false);clearAreaSelection();
 if(window.currentUser?.role!=='admin'){alert('관리자만 수정할 수 있습니다.');return;}
    setMeasureMode(null);
    isEditMode = !isEditMode;
    applyMarkerVisibility(visibleAssetMarkers);
    const btn = document.getElementById('editBtn');
    
    if (isEditMode) {
        btn.classList.add('active-mode');
        alert("📍 편집 모드 활성: 마커를 드래그하면 즉시 위치가 수정됩니다.");
    } else {
        btn.classList.remove('active-mode');
        alert("🔒 편집 모드 종료");
    }

    // 모든 마커의 드래그 가능 상태 변경
    markers.forEach(item => {
        item.marker.setDraggable(isEditMode);
        
        // 드래그 종료(dragend) 이벤트 등록 (중복 등록 방지)
        if (isEditMode && !item.hasDragEvent) {
            kakao.maps.event.addListener(item.marker, 'dragend', function() {
                const newPos = item.marker.getPosition();
                const lat = newPos.getLat();
                const lng = newPos.getLng();

                // 1. 사용자 확인 팝업
                if (confirm(`[${item.name}]\n이 개소의 카메라 ${item.info[2]}대 전체 좌표를 변경할까요?`)) {
                    // 2. '예' 클릭 시 즉시 서버 전송
                    updateSingleLocation(item.mgmtId, lat, lng);
                } else {
                    // 3. '아니오' 클릭 시 마커를 원래 위치로 되돌림
                    item.marker.setPosition(new kakao.maps.LatLng(item.info[6], item.info[7]));
                }
            });
            item.hasDragEvent = true;
        }
    });
}

// 개별 마커 위치 즉시 저장 함수
async function updateSingleLocation(mgmtId,lat,lng){
 const target=markers.find(m=>m.mgmtId===mgmtId);
 if(!target||target.saving)return;
 target.saving=true;target.marker.setDraggable(false);
 try{
 const result=await api('updateLocation',{id:mgmtId,lat,lng,expectedCount:target.info[2],before:target.info.slice(6,8)});
 if(result.updated!==target.info[2])throw Error('반영 대수를 확인할 수 없습니다. 새로고침 후 확인하세요.');
 target.info[6]=lat;target.info[7]=lng;
 const data=await facilityAssetPromise;
 for(const row of window.siteLookup.get(mgmtId)||[]){row[data[0].indexOf('위도')]=lat;row[data[0].indexOf('경도')]=lng}
 alert(mgmtId+' · 카메라 '+result.updated+'대 좌표 저장 완료');
 }
 catch(e){if(target)target.marker.setPosition(new kakao.maps.LatLng(target.info[6],target.info[7]));alert(e.message);}finally{target.saving=false;target.marker.setDraggable(isEditMode)}
}
// 지역별 마커 필터링 함수
function filterByRegion(gu, dong) {
 clearAreaSelection(false);
    const shown=[];
    let visibleCount = 0;
    let bounds = new kakao.maps.LatLngBounds(); 
    let errorRows = []; // 에러 데이터 수집

    markers.forEach((item) => {
        const matchGu = !gu || item.info[11] === gu;
        const matchDong = !dong || item.info[12] === dong;

        if (matchGu && matchDong && (currentFilter==='전체'||item.isDone===currentFilter)) {
            const lat = parseFloat(item.info[6]);
            const lng = parseFloat(item.info[7]);

            // 정상 범위(한국)인지 체크
            if (!isNaN(lat) && !isNaN(lng) && lat > 30 && lat < 45 && lng > 120 && lng < 135) {
                shown.push(item.marker);
                bounds.extend(new kakao.maps.LatLng(lat, lng));
                visibleCount++;
            } else {
                item.marker.setMap(null);
                // 범인 검거: 관리번호와 잘못된 좌표 저장
                errorRows.push(`관리번호: ${item.mgmtId} (위도:${item.info[6]}, 경도:${item.info[7]})`);
            }
        } else {
            item.marker.setMap(null);
        }
    });

    applyMarkerVisibility(shown);
    if (errorRows.length > 0) {
        console.error("잘못된 데이터 목록:", errorRows);
        alert(`⚠️ ${gu || dong} 지역에 잘못된 좌표가 ${errorRows.length}개 있습니다.\n첫번째 오류: ${errorRows[0]}\n시트에서 수정해주세요.`);
    }

    if (visibleCount > 0) {
        map.setBounds(bounds);
    }
}
function resetMarkers() {
    // ... (기존 코드들) ...

    // 지도 초기 상태 복구
    setMap(lightOptions.kind||'HYBRID');
    map.setCenter(new kakao.maps.LatLng(lightOptions.lat??37.1995, lightOptions.lng??126.8312));
    map.setLevel(lightOptions.level||4);
    updateDashboard(); // 마커 다시 뿌리기
}
let measureMode=null, draft=null;
const measurements=new Set();
function formatDistance(m){return m>=1000?(m/1000).toFixed(2)+' km':Math.round(m).toLocaleString()+' m';}
function clearDraft(){if(draft){draft.shape.setMap(null);draft.label.setMap(null);draft=null;}}
function setMeasureMode(mode){
 if(mode)closeFacility();
 if(mode&&areaMode)setAreaMode(false);
 if(mode&&isEditMode){alert('마커 위치 수정 모드를 먼저 종료해 주세요.');return;}
 clearDraft();measureMode=mode;
 if(mode&&isRvMode)closeRV();
 document.getElementById('radiusBtn').classList.toggle('active',mode==='radius');
 document.getElementById('distanceBtn')?.classList.toggle('active',mode==='distance');
 map.setCursor(mode?'crosshair':'');
 updateMeasureHint();
}
function toggleRadius(){setMeasureMode(measureMode==='radius'?null:'radius');}
function toggleDistance(){setMeasureMode(measureMode==='distance'?null:'distance');}
function updateMeasureHint(){
 const el=document.getElementById('measure-toolbar');if(!el)return;
 el.hidden=!measureMode;
 document.getElementById('measure-hint').textContent=measureMode==='radius'?'중심 → 끝점 클릭 · 연속 측정':draft?'꺾이는 지점 클릭 → 완료 · 우클릭도 완료':'시작점과 꺾이는 지점을 차례로 클릭';
 document.getElementById('finish-distance').hidden=measureMode!=='distance';
 document.getElementById('finish-distance').disabled=!draft||draft.points.length<2;
}
function blockMapEvent(e){e.stopPropagation();kakao.maps.event.preventMap();}
function measurementLabel(text,remove){
 const box=document.createElement('div');box.className='measure-label';
 const span=document.createElement('span');span.textContent=text;box.append(span);
 if(remove){const b=document.createElement('button');b.textContent='×';b.setAttribute('aria-label','이 측정 삭제');b.onclick=e=>{blockMapEvent(e);remove();};box.append(b);}
 ['click','dblclick','mousedown','mouseup','pointerdown','pointerup','touchstart','touchend'].forEach(t=>box.addEventListener(t,blockMapEvent));return box;
}
function measureClick(e){
 if(!measureMode)return;
 const pos=e.latLng;
 if(!draft){
 const shape=measureMode==='radius'?new kakao.maps.Circle({map,center:pos,radius:0,strokeWeight:2,strokeColor:'#e99a28',fillColor:'#f5b74b',fillOpacity:.16}):new kakao.maps.Polyline({map,path:[pos],strokeWeight:4,strokeColor:'#2878df',strokeOpacity:.95});
 const label=new kakao.maps.CustomOverlay({map,position:pos,content:measurementLabel('시작점'),yAnchor:1.4,zIndex:10,clickable:true});
 draft={shape,label,points:[pos],kind:measureMode};
 }else if(measureMode==='radius'){measureMove(e);saveMeasurement(pos);}
 else{draft.points.push(pos);draft.shape.setPath(draft.points);draft.label.setPosition(pos);draft.label.setContent(measurementLabel('거리 '+formatDistance(draft.shape.getLength())));}
 updateMeasureHint();
}
function measureMove(e){
 if(!draft)return;const pos=e.latLng;
 let length;
 if(draft.kind==='radius'){length=new kakao.maps.Polyline({path:[draft.points[0],pos]}).getLength();draft.shape.setRadius(length);}
 else{draft.shape.setPath([...draft.points,pos]);length=draft.shape.getLength();}
 draft.label.setPosition(pos);draft.label.setContent(measurementLabel((draft.kind==='radius'?'반경 ':'거리 ')+formatDistance(length)));
}
function saveMeasurement(pos){
 if(!draft)return;const item=draft;
 if(item.kind==='distance'){if(item.points.length<2)return;item.shape.setPath(item.points);pos=item.points[item.points.length-1];}
 const value=item.kind==='radius'?item.shape.getRadius():item.shape.getLength();
 item.label.setPosition(pos);item.label.setContent(measurementLabel((item.kind==='radius'?'반경 ':'총 거리 ')+formatDistance(value),()=>{item.shape.setMap(null);item.label.setMap(null);measurements.delete(item);}));
 measurements.add(item);draft=null;updateMeasureHint();
}
function finishDistance(){if(draft?.kind==='distance')saveMeasurement();}
function clearMeasurements(){clearDraft();measurements.forEach(x=>{x.shape.setMap(null);x.label.setMap(null);});measurements.clear();updateMeasureHint();}
kakao.maps.event.addListener(map,'click',measureClick);
kakao.maps.event.addListener(map,'mousemove',measureMove);
kakao.maps.event.addListener(map,'rightclick',finishDistance);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&measureMode)setMeasureMode(null);});
function quickLookup(k,query,emit){
 const cache=quickLookup.cache||(quickLookup.cache=new Map());
 function run(kind,call){
  const key=kind+'|'+query.toLowerCase(),hit=cache.get(key);
  if(hit&&Date.now()-hit.time<180000){emit(kind,hit.rows,false);return}
  let settled=false;
  const finish=(rows,failed)=>{
   if(settled)return;settled=true;clearTimeout(timer);
   if(!failed){if(cache.size>=50)cache.delete(cache.keys().next().value);cache.set(key,{rows,time:Date.now()})}
   emit(kind,rows,failed);
  };
  const timer=setTimeout(()=>finish([],true),5500);
  try{call((data,status)=>{
   if(status!=='OK')return finish([],status!=='ZERO_RESULT');
   const rows=[],seen=new Set();
   for(const r of data||[]){
    const x=Number(r.x),y=Number(r.y);if(!(y>=30&&y<=45&&x>=120&&x<=135))continue;
    const addr=r.address?.address_name||r.address_name||'',road=r.road_address?.address_name||r.road_address_name||'';
    const title=r.place_name||r.address_name||addr||road,key=title+'|'+x+'|'+y;
    if(!title||seen.has(key))continue;seen.add(key);
    rows.push({title,address:addr||road,sub:[road,addr].filter((s,i,all)=>s&&s!==title&&all.indexOf(s)===i).join(' · '),x,y});
   }
   finish(rows,false);
  })}catch(e){finish([],true)}
 }
 run('address',cb=>new k.services.Geocoder().addressSearch(query,cb,{size:30}));
 run('place',cb=>new k.services.Places().keywordSearch(query,cb,{size:15}));
}


let unifiedSearchVersion=0,refreshSearchFilter=null;
const boundaryCache=new Map();
async function getBoundary(p){
 const key=p.pnu||p.address,hit=boundaryCache.get(key);
 if(hit&&Date.now()-hit.time<300000)return hit.data;
 const data=await api('parcelBoundary',{pnu:p.pnu||'',address:p.address||''});
 if(data?.features?.length){if(boundaryCache.size>=25)boundaryCache.delete(boundaryCache.keys().next().value);boundaryCache.set(key,{data,time:Date.now()})}
 return data;
}
function unifiedSearch(){
 const q=document.getElementById('unified-query').value.trim(),out=document.getElementById('unified-results'),version=++unifiedSearchVersion;
 out.replaceChildren();out.scrollTop=0;refreshSearchFilter=null;if(!q)return;
 const norm=v=>String(v??'').toLowerCase().replace(/\s+/g,''),needle=norm(q);
 const labels={all:'전체',camera:'CCTV',address:'주소',place:'장소'};
 const icons={camera:'<path d="M2 7l16-4 3 8-16 4zM10 14l2 5h8m0-3v6"/>',address:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0"/><circle cx="12" cy="10" r="3"/>',place:'<path d="M4 21V4h11v17M15 10h5v11M2 21h20M8 8h3M8 12h3M8 16h3"/>'};
 const make=(p,tag,cls,label='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=label;p.append(n);return n};
 const button=(p,cls,label,fn)=>{const b=make(p,'button',cls,label);b.type='button';b.onclick=fn;return b};
 const tabs=make(out,'div','qs-tabs'),extra=make(out,'div','qs-sub'),body=make(out,'div','qs-body');
 let mode='all',field=0,limit=12,local=[];
 const rows={address:null,place:null},failed={};
 function facilities(){
  local=markers.filter(m=>(currentFilter==='전체'||m.isDone===currentFilter)&&
   (field===1?[m.name]:field===2?[m.mgmtId]:[m.name,m.mgmtId,m.info[5]]).some(s=>norm(s).includes(needle)));
  const rank=m=>norm(m.mgmtId)===needle?0:norm(m.name)===needle?1:norm(m.name).startsWith(needle)?2:3;
  local.sort((a,b)=>rank(a)-rank(b));
 }
 function draw(){
  if(version!==unifiedSearchVersion)return;
  const scroll=out.scrollTop;tabs.replaceChildren();extra.replaceChildren();body.replaceChildren();
  for(const [kind,label] of Object.entries(labels)){
   const n=kind==='all'?'':kind==='camera'?' '+local.length:rows[kind]===null?' …':' '+rows[kind].length;
   const tab=button(tabs,kind===mode?'on':'',label+n,()=>{mode=kind;field=0;limit=12;facilities();draw();out.scrollTop=0});
   tab.setAttribute('aria-pressed',String(kind===mode));
  }
  if(mode==='camera') ['전체 항목','개소명','관리번호'].forEach((name,i)=>button(extra,i===field?'on':'',name,()=>{field=i;limit=12;facilities();draw()}));
  function result(kind,title,sub,go){
   const b=button(body,'qs-row '+kind,'',()=>{setMeasureMode(null);go()});
   const badge=make(b,'span','qs-badge');badge.innerHTML=lineIcon(icons[kind]);badge.append(labels[kind]);
   const text=make(b,'span','qs-text');make(text,'strong','',title);if(sub)make(text,'small','',sub);make(b,'span','qs-arrow','›');
  }
  const localItem=m=>result('camera',m.name,'관리번호 '+m.mgmtId+' · '+(m.info[5]||''),()=>{parcelVersion++;parcelShapes.forEach(x=>x.setMap(null));parcelShapes=[];map.setLevel(2);map.setCenter(m.marker.getPosition());m.openInfo()});
  if(mode==='all'||mode==='camera')local.slice(0,mode==='all'?3:limit).forEach(localItem);
  for(const kind of ['address','place']){
   if(mode!=='all'&&mode!==kind)continue;
   if(rows[kind]===null){make(body,'p','qs-note',labels[kind]+' 검색 중…');continue}
   if(failed[kind])make(body,'p','qs-note',labels[kind]+' 검색에 연결하지 못했습니다.');
   rows[kind].slice(0,mode==='all'?3:Infinity).forEach(r=>result(kind,r.title,r.sub,()=>moveToAddr(r.y,r.x,r)));
  }
  if(mode==='all'&&local.length>3)button(body,'qs-more','CCTV '+local.length+'개소 모두 보기',()=>{mode='camera';draw();out.scrollTop=0});
  if(mode==='camera'&&local.length>limit)button(body,'qs-more','다음 결과 보기',()=>{limit+=30;draw()});
  if(!body.childElementCount)make(body,'p','qs-note','일치하는 결과가 없습니다.');
  out.scrollTop=scroll;
 }
 facilities();refreshSearchFilter=()=>{facilities();draw()};draw();
 quickLookup(kakao.maps,q,(kind,items,err)=>{
  if(version!==unifiedSearchVersion)return;
  if(kind==='address'&&!items.length&&q.length>=2){
   api('parcelSearch',{query:q}).then(data=>{
    if(version!==unifiedSearchVersion)return;
    rows.address=data.map(r=>({...r,title:r.address,sub:r.road||''}));draw();
   }).catch(()=>{if(version===unifiedSearchVersion){rows.address=[];failed.address=true;draw()}});return;
  }
  rows[kind]=items;failed[kind]=err;draw();
 });
}

function escapeHTML(value) {
 return String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const cctvImageCache={};
function cctvMarkerImage(done){
 if(cctvImageCache[String(done)])return cctvImageCache[String(done)];
 const stroke=done?'#475569':'#b7791f';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28"><rect x="2" y="2" width="24" height="24" rx="7" fill="white" fill-opacity=".96" stroke="#cbd5e1"/><g stroke="${stroke}" stroke-width="1.6" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M7 10l11-2 2 6-11 2zM12 16v4h7M20 10l2-1v5l-2-1"/></g></svg>`;
 return cctvImageCache[String(done)]=new kakao.maps.MarkerImage('data:image/svg+xml;base64,'+btoa(svg),new kakao.maps.Size(26,26),{offset:new kakao.maps.Point(13,13)});
}
function openRV(panoId,position,fullscreen=false) {
 const panel=document.getElementById('roadview-container'); panel.style.display='block';
 if(fullscreen&&!panel.classList.contains('rv-full'))toggleRVFullscreen();
 rv.setPanoId(panoId,position); updateRvMarker(position,0);
 requestAnimationFrame(()=>rv.relayout());
}
let rvFloatingStyle='';
function toggleRVFullscreen() {
 const panel=document.getElementById('roadview-container'),btn=document.getElementById('rv-expand');
 const full=!panel.classList.contains('rv-full');
 if(full){rvFloatingStyle=panel.style.cssText;panel.classList.add('rv-full');document.body.classList.add('roadview-maximized');
  for(const [key,value] of Object.entries({left:'0px',top:'0px',right:'0px',bottom:'0px',width:'100%',height:'100%','max-width':'none','max-height':'none'}))panel.style.setProperty(key,value,'important');
 }else{panel.classList.remove('rv-full');document.body.classList.remove('roadview-maximized');panel.style.cssText=rvFloatingStyle;}
 btn.textContent=full?'↙':'⛶';btn.setAttribute('aria-label',full?'로드뷰 원래 크기':'로드뷰 전체화면');
 requestAnimationFrame(()=>{rv.relayout();if(!full){facilityRoadview?.relayout();constrainFacility();}});
}
function resizeRVStep(direction){
 const panel=document.getElementById('roadview-container');if(panel.classList.contains('rv-full'))toggleRVFullscreen();
 const area=document.getElementById('view-area').getBoundingClientRect(),r=panel.getBoundingClientRect();
 const w=Math.max(Math.min(280,area.width-24),Math.min(area.width-24,r.width+direction*100));
 const h=Math.max(Math.min(200,area.height-24),Math.min(area.height-24,r.height+direction*70));
 panel.style.setProperty('width',w+'px','important');panel.style.setProperty('height',h+'px','important');
 panel.style.right='auto';panel.style.left=Math.max(12,Math.min(r.left-area.left,area.width-w-12))+'px';
 panel.style.setProperty('top',Math.max(12,Math.min(r.top-area.top,area.height-h-12))+'px','important');
}
kakao.maps.event.addListener(rv,'position_changed',()=>{
 if(document.getElementById('roadview-container').style.display!=='block')return;
 const pos=rv.getPosition();updateRvMarker(pos,rv.getViewpoint().pan);map.panTo(pos);
});
(() => {
 const panel=document.getElementById('roadview-container'),area=document.getElementById('view-area');
 const bar=document.getElementById('rv-titlebar'),grip=document.getElementById('rv-resize');
 let operation=null;
 const clamp=(v,min,max)=>Math.max(min,Math.min(v,Math.max(min,max)));
 function constrain() {
  if(panel.classList.contains('rv-full')||panel.style.display!=='block')return;
  const a=area.getBoundingClientRect(),p=panel.getBoundingClientRect();
  if(panel.style.left){panel.style.left=clamp(p.left-a.left,0,a.width-p.width)+'px';panel.style.top=clamp(p.top-a.top,0,a.height-p.height)+'px';}
 }
 for(const [handle,resize] of [[bar,false],[grip,true]]) {
  handle.addEventListener('pointerdown',e=>{
   if(panel.classList.contains('rv-full')||e.target.closest('button')&&!resize)return;
   const p=panel.getBoundingClientRect(),a=area.getBoundingClientRect();
   operation={id:e.pointerId,x:e.clientX,y:e.clientY,left:p.left-a.left,top:p.top-a.top,w:p.width,h:p.height,resize};
   handle.setPointerCapture(e.pointerId);e.preventDefault();
  });
  handle.addEventListener('pointermove',e=>{
   if(!operation||operation.id!==e.pointerId)return;
   const o=operation,a=area.getBoundingClientRect(),dx=e.clientX-o.x,dy=e.clientY-o.y;
   if(o.resize){
    const right=o.left+o.w;const width=clamp(o.w-dx,Math.min(240,right),right);
    panel.style.right='auto';panel.style.left=(right-width)+'px';
    panel.style.setProperty('width',width+'px','important');
    panel.style.setProperty('height',clamp(o.h+dy,180,a.height-o.top)+'px','important');
   }else{
    panel.style.right='auto'; panel.style.left=clamp(o.left+dx,0,a.width-o.w)+'px';
    panel.style.setProperty('top',clamp(o.top+dy,0,a.height-o.h)+'px','important');
   }
  });
  const end=()=>{operation=null;}; handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
 }
 grip.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||panel.classList.contains('rv-full'))return;
  e.preventDefault();const p=panel.getBoundingClientRect(),a=area.getBoundingClientRect();
  panel.style.setProperty('width',clamp(p.width+(e.key==='ArrowRight'?20:e.key==='ArrowLeft'?-20:0),240,a.width)+'px','important');
  panel.style.setProperty('height',clamp(p.height+(e.key==='ArrowDown'?20:e.key==='ArrowUp'?-20:0),180,a.height)+'px','important');constrain();
 });
 new ResizeObserver(()=>{if(panel.style.display==='block')rv.relayout();}).observe(panel);
 new ResizeObserver(constrain).observe(area);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.style.display==='block'){e.preventDefault();if(panel.classList.contains('rv-full'))toggleRVFullscreen();else closeRV();}});
 for(const [id,label]of [['btnRoadmap','지도'],['btnSkyview','스카이뷰']])document.getElementById(id).textContent=label;
})();


(() => {
 const icon=path=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
 const paths=['<circle cx="12" cy="6" r="3"/><path d="M7 20v-5a5 5 0 0110 0v5M12 12v8"/>','<path d="M12 5v14M5 12h14"/>','<path d="M5 12h14"/>','<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="1.5"/><path d="M12 12l6-6"/>'];
 document.querySelectorAll('.zoom-controls .zoom-btn').forEach((el,i)=>{el.innerHTML=icon(paths[i]);el.setAttribute('role','button');el.tabIndex=0;el.setAttribute('aria-label',['로드뷰','지도 확대','지도 축소','반경 측정'][i]);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click();}});});
 document.querySelector('.my-location-btn').innerHTML=icon('<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>');
})();

    function showMapLoadStatus(message,retry=false){
 let el=document.getElementById('map-load-status');if(!el){el=document.createElement('div');el.id='map-load-status';document.getElementById('view-area').append(el);}
 el.replaceChildren(document.createTextNode(message));
 if(retry){const btn=document.createElement('button');btn.textContent='다시 불러오기';btn.style.marginLeft='10px';btn.onclick=loadData;el.append(btn);}
 }
    // Float menu above a full-viewport map; keep all existing individual searches.
    const floatingSidebar=document.getElementById('sidebar');
    const pageHeader=document.querySelector('header');
    const editorButton=document.getElementById('editBtn');
    document.getElementById('view-area').append(editorButton,document.querySelector('.my-location-btn'));
    editorButton.setAttribute('title','마커 위치 수정 (관리자)');editorButton.setAttribute('aria-label','마커 위치 수정');
    const lineIcon=paths=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
    editorButton.innerHTML=lineIcon('<path d="M14 5l5 5M4 20l5-1L20 8a2 2 0 00-5-5L4 14z"/>');
    pageHeader.querySelector('.home-btn')?.remove();pageHeader.querySelector('.header-right')?.remove();
    const scroller=document.createElement('div');scroller.id='floating-menu-scroll';
    [...floatingSidebar.children].filter(x=>x.id!=='sidebarToggle').forEach(x=>scroller.append(x));
    const searchBox=document.createElement('form');searchBox.className='unified-search';searchBox.innerHTML='<div class="unified-input"><input id="unified-query" aria-label="통합검색" placeholder="주소 · 장소 · 개소명 · 관리번호" autocomplete="off"><button aria-label="통합검색 실행">'+lineIcon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/>')+'</button></div><small>CCTV · 주소 · 장소를 한 번에 검색합니다</small>';searchBox.onsubmit=e=>{e.preventDefault();unifiedSearch();};
    searchBox.querySelector('input').addEventListener('input',()=>{unifiedSearchVersion++;refreshSearchFilter=null;unifiedResults.replaceChildren()});
    const unifiedResults=document.createElement('div');unifiedResults.id='unified-results';unifiedResults.setAttribute('aria-live','polite');
    const dashboard=scroller.querySelector('.dashboard');
    const regionSection=scroller.querySelector('#regionMenu').parentElement;
    dashboard.after(regionSection);regionSection.after(searchBox,unifiedResults);
    floatingSidebar.prepend(pageHeader);floatingSidebar.append(scroller);
    const menuIcons={regionMenu:['지역 통계','<path d="M4 20h16M6 16v-5M12 16V4M18 16V8"/>']};
    Object.entries(menuIcons).forEach(([id,[label,path]])=>{const button=document.getElementById(id).previousElementSibling;button.innerHTML='<span class="menu-label">'+lineIcon(path)+'<span>'+label+'</span></span>'+lineIcon('<path d="M8 10l4 4 4-4"/>');});
    const bannerArea=scroller.querySelector('.sidebar-extension');
    const sidebarButton=document.getElementById('sidebarToggle');sidebarButton.textContent='‹';sidebarButton.setAttribute('aria-label','메뉴 접기 또는 펼치기');sidebarButton.setAttribute('aria-expanded','true');
    const distanceButton=document.createElement('button');distanceButton.id='distanceBtn';distanceButton.className='zoom-btn';distanceButton.title='거리 측정';distanceButton.setAttribute('aria-label','거리 측정');distanceButton.innerHTML=lineIcon('<path d="M4 18l6-10 10 8"/><circle cx="4" cy="18" r="2"/><circle cx="10" cy="8" r="2"/><circle cx="20" cy="16" r="2"/>');distanceButton.onclick=toggleDistance;document.querySelector('.zoom-controls').append(distanceButton);
    const toolbar=document.createElement('div');toolbar.id='measure-toolbar';toolbar.hidden=true;toolbar.innerHTML='<span id="measure-hint"></span><button id="finish-distance" onclick="finishDistance()">경로 완료</button> <button onclick="clearMeasurements()">측정 모두 지우기</button> <button onclick="setMeasureMode(null)">측정 종료</button>';document.body.append(toolbar);
    ['pointerdown','mousedown','touchstart','click'].forEach(t=>toolbar.addEventListener(t,blockMapEvent));
    requestAnimationFrame(()=>map.relayout());

let parcelShapes=[],parcelVersion=0,parcelSearchVersion=0;
function clearParcel(){parcelVersion++;parcelShapes.forEach(x=>x.setMap(null));parcelShapes=[];}
async function moveToAddr(y,x,parcel={}){
 const version=++parcelVersion;parcelShapes.forEach(x=>x.setMap(null));parcelShapes=[];
 if(searchCircle){searchCircle.setMap(null);searchCircle=null;}
 const pos=new kakao.maps.LatLng(Number(y),Number(x));map.setCenter(pos);map.setLevel(3);
 showMapLoadStatus('필지 경계를 조회하는 중…');
 try{const data=await getBoundary(parcel);if(version!==parcelVersion)return;
 const bounds=new kakao.maps.LatLngBounds();for(const f of data.features||[]){const g=f.geometry;if(!['Polygon','MultiPolygon'].includes(g?.type))throw Error('지원하지 않는 경계 형식');
 const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;
 for(const poly of polys){const path=poly.map(ring=>ring.map(([lng,lat])=>{if(!Number.isFinite(lng)||!Number.isFinite(lat))throw Error('잘못된 경계 좌표');const point=new kakao.maps.LatLng(lat,lng);bounds.extend(point);return point;}));parcelShapes.push(new kakao.maps.Polygon({map,path,strokeWeight:3,strokeColor:'#e5484d',strokeOpacity:1,fillColor:'#ef4444',fillOpacity:.17,zIndex:2}));}}
 if(!parcelShapes.length)throw Error('필지 경계 없음');map.setBounds(bounds,50,70,70,window.innerWidth>650&&!document.body.classList.contains('menu-hidden')?430:50);showMapLoadStatus('필지 경계 · '+(data.features[0].properties.addr||parcel.address||''));
 }catch(e){if(version!==parcelVersion)return;parcelShapes.forEach(x=>x.setMap(null));parcelShapes=[];showMapLoadStatus('경계 표시 불가: '+e.message);}
}
let areaMode=false,areaStart=null,areaRectangle=null,areaPopup=null,areaSelected=new Set();
function selectedMarkerImage(){
 if(selectedMarkerImage.cached)return selectedMarkerImage.cached;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30"><rect x="2" y="2" width="26" height="26" rx="8" fill="#0d9488" stroke="white" stroke-width="2"/><path d="M7 10l12-2 2 6-12 2zM12 16v5h7" stroke="white" stroke-width="1.7" fill="none"/></svg>';
 return selectedMarkerImage.cached=new kakao.maps.MarkerImage('data:image/svg+xml;base64,'+btoa(svg),new kakao.maps.Size(30,30),{offset:new kakao.maps.Point(15,15)});
}
function clearAreaSelection(redraw=true){areaSelected.clear();areaRectangle?.setMap(null);areaRectangle=null;areaPopup?.setMap(null);areaPopup=null;if(redraw)applyMarkerVisibility(visibleAssetMarkers);}
function setAreaMode(on){
 if(on)closeFacility();
 if(on&&isEditMode){alert('마커 위치 수정 모드를 먼저 종료해 주세요.');return;}
 areaMode=on;areaStart=null;document.getElementById('area-surface').hidden=!on;document.getElementById('area-hint').hidden=!on;document.getElementById('areaBtn').classList.toggle('active',on);
 document.getElementById('area-drag').style.display='none';if(on){setMeasureMode(null);if(isRvMode)closeRV();clearAreaSelection();}
}
function areaPoint(e){const r=document.getElementById('map').getBoundingClientRect();return {x:Math.max(0,Math.min(r.width,e.clientX-r.left)),y:Math.max(0,Math.min(r.height,e.clientY-r.top))};}
function finishArea(a,b){
 const proj=map.getProjection(),p1=proj.coordsFromContainerPoint(new kakao.maps.Point(a.x,a.y)),p2=proj.coordsFromContainerPoint(new kakao.maps.Point(b.x,b.y));
 const south=Math.min(p1.getLat(),p2.getLat()),north=Math.max(p1.getLat(),p2.getLat()),west=Math.min(p1.getLng(),p2.getLng()),east=Math.max(p1.getLng(),p2.getLng());
 const bounds=new kakao.maps.LatLngBounds(new kakao.maps.LatLng(south,west),new kakao.maps.LatLng(north,east));
 const visible=new Set(visibleAssetMarkers),picked=markers.filter(m=>{const p=m.marker.getPosition();return visible.has(m.marker)&&p.getLat()>=south&&p.getLat()<=north&&p.getLng()>=west&&p.getLng()<=east;});
 areaSelected=new Set(picked.map(m=>m.mgmtId));applyMarkerVisibility(visibleAssetMarkers);
 areaRectangle=new kakao.maps.Rectangle({map,bounds,strokeWeight:2,strokeColor:'#0d9488',fillColor:'#14b8a6',fillOpacity:.08,zIndex:1});
 const box=document.createElement('div');box.className='area-summary';const close=document.createElement('button');close.className='area-close';close.textContent='×';close.setAttribute('aria-label','영역 선택 해제');close.onclick=()=>clearAreaSelection();
 const title=document.createElement('strong');const total=picked.reduce((n,m)=>n+(parseInt(m.info[2],10)||0),0);title.textContent=picked.length.toLocaleString()+'개소 · '+total.toLocaleString()+'대';
 const note=document.createElement('small');note.textContent='현재 필터 · 지도 등록대수 기준';const detail=document.createElement('button');detail.className='area-detail';detail.textContent='상세 리스트 보기';detail.disabled=!picked.length;
 detail.onclick=()=>{const fragment=encodeURIComponent(JSON.stringify({v:1,ids:[...areaSelected],cameras:total}));location.href=(window.AREA_ASSET_PAGE||'list.html')+'#area='+fragment;};box.append(close,title,note,detail);['click','pointerdown','mousedown','touchstart','dblclick'].forEach(t=>box.addEventListener(t,blockMapEvent));
 areaPopup=new kakao.maps.CustomOverlay({map,position:new kakao.maps.LatLng(north,(west+east)/2),content:box,yAnchor:0,zIndex:30,clickable:true});
}
function installAreaTool(){
 const btn=document.createElement('button');btn.id='areaBtn';btn.className='zoom-btn';btn.title='영역 선택 · 개소/대수 집계';btn.setAttribute('aria-label','영역 선택');btn.innerHTML=lineIcon('<path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5M7 7h10v10H7z"/>');btn.onclick=()=>setAreaMode(!areaMode);document.querySelector('.zoom-controls').append(btn);
 const surface=document.createElement('div');surface.id='area-surface';surface.hidden=true;surface.innerHTML='<div id="area-drag"></div>';document.getElementById('view-area').append(surface);
 const hint=document.createElement('div');hint.id='area-hint';hint.hidden=true;hint.textContent='지도 위를 드래그하여 영역 선택 · Esc 취소';document.body.append(hint);
 surface.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();areaStart=areaPoint(e);surface.setPointerCapture(e.pointerId);};
 surface.onpointermove=e=>{if(!areaStart)return;const end=areaPoint(e),r=document.getElementById('area-drag');r.style.cssText='display:block;left:'+Math.min(areaStart.x,end.x)+'px;top:'+Math.min(areaStart.y,end.y)+'px;width:'+Math.abs(areaStart.x-end.x)+'px;height:'+Math.abs(areaStart.y-end.y)+'px';};
 surface.onpointerup=e=>{if(!areaStart)return;const start=areaStart,end=areaPoint(e);setAreaMode(false);if(Math.abs(start.x-end.x)<5||Math.abs(start.y-end.y)<5)return;finishArea(start,end);};surface.onpointercancel=()=>setAreaMode(false);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&areaMode)setAreaMode(false);});
}

installAreaTool();
let facilityAssetPromise=null,facilityVersion=0,facilityItem=null,facilityRoadview=null,facilityPano=null;
function getFacilityAssets(){if(window.previewRealCSV)return Promise.reject(Error('실제 CSV의 상세 자산자료는 운영 사이트에서 확인하세요.'));if(!facilityAssetPromise)facilityAssetPromise=api('assets').catch(e=>{facilityAssetPromise=null;throw e;});return facilityAssetPromise;}
function summarizeFacility(data,id){
 const h=data[0].map(x=>String(x).trim()),idx=h.indexOf('관리번호'),type=h.indexOf('CCTV종류');if(idx<0||type<0)throw Error('자산자료의 관리번호/CCTV종류 열을 확인하세요.');
 const belongs=value=>{const s=String(value||'').trim();return s===id||(s.startsWith(id+'-')&&/^\d+$/.test(s.slice(id.length+1)));};
 const rows=window.siteLookup.get(id.trim())||[];if(!rows.length)throw Error('연결된 자산자료가 없습니다.');
 const result={fixed:0,ptz:0,fish:0,other:0,bell:'확인 필요',total:rows.length};
 rows.forEach(r=>{const t=String(r[type]||'').replace(/\s/g,'');if(['고정형','고정','FIXED'].includes(t.toUpperCase()))result.fixed++;else if(['회전형','회전','PTZ'].includes(t.toUpperCase()))result.ptz++;else if(['어안형','어안'].includes(t))result.fish++;else result.other++;});
 const meaningful=v=>{const s=String(v||'').trim();return s&&!['-','없음','미설치','N','X','0','미확인'].includes(s.toUpperCase());};
 const maker=h.indexOf('비상벨제조사');result.bell=maker>=0&&rows.some(r=>meaningful(r[maker]))?'설치':'미설치';return result;
}
function poleCameraLayout(s){
 const upper=[...Array(s.fixed).fill('fixed'),...Array(s.other).fill('other')];
 const lower=[...Array(s.ptz).fill('ptz'),...Array(s.fish).fill('fish')];
 const rows=Math.max(1,Math.ceil(upper.length/6),Math.ceil(lower.length/5));
 return {rows,height:Math.max(440,rows*120+250),cameras:[...upper.map((kind,i)=>({kind,x:310-(i%6)*38,y:110+Math.floor(i/6)*120-27,armY:110+Math.floor(i/6)*120,scale:.58})),...lower.map((kind,i)=>({kind,x:310-(i%5)*46,y:110+Math.floor(i/5)*120+46,armY:110+Math.floor(i/5)*120,scale:1}))]};
}
function poleSVG(s){
 const {rows,height,cameras}=poleCameraLayout(s);let shapes='';
 for(let row=0;row<rows;row++){const y=110+row*120;shapes+='<path d="M72 '+(y+3)+'H330" stroke="#b98519" stroke-width="14"/><path d="M72 '+y+'H330" stroke="#f4c950" stroke-width="8"/>';}
 cameras.forEach(({kind,x,y,armY,scale})=>{
 const below=kind==='ptz'||kind==='fish';
 shapes+='<path d="M'+x+' '+(below?armY+7:armY-4)+'V'+(below?y-22:y+10)+'" stroke="#64748b" stroke-width="3"/>';
 if(kind==='fixed')shapes+='<g data-camera="fixed" transform="translate('+x+' '+y+') scale('+scale+') rotate(-12)"><path d="M-27-8h48l7 8-5 19h-48z" fill="#f8fafc" stroke="#64748b" stroke-width="1.8"/><path d="M18-5h10v21H18z" fill="#334155"/><circle cx="23" cy="5" r="3" fill="#0f172a"/></g>';
 else if(kind==='ptz')shapes+='<g data-camera="ptz" transform="translate('+x+' '+y+')"><path d="M-22 0a22 22 0 0144 0v8h-44z" fill="#f8fafc" stroke="#64748b" stroke-width="1.5"/><path d="M-18 9a18 18 0 0036 0z" fill="#334155"/><circle cy="16" r="6" fill="#0f172a" stroke="#8092a7"/></g>';
 else if(kind==='fish')shapes+='<g data-camera="fish" transform="translate('+x+' '+(y-11)+')"><ellipse rx="23" ry="11" fill="#f8fafc" stroke="#64748b" stroke-width="2"/><ellipse rx="10" ry="7" fill="#334155"/></g>';
 else shapes+='<rect data-camera="other" x="'+(x-12)+'" y="'+(y-4)+'" width="24" height="17" rx="5" fill="#e2e8f0" stroke="#94a3b8" stroke-dasharray="3 2"/>';
 });
 const bell=s.bell==='설치'?'<g transform="translate(77 '+(height-145)+')"><rect x="-23" y="-30" width="52" height="85" rx="8" fill="#f6c744" stroke="#9a741b" stroke-width="2"/><rect x="-15" y="-22" width="36" height="35" rx="5" fill="#25394b"/><path d="M-6 3v-9a9 9 0 0118 0v9M-9 3h24" stroke="#f6c744" stroke-width="2" fill="none"/><circle cx="3" cy="34" r="8" fill="#e5484d" stroke="#a52b32"/></g>':'';
 return '<svg role="img" aria-label="설치 구성도: 고정 '+s.fixed+'대, 회전 '+s.ptz+'대, 어안 '+s.fish+'대, 기타 '+s.other+'대, 비상벨 '+s.bell+'" viewBox="0 0 370 '+height+'" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pole-metal"><stop stop-color="#dba526"/><stop offset=".4" stop-color="#ffe07b"/><stop offset="1" stop-color="#d79f1e"/></linearGradient></defs><ellipse cx="76" cy="'+(height-18)+'" rx="55" ry="10" fill="#cbd5e1" opacity=".55"/><rect x="59" y="28" width="30" height="'+(height-65)+'" rx="6" fill="url(#pole-metal)" stroke="#b88620"/><ellipse cx="74" cy="28" rx="15" ry="4" fill="#ffe38b" stroke="#b88620"/>'+shapes+'<rect x="54" y="110" width="40" height="13" rx="3" fill="#a6b2bd" stroke="#738190"/><rect x="54" y="'+(height-178)+'" width="40" height="12" rx="3" fill="#a6b2bd" stroke="#738190"/>'+bell+'<path d="M46 '+(height-44)+'h56l12 16H34z" fill="#94a3b8" stroke="#64748b"/><rect x="32" y="'+(height-29)+'" width="84" height="15" rx="2" fill="#bcc6d0"/></svg>';
}
function closeFacility(){facilityVersion++;facilityItem=null;facilityPano=null;document.getElementById('facility-panel').hidden=true;}
function openFacility(item){
 if(measureMode||areaMode)return;facilityItem=item;const version=++facilityVersion;const panel=document.getElementById('facility-panel');panel.hidden=false;infowindow.close();
 document.getElementById('facility-id').textContent=item.mgmtId;document.getElementById('facility-name').textContent=item.name;document.getElementById('facility-summary').textContent='자산정보를 불러오는 중…';document.getElementById('facility-pole').replaceChildren();
 getFacilityAssets().then(data=>{if(version!==facilityVersion)return;const s=summarizeFacility(data,item.mgmtId),el=document.getElementById('facility-summary');el.innerHTML='<div><small>고정카메라</small><b>'+s.fixed+'대</b></div><div><small>회전카메라</small><b>'+s.ptz+'대</b></div><div><small>비상벨</small><b class="'+(s.bell==='설치'?'bell-installed':'bell-unknown')+'">'+s.bell+'</b></div>';
 if(s.fish||s.other){const extra=document.createElement('p');extra.className='facility-extra';extra.textContent=[s.fish?'어안카메라 '+s.fish+'대':'',s.other?'기타/미분류 '+s.other+'대':''].filter(Boolean).join(' · ');el.append(extra);}
 document.getElementById('facility-pole').innerHTML=poleSVG(s);
 }).catch(e=>{if(version!==facilityVersion)return;const el=document.getElementById('facility-summary');el.textContent=e.message;const retry=document.createElement('button');retry.textContent='다시 조회';retry.onclick=()=>openFacility(item);el.append(retry);});
 openMedia40(item,version);requestAnimationFrame(()=>{fitFacilityAboveMarker();facilityRoadview?.relayout();});
}
function aim40(from,to){
 const rad=Math.PI/180,a=from.getLat()*rad,b=to.getLat()*rad,dl=(to.getLng()-from.getLng())*rad;
 const pan=(Math.atan2(Math.sin(dl)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(dl))/rad+360)%360;
 return {pan,tilt:8,zoom:0};
}
function loadFacilityRoadview(item,version,pin){
 const label=document.getElementById('facility-rv-status'),container=document.getElementById('facility-roadview'),expand=document.getElementById('facility-rv-expand');
 const pos=item.marker.getPosition();
 let attempt=0;
 const active=()=>version===facilityVersion;
 function nearby(){
  const req=++attempt;
  const guard=setTimeout(()=>{if(active()&&req===attempt)label.textContent='로드뷰 연결이 지연되고 있습니다.'},10000);
  rvc.getNearestPanoId(pos,100,pano=>{
   clearTimeout(guard);if(!active()||req!==attempt)return;
   if(!pano){label.textContent='주변 로드뷰가 없습니다. 현장사진을 확인하세요.';return}
   show(pano,pos,null);
  });
 }
 function show(id,point,saved){
  const request=++attempt;
  if(!facilityRoadview)facilityRoadview=new kakao.maps.Roadview(container);
  const r=facilityRoadview;
  let done=false;
  function stop(){
   done=true;clearTimeout(timeout);
   for(const evt of ['init','panoid_changed','position_changed'])kakao.maps.event.removeListener(r,evt,ready);
  }
  function fallback(){
   stop();if(!active()||request!==attempt)return;
   if(saved){label.textContent='저장된 위치를 찾지 못해 주변을 조회합니다.';nearby()}
   else label.textContent='로드뷰를 열 수 없습니다. 현장사진을 확인하세요.';
  }
  function ready(){
   if(done)return;
   if(!active()||request!==attempt){stop();return}
   if(String(r.getPanoId())!==String(id)||!r.getPosition())return;
   const actual=r.getPosition(),v=saved?{pan:saved.pan,tilt:saved.tilt,zoom:saved.zoom}:aim40(actual,pos);
   r.setViewpoint(v);stop();container.style.visibility='visible';label.hidden=true;expand.disabled=false;facilityPano={id,pos:actual};r.relayout();
  }
  const timeout=setTimeout(fallback,7500);
  for(const evt of ['init','panoid_changed','position_changed'])kakao.maps.event.addListener(r,evt,ready);
  try{r.relayout();const same=String(r.getPanoId())===String(id);r.setPanoId(id,point);if(same)requestAnimationFrame(ready)}catch(e){fallback()}
 }
 if(pin)show(pin.id,new kakao.maps.LatLng(pin.lat,pin.lng),pin);else nearby();
}
function constrainFacility(){
 const p=document.getElementById('facility-panel');if(p.hidden||!facilityItem)return;
 const point=map.getProjection().containerPointFromCoords(facilityItem.marker.getPosition()),rect=document.getElementById('map').getBoundingClientRect();
 const x=rect.left+point.x,y=rect.top+point.y,r=p.getBoundingClientRect();
 p.style.left=Math.max(rect.left+8,Math.min(x-r.width/2,innerWidth-r.width-8))+'px';
 p.style.top=Math.max(8,Math.min(y-r.height-24,innerHeight-r.height-8))+'px';
}
function fitFacilityAboveMarker(){
 const p=document.getElementById('facility-panel');if(p.hidden||!facilityItem)return;
 const point=map.getProjection().containerPointFromCoords(facilityItem.marker.getPosition());
 const height=p.getBoundingClientRect().height,rect=document.getElementById('map').getBoundingClientRect();
 const desiredY=Math.min(rect.height-24,height+40);
 if(point.y<desiredY)map.panBy(0,point.y-desiredY);
 constrainFacility();
}
function installFacilityPanel(){
 const panel=document.createElement('section');panel.id='facility-panel';panel.hidden=true;panel.setAttribute('aria-label','시설 상세');panel.innerHTML='<div id="facility-dragbar"><strong>시설 상세</strong><button id="facility-close" aria-label="시설 상세 닫기">×</button></div><div class="facility-body"><div class="facility-left"><button id="facility-link" title="이 개소의 자산 상세보기"><span><small id="facility-id"></small><strong id="facility-name"></strong></span><span class="facility-arrow">'+lineIcon('<path d="M9 5l7 7-7 7"/>')+'</span></button><div id="facility-summary" aria-live="polite"></div><div class="facility-rv-heading"><strong>주변 로드뷰</strong><button id="facility-rv-expand" disabled>크게 보기 ↗</button></div><div class="facility-rv-wrap"><div id="facility-roadview"></div><div id="facility-rv-status"></div></div></div><div class="facility-right"><strong>설치 구성도</strong><div id="facility-pole"></div></div></div>';
 document.body.append(panel);document.getElementById('facility-close').onclick=closeFacility;
 document.getElementById('facility-link').onclick=()=>{if(!facilityItem)return;if(window.previewRealCSV){alert('실제 자산 상세는 운영 사이트에서 확인하세요.');return;}location.href=(window.AREA_ASSET_PAGE||'list.html')+'#area='+encodeURIComponent(JSON.stringify({v:1,ids:[facilityItem.mgmtId],cameras:Number(facilityItem.info[2])||0}));};
 document.getElementById('facility-rv-expand').onclick=()=>{if(!facilityPano)return;
 const id=facilityRoadview.getPanoId(),point=facilityRoadview.getPosition(),angle=facilityRoadview.getViewpoint();
 function orient(){if(String(rv.getPanoId())!==String(id))return;rv.setViewpoint(angle);cleanup()}
 function cleanup(){for(const e of ['init','panoid_changed'])kakao.maps.event.removeListener(rv,e,orient)}
 for(const e of ['init','panoid_changed'])kakao.maps.event.addListener(rv,e,orient);
 const same=rv.getPanoId()===id;openRV(id,point,true);if(same)requestAnimationFrame(orient);setTimeout(cleanup,9000);};
 window.addEventListener('resize',constrainFacility);
 kakao.maps.event.addListener(map,'bounds_changed',constrainFacility);
 new ResizeObserver(()=>{facilityRoadview?.relayout();constrainFacility();}).observe(document.getElementById('facility-roadview'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog[open]')&&!document.body.classList.contains('roadview-maximized'))closeFacility();});
}

installFacilityPanel();
const openMedia40=window.media40?.popup()||((item,version)=>loadFacilityRoadview(item,version,null));
window.media40?.index().catch(()=>{});
let assetLinkMapReady=false;
function openLinkedAsset(){
 if(!assetLinkMapReady)return;
 const id=new URLSearchParams(location.hash.slice(1)).get('site');if(id===null)return;
 if(!id.trim()||id.length>100){showMapLoadStatus('지도 연결 관리번호 형식을 확인하세요.');return;}
 const matches=markers.filter(item=>item.mgmtId.trim()===id.trim());
 if(matches.length!==1){showMapLoadStatus(matches.length?'같은 관리번호의 지도 자료가 여러 개 있습니다. 관리번호를 확인하세요.':'관리번호 '+id+'에 해당하는 지도 위치가 없습니다. 지도 자료의 관리번호와 좌표를 확인하세요.');return;}
 const item=matches[0];setMeasureMode(null);setAreaMode(false);setCompletionFilter('전체');map.setLevel(2);map.setCenter(item.marker.getPosition());item.openInfo();
}
window.addEventListener('hashchange',openLinkedAsset);

    authReady.then(loadData).catch(e=>showMapLoadStatus(e.message,true));
