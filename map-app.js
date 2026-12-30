

    
    // 1. 기본 설정
    const map = new kakao.maps.Map(document.getElementById('map'), { center: new kakao.maps.LatLng(lightOptions.lat??37.1995, lightOptions.lng??126.8312), level: lightOptions.level||4 });
    const clusterer=new kakao.maps.MarkerClusterer({map,averageCenter:true,minLevel:lightOptions.cluster||6,gridSize:65,minClusterSize:2,texts:n=>'<span class="cluster-count">'+n.toLocaleString()+'</span><span class="cluster-caption">CCTV</span>',styles:[{width:'54px',height:'54px',background:'linear-gradient(145deg,#2487eb,#155bc5)',color:'#fff',border:'3px solid #ffffff',borderRadius:'18px',textAlign:'center',lineHeight:'normal',fontSize:'12px',fontWeight:'700',boxShadow:'0 0 0 5px #2276d52b,0 4px 12px #12366055'}]});
    let visibleAssetMarkers=[],last214=null;
    const norm199=x=>String(x||'').normalize('NFKC').replace(/[‐‑‒–—−]/g,'-').replace(/[\s\u200b\ufeff]/g,'').toLowerCase()
    let active199=new Map(),faultSites199=new Set()
    let clusters240=[]
    const red240=new WeakSet()
    function paintGroups240(groups){
      if(!Array.isArray(groups))return
      clusters240=groups
      for(const g of groups){
        const node=g.getClusterMarker?.()?.getContent?.()
        if(!node?.querySelector)continue
        const label=node.querySelector('.cluster-caption')
        if(!label)continue
        const count=g.getMarkers().filter(m=>red240.has(m)).length
        label.textContent=count?'장애 '+count:'CCTV'
        node.style.background=count?'#cf213b':'linear-gradient(145deg,#2487eb,#155bc5)'
      }
    }
    kakao.maps.event.addListener(clusterer,'clustered',paintGroups240)
    function update199(){
      const codes=new Set((window.faults199||[]).map(norm199).filter(Boolean))
      const next=new Set(),matched=new Set()
      if(codes.size)for(const [id,keys] of active199)for(const k of keys)if(codes.has(k)){next.add(String(id));matched.add(k)}
      const previous=faultSites199;faultSites199=next
      const status=document.getElementById('fault240')
      if(status){
       const state=window.faultStatus240
       status.hidden=!state||state==='hidden'||(state==='error'&&!window.currentUser?.dispatchAllowed)
       status.textContent=state==='error'?'장애 조회 실패 · 재시도 예정':state==='missing'?'장애 정보 미수신 · 서버 버전 확인':state==='ok'?'● 미처리 장애 '+next.size+'개소'+(codes.size>matched.size?'  ·  미연결 번호 '+(codes.size-matched.size)+'건':''):''
      }
      for(const m of markers){
        const has=next.has(m.mgmtId)
        if(has)red240.add(m.marker);else red240.delete(m.marker)
        if(previous.has(m.mgmtId)!==has)m.marker.setImage(image214(m))
      }
      paintGroups240(clusters240)
    }
    window.addEventListener('faults199',update199)
    window.addEventListener('pagehide',()=>{window.faultStatus240='hidden';window.faults199=[];update199()})

    function applyMarkerVisibility(items){
      visibleAssetMarkers=items;clusterer.clear();markers.forEach(item=>item.marker.setMap(null));
      markers.forEach(m=>m.marker.setImage(image214(m)));
      if(isEditMode)items.forEach(marker=>marker.setMap(map));else{const selectedMarkers=new Set(markers.filter(m=>m.marker===last214||areaSelected.has(m.mgmtId)).map(m=>m.marker));clusterer.addMarkers(items.filter(m=>!selectedMarkers.has(m)));items.filter(m=>selectedMarkers.has(m)).forEach(m=>m.setMap(map));}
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
        const content=document.getElementById(id);content.previousElementSibling.setAttribute('aria-expanded',String(content.classList.toggle('show')));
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
 const groups=masterGroups(data);window.siteLookup=new Map();active199.clear();
 const out=[['관리번호','개소명','수량','통신망','최초설치','주소','위도','경도','','거치방식','목적구분','구','행정동','준공여부']];
 for(const g of groups){const v=n=>g.get(g.head,n),lat=+v('위도'),lng=+v('경도');
 if(!g.id||!(lat>=30&&lat<=45&&lng>=120&&lng<=135))continue;
 window.siteLookup.set(g.id,g.rows);active199.set(g.id,g.rows.map(row=>norm199(g.get(row,'관리번호'))));
 out.push([g.id,v('개소명'),g.rows.length,v('통신망'),v('최초설치'),['구','행정동','동/리','번지'].map(v).filter(Boolean).join(' '),lat,lng,'',v('거치방식'),v('목적구분'),v('구'),v('행정동'),v('준공여부')]);}
 update199();window.omittedSites=groups.length-out.length+1;return out;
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
                    image: cctvMarkerImage(faultSites199.has(String(mgmtId))?'fault':String(isDone).trim() === '준공')});
                const openInfo = () => openFacility({mgmtId:String(mgmtId),name:String(name),marker,info:row});

                kakao.maps.event.addListener(marker, 'click', openInfo);
                if(faultSites199.has(String(mgmtId)))red240.add(marker);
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
        pickedGu='';pickedDong='';renderStats(stats);
    }

const districtPaths={"만세구": "M296.82,426.75L297.44,428.02L295.7,427.29L296.82,426.75ZM84.97,416.4L84.34,417.09L84.25,414.81L85.9,414.11L84.97,416.4ZM92.71,406.54L87.92,411.58L86.93,409.39L93.97,400.22L94.32,402.87L96.85,405.38L97.78,404.98L97.92,406.04L95.59,405.68L94.51,406.86L95.24,405.01L92.77,406.5L93.81,407.16L92.71,406.54ZM91.29,394.5L90.48,389.95L91.51,390.45L92.01,392.83L91.29,394.5ZM156.9,333.34L156.9,333.34ZM70.75,329.9L74.38,330.86L75.67,340.53L75.62,344.07L72.98,350.74L73.04,355.69L71.88,356.27L71.26,353.68L72.7,350.5L72.26,346.77L70.48,344.21L71.7,340.27L70.39,337.88L70.75,329.9ZM70.54,329.68L68.55,328.93L68.64,327.51L70.23,327.65L70.54,329.68ZM231.7,324.66L233.29,324.38L231.7,324.66ZM229.87,324.76L229.65,323.0L229.87,324.76ZM158.47,322.6L157.66,321.92L158.01,320.3L160.55,319.8L160.12,320.73L160.88,320.79L158.47,322.6ZM60.59,317.83L60.25,317.01L60.59,317.83ZM227.47,313.57L227.47,313.57ZM223.66,310.68L223.66,310.68ZM194.27,284.76L194.27,284.76ZM187.85,284.65L188.9,285.64L188.5,289.35L187.85,284.65ZM204.56,278.74L205.47,279.52L204.56,278.74ZM200.07,278.38L200.02,279.13L200.07,278.38ZM151.6,265.48L151.34,266.6L151.6,265.48ZM198.67,262.3L197.99,263.29L198.67,262.3ZM151.07,261.7L150.73,263.64L147.88,266.23L151.07,261.7ZM207.96,249.32L207.96,249.32ZM206.45,248.56L208.74,248.61L206.93,250.4L205.67,249.82L206.45,248.56ZM177.0,233.84L178.74,234.38L177.0,233.84ZM174.77,233.13L176.4,233.57L174.77,233.13ZM173.77,233.68L174.1,232.84L173.77,233.68ZM177.11,236.68L178.18,236.13L177.74,237.52L181.78,238.33L179.65,240.39L177.53,246.9L169.04,255.84L166.88,260.7L164.63,240.61L163.93,240.47L164.72,237.78L170.74,230.93L170.31,233.28L170.69,232.17L171.57,232.48L170.99,234.82L172.95,235.97L173.63,233.9L174.38,235.98L177.11,236.68ZM206.5,229.03L210.29,230.8L208.49,231.05L211.41,233.56L208.68,233.78L206.5,229.03ZM201.82,219.68L201.06,220.74L201.82,219.68ZM225.97,203.63L225.97,203.63ZM212.07,197.67L212.07,197.67ZM214.23,194.64L214.23,194.64ZM217.84,195.74L215.45,194.02L216.65,193.25L217.88,193.86L217.84,195.74ZM205.83,142.94L204.07,141.36L202.28,136.18L202.36,127.94L203.94,126.92L204.44,129.97L207.34,129.83L208.32,131.36L206.36,134.59L205.34,140.32L205.83,142.94ZM199.64,120.41L199.52,118.83L199.64,120.41ZM326.31,116.87L326.45,115.95L327.35,116.16L326.31,116.87ZM328.26,116.41L328.25,115.51L329.41,115.93L328.26,116.41ZM290.5,115.52L290.5,115.52ZM233.8,117.71L233.08,116.87L234.09,115.05L235.87,117.13L233.8,117.71ZM328.65,114.77L328.23,113.83L329.35,113.61L328.65,114.77ZM338.64,114.46L334.31,111.75L335.79,112.13L337.62,110.57L338.64,114.46ZM267.03,107.38L266.2,106.67L267.42,106.79L267.03,107.38ZM340.4,104.19L340.4,104.19ZM333.19,99.38L332.35,98.37L333.19,99.38ZM286.11,93.73L286.11,93.73ZM291.81,88.86L291.81,88.86ZM225.48,92.73L222.99,91.1L232.43,82.06L236.77,80.42L239.07,82.45L240.09,85.12L236.09,90.78L225.48,92.73ZM308.19,81.03L306.29,78.78L301.96,78.13L301.82,75.99L303.59,75.03L303.96,72.47L306.83,70.84L308.52,71.41L309.6,73.42L313.78,73.23L313.42,77.19L314.71,78.82L314.29,79.53L310.02,79.28L308.19,81.03ZM253.42,196.85L251.56,194.1L252.23,191.99L253.87,190.95L254.39,187.57L259.74,181.16L251.13,180.4L250.39,178.71L250.7,180.73L249.57,181.3L247.13,190.22L243.28,189.09L242.12,187.6L236.19,190.65L235.89,195.53L233.74,197.4L233.54,200.0L230.43,201.88L228.83,201.23L225.7,196.54L224.0,191.43L221.66,189.0L220.56,184.33L223.15,179.32L221.31,176.88L222.21,175.18L224.53,176.05L225.78,175.44L227.96,172.25L227.51,170.99L228.48,171.6L232.86,170.08L234.35,166.66L229.55,160.33L229.56,158.18L225.17,156.78L222.74,158.11L222.01,154.48L219.54,152.71L220.29,151.94L219.52,147.46L215.69,144.86L219.66,139.65L218.52,137.46L216.86,137.04L216.93,134.6L217.4,136.23L221.8,135.37L222.58,138.45L224.13,139.79L228.15,137.14L229.99,137.62L231.36,135.24L234.04,133.6L238.74,118.35L241.37,117.51L244.38,114.88L246.47,110.16L248.4,110.11L252.93,112.39L258.59,111.95L260.37,114.01L263.18,113.43L265.01,117.15L265.02,116.4L270.56,116.95L272.11,116.11L279.55,121.11L290.73,118.54L291.39,122.18L292.82,124.16L293.27,122.9L295.04,122.26L300.15,129.06L302.67,128.52L304.4,125.22L308.34,121.67L309.67,123.22L313.71,120.69L315.28,122.96L318.48,121.7L326.5,121.81L328.82,125.5L327.19,127.6L328.2,129.72L335.16,129.38L336.71,131.86L336.82,135.21L334.84,135.89L338.71,135.52L338.57,143.5L334.55,143.46L334.57,144.74L333.22,144.81L333.21,146.0L329.65,149.87L327.43,149.88L329.19,150.88L333.08,146.53L336.76,145.56L338.39,146.44L337.61,149.14L338.79,154.81L336.93,158.91L335.66,159.56L336.37,161.56L339.77,156.3L339.06,131.24L344.13,130.11L346.72,130.57L349.55,134.19L350.04,147.94L355.15,152.03L356.05,157.24L354.42,161.46L345.1,171.3L343.62,171.9L337.88,170.57L338.43,172.19L344.45,172.92L345.88,175.01L344.42,179.51L347.11,183.07L346.53,186.35L341.06,185.12L340.38,186.12L332.42,185.38L331.2,183.49L332.21,186.29L340.31,186.44L340.82,185.41L347.0,186.82L347.73,188.76L346.51,190.79L347.57,190.2L348.33,187.1L347.3,184.84L348.31,182.26L346.39,178.21L347.58,175.13L348.03,174.18L350.86,175.11L351.8,176.58L352.81,175.78L350.53,173.24L349.56,173.59L348.96,171.96L353.65,167.39L355.0,167.47L355.66,163.1L356.6,163.77L358.5,163.01L359.12,158.97L357.71,157.83L361.95,153.15L359.45,150.02L357.48,150.61L352.07,143.72L352.25,134.29L365.42,136.74L365.44,134.08L364.08,133.62L365.66,131.6L363.95,120.51L369.86,114.59L367.79,110.77L368.71,106.5L366.31,103.25L368.62,100.74L371.85,100.74L373.27,97.73L380.89,100.01L382.36,101.91L384.35,101.79L387.99,104.08L390.59,102.5L390.11,100.25L387.62,100.9L384.05,91.91L385.66,92.35L383.85,91.64L382.37,88.79L378.18,87.27L378.08,86.35L379.51,86.72L381.48,84.78L382.89,79.83L382.84,64.42L392.95,64.39L397.51,66.36L401.21,69.15L405.86,75.0L408.51,85.58L410.04,88.17L420.83,89.51L421.23,95.22L423.66,99.5L425.77,102.06L430.43,104.92L431.8,107.63L430.61,113.3L433.01,113.63L434.58,112.18L435.91,114.26L435.26,118.64L433.75,116.14L430.07,113.69L428.9,108.99L430.24,108.31L426.05,104.24L421.42,109.3L417.0,117.11L417.57,121.39L416.13,121.78L415.43,123.29L413.5,122.7L409.12,125.98L408.61,134.91L409.56,138.27L405.39,147.57L407.23,149.84L409.11,149.67L410.72,156.86L411.82,157.51L418.75,156.68L419.36,154.19L423.41,154.11L424.6,157.09L427.16,158.7L430.76,158.68L434.36,161.5L436.93,159.98L435.97,162.9L436.81,166.42L436.16,170.35L434.88,171.85L436.38,172.58L439.41,171.85L439.81,174.01L441.5,174.7L441.2,178.4L444.95,181.19L449.05,181.1L450.63,183.95L454.27,184.39L454.14,186.84L455.92,187.53L454.17,192.17L454.74,194.79L450.83,201.16L452.54,201.9L454.48,201.12L456.84,203.75L463.26,206.5L466.22,211.61L467.35,211.59L467.2,210.83L469.94,211.47L469.62,209.65L472.15,207.12L472.58,207.92L473.63,205.67L477.27,206.17L482.18,205.2L483.36,207.94L487.44,211.34L488.31,213.33L489.51,213.6L489.22,210.74L490.66,209.96L494.53,210.46L495.88,212.69L500.18,213.0L501.82,214.41L504.81,212.74L506.54,214.02L511.67,213.37L517.82,216.62L516.98,219.55L518.33,221.95L519.04,231.04L518.8,232.17L516.86,232.49L517.21,234.24L514.55,236.7L517.27,240.78L517.45,244.35L516.27,245.89L521.7,247.95L518.86,249.73L512.71,251.12L512.08,257.84L511.06,259.14L513.06,261.35L511.97,264.01L517.4,268.37L520.58,265.77L521.23,263.34L524.02,260.28L523.74,259.37L529.41,257.55L537.68,260.55L538.09,262.22L538.29,264.03L536.37,266.75L534.8,273.8L533.32,275.61L528.86,277.81L528.01,284.75L532.88,284.32L536.07,281.23L540.02,282.41L543.67,285.33L544.68,283.4L547.52,283.67L548.11,274.65L550.84,274.68L555.7,277.09L556.46,281.51L558.69,282.05L559.26,284.33L562.72,285.68L564.57,282.58L570.04,284.24L575.37,282.67L576.51,284.08L578.86,283.88L582.05,285.58L586.34,284.45L587.69,286.26L590.64,287.12L590.65,297.07L594.55,300.44L596.23,303.91L600.21,305.38L603.43,304.33L606.31,304.82L607.86,306.28L607.61,311.87L610.75,313.36L610.06,316.12L611.15,317.92L609.08,320.07L608.45,324.7L606.46,323.53L605.63,324.3L607.0,326.1L609.06,326.51L609.42,324.96L609.96,326.08L609.06,327.41L604.64,327.01L606.03,331.05L609.05,332.11L610.79,331.07L611.8,333.08L606.68,333.18L605.89,334.78L606.97,337.42L609.24,338.57L609.0,341.03L606.12,341.11L605.96,343.29L607.0,344.02L608.62,343.19L608.74,345.5L607.51,346.44L609.2,348.08L607.66,350.06L609.94,351.27L607.87,352.78L609.45,358.22L606.65,360.55L605.96,362.65L608.72,364.44L611.64,368.63L609.85,370.85L607.28,366.87L600.36,366.27L601.77,371.1L605.65,375.95L607.03,379.44L606.0,381.38L600.81,381.07L600.17,382.04L603.08,386.69L607.71,388.95L607.92,391.62L606.54,392.8L600.19,391.11L596.99,392.98L596.12,390.84L593.54,389.73L582.87,391.1L575.31,387.48L572.07,393.48L570.07,395.29L565.72,394.92L563.58,393.34L560.0,394.77L551.83,393.92L549.61,400.77L551.13,402.38L551.23,404.4L544.59,405.46L542.44,404.77L541.66,405.77L531.33,402.95L529.95,396.45L527.8,394.92L520.33,398.97L516.83,399.12L515.49,397.61L511.98,398.5L507.9,393.72L501.01,392.93L500.17,390.25L500.73,386.97L496.82,389.28L496.08,392.0L492.81,392.65L491.82,394.14L484.09,396.51L475.49,396.54L475.32,400.68L473.25,406.83L468.14,417.46L443.77,459.69L437.39,467.82L426.84,473.79L417.38,475.17L374.89,475.13L375.44,470.31L372.78,467.72L372.07,456.91L365.25,451.09L319.51,450.91L317.98,449.32L317.83,446.51L316.8,446.48L317.84,446.46L317.83,440.79L315.8,444.18L316.45,445.92L315.65,444.49L316.28,442.99L314.29,441.05L314.54,432.3L317.88,423.24L326.98,413.46L299.93,387.02L297.31,388.61L298.01,389.67L296.91,388.78L298.67,385.8L241.52,329.31L240.38,329.26L241.68,328.29L241.52,326.75L233.21,324.99L238.32,325.37L238.48,322.23L232.08,321.61L230.83,322.86L231.87,321.57L236.65,321.55L241.77,323.44L243.58,320.01L239.91,305.47L237.23,302.18L234.94,296.26L232.54,295.32L231.48,296.38L230.26,293.6L236.79,288.36L237.17,284.85L236.15,284.78L236.2,283.0L238.64,283.05L240.8,277.28L242.33,275.69L246.29,275.79L245.57,275.57L254.49,271.58L256.99,274.05L257.91,272.72L252.56,268.67L250.68,264.53L240.41,259.34L225.3,265.94L218.71,264.53L214.24,267.63L211.96,267.29L211.35,268.79L206.92,269.54L205.53,267.98L203.99,268.9L202.04,268.09L202.78,265.3L206.37,265.36L211.45,261.44L215.12,256.82L215.22,254.68L212.88,252.28L210.33,242.01L208.23,238.12L211.24,235.65L214.0,236.05L216.29,232.13L215.91,231.15L220.05,227.32L221.21,222.31L219.79,220.06L220.49,218.52L221.83,217.15L223.03,218.44L225.72,217.3L221.78,215.07L221.02,212.89L213.86,215.31L212.9,216.51L211.64,216.21L207.13,222.11L208.43,223.11L206.67,225.4L205.31,226.63L202.53,226.64L201.63,225.07L202.73,223.7L200.71,221.08L202.44,223.37L203.99,220.6L203.01,219.44L204.27,220.41L205.99,218.16L206.85,218.82L208.78,215.4L203.19,213.45L210.52,214.81L214.12,207.04L216.18,206.2L229.24,210.83L231.54,209.91L233.12,205.57L237.57,204.06L237.74,202.11L241.34,199.96L250.4,196.7L253.42,196.85ZM362.58,242.02L361.52,241.07L360.98,241.68L363.78,243.82L362.2,248.0L359.09,252.17L348.56,262.02L327.92,264.57L319.68,267.66L303.88,282.93L289.32,300.59L276.08,312.6L265.06,320.83L254.8,325.36L251.48,324.48L249.03,322.05L251.79,324.98L249.09,324.62L244.83,325.88L245.16,326.58L242.08,326.83L242.01,328.3L244.84,329.11L244.51,331.06L258.26,343.68L258.5,345.04L327.1,412.64L335.28,409.32L336.52,412.19L335.82,408.96L342.58,406.69L345.36,409.82L349.76,409.39L349.56,408.66L345.53,408.72L345.21,407.51L342.2,405.63L342.68,402.1L344.34,398.08L348.77,398.61L348.11,399.83L350.5,395.62L354.61,393.57L353.34,393.35L353.37,391.59L355.89,390.69L353.59,390.99L353.1,390.25L352.96,388.47L355.15,386.1L354.31,385.48L351.5,388.85L351.78,394.38L348.16,397.58L345.12,396.02L346.82,390.58L344.59,395.78L343.3,396.15L342.0,400.34L338.02,400.45L334.51,402.29L332.77,394.88L336.13,393.95L335.2,388.86L336.63,388.98L335.11,388.11L335.51,379.04L334.26,377.15L336.83,375.6L336.56,372.47L337.57,370.31L336.38,367.34L337.54,364.27L338.92,364.69L339.43,361.19L338.51,356.53L340.51,355.7L343.31,346.37L344.54,346.5L342.54,342.45L344.12,338.59L341.21,343.24L338.56,342.52L337.19,340.82L337.13,339.29L337.94,339.29L328.86,331.37L331.38,321.75L335.34,316.73L336.85,313.11L345.2,304.44L345.04,307.8L347.63,306.8L350.21,300.87L357.3,296.95L361.85,300.36L362.68,304.7L371.77,305.95L373.07,297.81L379.21,291.87L385.37,292.24L386.8,290.54L389.51,289.82L391.56,291.1L391.87,289.72L397.11,284.72L387.01,282.36L382.87,271.27L382.13,271.77L379.52,269.61L376.79,269.17L371.54,272.07L371.21,273.3L367.22,274.16L367.59,276.74L367.3,274.73L364.4,273.12L357.69,272.64L356.03,271.54L359.09,270.48L361.07,267.87L363.61,268.03L364.44,267.16L367.48,268.29L364.85,267.33L368.42,264.84L368.9,267.14L368.59,264.83L369.66,264.36L370.07,265.31L372.21,263.11L373.17,261.24L372.69,259.91L375.06,256.71L380.07,254.42L381.69,254.38L381.84,255.86L381.84,253.81L378.98,254.9L378.37,253.05L375.31,254.0L374.57,253.14L375.51,252.04L374.56,253.06L373.07,251.99L372.79,246.47L377.59,244.77L373.4,244.79L377.83,241.49L373.75,243.72L370.69,242.6L370.1,240.65L368.61,240.71L369.52,235.55L375.85,233.69L375.85,232.85L370.95,233.44L372.96,231.04L375.57,230.2L375.85,231.12L375.68,230.09L373.48,229.89L373.78,226.16L375.85,226.0L374.0,225.46L375.37,219.29L374.3,217.25L375.98,212.89L376.97,212.09L378.53,212.97L377.5,212.04L376.13,212.6L378.37,207.08L377.28,207.05L374.29,215.07L370.83,214.79L373.42,219.77L372.39,221.78L366.63,219.81L371.5,222.38L371.48,228.54L364.73,239.52L363.88,243.18L362.58,242.02ZM216.2,135.06L215.43,66.11L200.17,65.64L182.96,70.93L179.28,74.1L182.39,70.83L200.65,65.22L215.79,65.78L216.2,135.06ZM205.98,61.57L205.98,61.57ZM199.52,57.49L198.79,56.66L199.8,55.98L200.38,57.17L199.52,57.49ZM194.7,50.74L194.92,50.0L194.7,50.74ZM249.25,330.72L250.02,332.46L249.25,330.72ZM333.99,315.74L333.0,316.21L333.99,315.74ZM372.82,215.04L374.41,215.14L373.33,217.33L372.04,216.72L372.82,215.04Z", "효행구": "M592.92,203.96L594.32,200.15L594.02,197.97L587.89,191.24L588.36,189.62L587.03,186.99L588.08,182.5L594.0,180.19L598.57,179.65L600.89,177.37L605.48,177.58L608.55,173.36L609.94,174.12L611.7,173.4L616.16,176.99L615.24,167.04L616.05,166.12L622.47,165.41L621.03,162.82L623.92,162.52L619.9,161.05L618.96,158.85L616.35,158.82L615.27,157.17L614.55,157.54L615.31,159.1L614.18,158.88L612.69,162.57L611.47,162.19L609.37,163.88L608.65,160.81L607.42,160.65L608.68,158.66L602.84,155.59L600.38,155.56L600.13,154.12L599.07,154.99L599.15,152.25L596.98,151.24L596.81,152.53L595.29,151.46L595.37,153.32L593.84,154.21L593.55,156.27L589.25,153.75L586.91,156.56L586.8,158.26L583.96,157.14L579.71,159.33L576.16,157.83L573.84,150.39L561.89,142.94L562.26,138.49L560.16,132.88L556.33,129.96L555.86,125.59L553.63,124.52L552.74,122.17L553.04,119.75L549.15,117.19L543.08,118.28L536.34,118.06L532.25,112.27L530.31,111.88L529.13,103.52L527.45,100.43L529.08,97.92L526.13,96.83L527.86,89.25L526.97,86.8L523.58,82.43L521.69,82.1L515.51,76.34L511.16,68.28L509.39,69.19L502.25,69.54L495.58,67.37L487.87,72.75L487.94,73.71L486.4,74.46L486.47,76.54L484.0,78.47L482.63,81.22L478.55,79.19L477.63,80.33L473.36,78.75L473.31,77.66L470.0,75.89L468.06,77.63L467.83,80.18L463.65,84.47L462.04,84.92L461.31,83.3L456.11,81.64L451.53,81.91L450.08,83.09L450.11,85.43L451.51,86.47L450.34,90.91L452.32,94.68L454.48,92.96L459.93,91.84L465.64,87.94L464.92,90.69L462.35,90.61L459.92,92.8L452.23,95.55L444.75,94.88L444.19,96.57L447.71,96.72L449.82,104.02L452.57,102.79L454.1,103.68L453.91,104.83L455.72,106.37L454.08,107.44L456.25,109.67L456.5,113.27L460.17,114.37L464.73,112.36L466.65,114.89L474.21,117.66L473.67,118.49L468.31,116.46L464.23,113.14L461.25,113.71L460.43,115.43L456.44,114.04L453.6,107.37L454.12,105.96L452.44,104.6L450.75,105.58L448.63,104.56L447.84,101.28L445.99,99.05L444.63,99.96L442.55,99.54L440.83,101.73L438.06,102.6L435.87,104.66L437.72,107.12L434.68,111.02L435.74,112.9L437.01,112.89L435.83,119.09L432.94,115.38L430.07,113.69L428.9,108.99L430.24,108.31L426.05,104.24L421.42,109.3L417.0,117.11L417.57,121.39L416.13,121.78L415.43,123.29L413.5,122.7L409.12,125.98L408.61,134.91L409.56,138.27L405.39,147.57L407.23,149.84L409.11,149.67L410.72,156.86L411.82,157.51L418.75,156.68L419.36,154.19L423.41,154.11L424.6,157.09L427.16,158.7L430.76,158.68L434.36,161.5L436.93,159.98L435.97,162.9L436.81,166.42L436.16,170.35L434.88,171.85L436.38,172.58L439.41,171.85L439.81,174.01L441.5,174.7L441.2,178.4L444.95,181.19L449.05,181.1L450.63,183.95L454.27,184.39L454.14,186.84L455.92,187.53L454.17,192.17L454.74,194.79L450.83,201.16L452.54,201.9L454.48,201.12L456.84,203.75L463.26,206.5L465.39,210.99L466.91,211.9L467.2,210.83L469.94,211.47L469.62,209.65L472.15,207.12L472.58,207.92L473.63,205.67L477.27,206.17L482.18,205.2L483.36,207.94L487.44,211.34L488.31,213.33L489.51,213.6L489.22,210.74L490.66,209.96L494.53,210.46L495.88,212.69L500.18,213.0L501.82,214.41L504.81,212.74L506.54,214.02L511.67,213.37L517.82,216.62L516.98,219.55L518.33,221.95L519.04,231.04L518.8,232.17L516.86,232.49L517.21,234.24L514.55,236.7L517.27,240.78L517.45,244.35L516.27,245.89L521.7,247.95L518.86,249.73L512.71,251.12L512.08,257.84L511.06,259.14L513.06,261.35L511.97,264.01L517.4,268.37L520.58,265.77L521.23,263.34L524.02,260.28L523.74,259.37L529.41,257.55L537.68,260.55L538.09,262.22L538.29,264.03L536.37,266.75L534.8,273.8L533.32,275.61L528.86,277.81L528.01,284.75L532.88,284.32L536.07,281.23L540.02,282.41L543.67,285.33L544.68,283.4L548.12,283.37L547.23,280.51L548.68,274.11L555.7,277.09L556.46,281.51L558.69,282.05L559.26,284.33L562.72,285.68L564.57,282.58L570.04,284.24L575.37,282.67L576.51,284.08L578.86,283.88L582.05,285.58L586.34,284.45L587.69,286.26L590.64,287.12L590.35,295.84L592.04,298.85L594.55,300.44L596.78,304.41L601.4,305.47L603.43,304.33L606.87,305.11L608.31,307.11L607.61,311.87L608.46,312.65L608.88,310.58L611.55,311.2L610.71,308.44L613.17,309.24L612.39,307.72L613.05,307.04L621.01,307.23L622.07,306.17L631.19,304.32L639.59,299.58L646.07,298.73L647.16,296.84L652.54,295.7L653.11,294.61L651.12,293.28L650.78,290.7L648.97,288.39L647.47,283.11L647.95,279.57L646.11,277.72L646.38,275.53L643.88,270.6L643.88,268.65L647.15,265.58L646.17,261.39L643.25,259.09L642.36,254.95L640.26,252.39L638.15,252.29L634.82,249.54L630.76,248.46L626.87,249.07L622.06,247.76L618.69,247.98L613.06,241.37L605.86,238.39L605.69,234.97L610.49,229.84L611.87,231.3L609.98,233.79L611.59,234.64L614.32,233.23L616.94,230.05L617.14,228.58L614.09,227.31L617.45,223.71L618.42,219.79L613.38,215.71L610.52,216.71L607.67,211.98L605.21,209.95L596.05,209.06L593.77,210.04L592.44,205.79L592.92,203.96Z", "병점구": "M592.92,203.96L592.44,205.79L593.77,210.04L596.05,209.06L605.21,209.95L607.67,211.98L610.52,216.71L613.38,215.71L618.42,219.79L618.34,221.27L621.14,222.23L622.91,219.56L620.61,211.78L622.85,210.78L624.49,212.7L627.15,208.77L630.08,209.9L630.65,207.56L633.99,207.51L640.68,204.36L643.37,201.88L642.8,200.18L646.19,201.91L654.4,201.53L655.55,203.16L659.86,205.15L661.1,204.85L665.57,207.25L669.89,207.33L669.97,204.12L671.43,203.44L671.07,202.12L673.83,198.95L673.2,197.02L668.75,193.78L668.79,186.8L670.65,183.86L671.57,188.4L674.6,189.24L674.8,185.32L678.3,186.72L680.11,185.86L675.48,182.92L673.08,179.84L676.24,178.01L675.89,175.56L681.72,170.23L683.29,171.73L684.93,176.28L686.33,183.65L693.78,182.18L691.43,167.66L696.79,163.07L700.1,163.94L698.84,160.11L696.26,158.75L692.86,159.44L691.9,157.66L692.6,155.08L690.55,149.88L690.54,142.64L687.53,142.61L681.56,147.59L679.55,151.32L672.98,155.59L674.23,154.07L674.02,152.48L671.61,151.12L665.24,153.29L665.24,149.13L662.57,147.48L662.87,144.89L659.58,144.12L655.23,144.89L655.1,147.63L652.1,147.54L651.96,148.72L646.97,152.34L646.44,155.67L642.78,156.58L638.5,156.15L639.75,158.26L639.61,161.21L636.99,165.44L635.6,164.03L629.83,163.61L627.9,162.32L622.37,162.21L621.03,162.82L622.47,165.41L616.05,166.12L614.82,167.86L616.16,176.99L611.7,173.4L609.94,174.12L608.55,173.36L605.48,177.58L600.89,177.37L598.57,179.65L594.0,180.19L588.08,182.5L587.03,186.99L588.36,189.62L587.89,191.24L594.02,197.97L594.32,200.15L592.92,203.96Z", "동탄구": "M686.33,183.65L684.93,176.28L683.29,171.73L681.72,170.23L675.89,175.56L676.24,178.01L673.08,179.84L675.48,182.92L680.02,185.35L679.82,186.31L678.2,186.7L674.94,185.26L674.21,186.83L674.92,189.09L673.24,189.06L671.57,188.4L670.65,183.86L668.69,187.06L668.75,193.78L673.2,197.02L673.83,198.95L671.66,201.09L669.72,206.01L670.54,206.62L675.03,205.15L677.64,205.53L681.69,202.03L686.7,202.85L688.91,208.18L688.13,213.0L691.57,215.24L687.57,221.42L689.01,224.63L694.99,225.29L695.57,236.45L696.82,238.77L694.09,239.63L694.01,244.62L694.73,248.05L700.1,254.69L699.56,256.32L700.44,257.03L703.62,256.42L704.74,258.1L708.8,257.68L709.31,258.84L715.85,258.71L716.17,259.71L722.66,262.26L726.35,266.95L726.87,270.19L725.52,272.17L727.39,273.08L727.76,276.02L729.18,277.64L728.71,280.15L731.52,281.14L732.66,286.69L735.65,286.45L737.27,285.21L740.28,285.96L741.29,283.9L744.57,282.61L748.73,282.73L750.36,284.09L751.44,282.72L754.2,283.19L757.14,281.57L760.64,281.44L760.83,278.54L762.7,276.78L762.73,273.96L763.87,272.12L762.47,269.92L762.09,266.48L763.43,263.53L760.97,260.31L762.18,257.2L764.74,256.27L765.23,254.22L766.2,254.51L768.11,252.66L766.28,248.24L766.87,246.97L775.68,246.72L779.58,245.01L785.21,245.62L789.02,242.93L791.26,236.85L795.76,235.26L799.18,231.02L796.65,225.36L798.63,221.93L799.74,213.38L794.59,208.36L793.04,204.85L790.13,205.45L789.08,202.84L790.66,198.68L792.92,196.37L793.34,192.68L795.28,191.27L794.08,188.55L791.51,186.58L788.45,180.44L789.06,174.81L787.7,172.32L778.8,174.17L771.15,178.68L748.82,172.1L745.96,173.4L732.84,172.51L720.25,175.3L715.19,177.73L702.52,168.07L700.39,164.11L696.79,163.07L691.36,168.08L693.78,182.18L686.33,183.65Z"};
const districtPalette={'만세구':'#497ee2','효행구':'#169c94','병점구':'#8965ce','동탄구':'#f19b3d'};
let pickedGu='',pickedDong='';
function renderStats(stats,loading=false){
 const list=document.getElementById('regionList');list.replaceChildren();
 const make=(p,tag,cls,t='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=t;p.append(n);return n};
 const areas=Object.keys(districtPalette).concat(Object.keys(stats).filter(k=>!districtPalette[k]));
 const values=k=>Object.values(stats[k]||{}).reduce((a,b)=>a+b,0);
 const total=areas.reduce((s,k)=>s+values(k),0),fmt=n=>n.toLocaleString('ko-KR');
 const wrap=make(list,'div','rg-panel'),visual=make(wrap,'div','rg-visual'),rows=make(wrap,'div','rg-rows');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 860 530');svg.setAttribute('aria-label','화성시 4개 구 지도');visual.append(svg);
 const focus=make(visual,'div','rg-name'),amount=make(visual,'strong','rg-count');
 const sub=make(list,'div','rg-towns'),buttons=new Map(),paths=new Map();
 function display(k){
  focus.textContent=k||'화성시 전체';
  amount.textContent=loading?'조회 중':fmt(k?values(k):total)+'개소';
  for(const [name,p] of paths)p.style.opacity=!k||k===name?'1':'.32';
 }
 function paint(){
  display(pickedGu);sub.replaceChildren();
  for(const [name,b] of buttons)b.setAttribute('aria-pressed',String(name===pickedGu));
  if(!pickedGu)return;
  const district=pickedGu;
  const title=make(sub,'div','rg-town-title',district+'  ·  행정동별 개소');
  const all=make(title,'button','rg-all','구 전체');all.type='button';all.onclick=()=>{pickedDong='';paint();filterByRegion(district,null)};
  const grid=make(sub,'div','rg-grid');
  for(const [town,n] of Object.entries(stats[district]||{}).sort((a,b)=>b[1]-a[1])){
   const b=make(grid,'button','rg-town');b.type='button';make(b,'span','',town);make(b,'b','',fmt(n));
   b.setAttribute('aria-pressed',String(town===pickedDong));
   b.onclick=()=>{pickedDong=town;paint();filterByRegion(district,town)};
  }
 }
 function choose(k){
  if(!values(k))return;
  if(k===pickedGu){resetMarkers();return}
  pickedGu=k;pickedDong='';paint();filterByRegion(k,null);
 }
 for(const k of areas){
  const col=districtPalette[k]||'#8596ab',n=values(k),percent=total?n/total*100:0;
  if(districtPaths[k]){
   const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',districtPaths[k]);path.setAttribute('fill',col);path.setAttribute('fill-rule','evenodd');
   path.onclick=()=>choose(k);path.onmouseenter=()=>display(k);path.onmouseleave=()=>display(pickedGu);
   const tip=document.createElementNS(svg.namespaceURI,'title');tip.textContent=k+'  '+fmt(n)+'개소';path.append(tip);svg.append(path);paths.set(k,path);
  }
  const b=make(rows,'button','rg-gu');b.type='button';b.disabled=!n;b.style.setProperty('--tone',col);
  make(b,'i','rg-dot');make(b,'span','rg-label',k);make(b,'b','rg-value',loading?'—':fmt(n));make(b,'span','rg-share',loading?'':percent.toFixed(1)+'%');
  const track=make(b,'span','rg-track');make(track,'i','').style.width=percent+'%';
  b.setAttribute('aria-label',k+' '+fmt(n)+'개소 · 행정동 보기');
  b.onclick=()=>choose(k);b.onmouseenter=()=>display(k);b.onmouseleave=()=>display(pickedGu);buttons.set(k,b);
 }
 paint();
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
    clearParcel();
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
let menu210=null
function close210(){menu210?.remove();menu210=null}
document.addEventListener('pointerdown',e=>{if(!menu210?.contains(e.target))close210()},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape')close210()})
kakao.maps.event.addListener(map,'dragstart',close210)
kakao.maps.event.addListener(map,'zoom_changed',()=>{if(!menu210?.dataset.address)close210()})
kakao.maps.event.addListener(map,'rightclick',e=>{
 if(measureMode||draft){finishDistance();return}
 if(isEditMode||isRvMode||areaMode)return
 close210()
 const point=e.latLng,xy=map.getProjection().containerPointFromCoords(point),rect=document.getElementById('map').getBoundingClientRect()
 const el=menu210=document.createElement('div')
 el.style.cssText='position:fixed;z-index:99999;padding:12px;width:222px;box-sizing:border-box;background:white;color:#16335b;border:1px solid #dbe6f6;border-radius:16px;box-shadow:0 8px 32px #13345933;font:600 14px sans-serif'
 el.innerHTML='<button type="button">이 위치 주소 · 필지 확인</button><div style="margin:12px 4px 8px">주변 개소 확인</div><form><input aria-label="반경 미터" type="number" required min="1" max="5000" value="300" style="width:80px;padding:7px;border:1px solid #cedbed;border-radius:8px"> m <button>조회</button></form><small style="display:block;margin:8px 4px;color:#627899">현재 지도 필터 기준 · 1~5,000 m</small>'
 for(const b of el.querySelectorAll('button'))b.style.cssText='background:#eaf2ff;color:#1556af;font-weight:bold;border:0;padding:10px 14px;border-radius:9px;cursor:pointer'
 el.firstChild.style.width='100%'
 document.body.append(el)
 el.style.left=Math.max(6,Math.min(innerWidth-el.offsetWidth-6,rect.left+xy.x))+'px'
 el.style.top=Math.max(6,Math.min(innerHeight-el.offsetHeight-6,rect.top+xy.y))+'px'
 el.querySelector('form').onsubmit=event=>{event.preventDefault();const meters=Number(el.querySelector('input').value);close210();clearParcel();clearAreaSelection(false)
 const visible=new Set(visibleAssetMarkers),rad=Math.PI/180
 const picked=markers.filter(m=>{
 if(!visible.has(m.marker))return false
 const q=m.marker.getPosition(),h=Math.sin((q.getLat()-point.getLat())*rad/2)**2+Math.cos(q.getLat()*rad)*Math.cos(point.getLat()*rad)*Math.sin((q.getLng()-point.getLng())*rad/2)**2
 return 12742000*Math.asin(Math.sqrt(h))<=meters})
 areaSelected=new Set(picked.map(m=>m.mgmtId));applyMarkerVisibility(visibleAssetMarkers)
 areaRectangle=new kakao.maps.Circle({map,center:point,radius:meters,strokeWeight:2,strokeColor:'#2378ef',fillColor:'#337efa',fillOpacity:.12})
 summary210(picked,point,'반경 '+meters+' m · ')}
 el.firstChild.onclick=()=>{
 el.dataset.address='1'
 el.style.width='min(294px,calc(100vw - 20px))'
 el.style.lineHeight='1.5'
 el.innerHTML='<button aria-label="닫기" style="float:right;border:0;background:#edf4ff;color:#275596;cursor:pointer;font-size:16px;border-radius:5px">×</button><span style="color:#1764c1;font-size:12px">선택 위치</span><strong style="display:block;margin:6px 0;font-size:16px;overflow-wrap:anywhere">주소 확인 중…</strong><span style="display:block;color:#526782;font-size:13px"></span>'
 el.firstChild.onclick=close210
 const position211=()=>{el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,rect.left+xy.x+14))+'px';el.style.top=Math.max(8,Math.min(innerHeight-el.offsetHeight-8,rect.top+xy.y-el.offsetHeight-12))+'px'}
 position211();clearAreaSelection()
 clearParcel();const ver=parcelVersion,p=e.latLng
 showMapLoadStatus('선택한 위치의 주소 조회 중…')
 new kakao.maps.services.Geocoder().coord2Address(p.getLng(),p.getLat(),(rows,status)=>{
 if(ver!==parcelVersion||menu210!==el)return
 const r=rows?.[0],address=r?.address?.address_name
 if(status!=='OK'||!address){el.querySelector('strong').textContent='이 위치에는 지번 주소가 없습니다.';position211();showMapLoadStatus('이 위치에는 지번 주소가 없습니다.');return}
 el.querySelector('strong').textContent=address
 el.lastChild.textContent=r.road_address?.address_name||''
 position211()
 moveToAddr(p.getLat(),p.getLng(),{address,pnu:kakaoLotId(r.address),picked:true})
 })
 }

});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&measureMode)setMeasureMode(null);});
function kakaoLotId(a){
 if(!a)return '';
 const code=String(a.b_code||''),main=String(a.main_address_no||''),sub=String(a.sub_address_no??'');
 if(!/^\d{10}$/.test(code)||code==='0000000000'||!/^\d{1,4}$/.test(main)||Number(main)<1||!/^\d{0,4}$/.test(sub)||!['Y','N'].includes(a.mountain_yn))return '';
 return code+(a.mountain_yn==='Y'?'2':'1')+main.padStart(4,'0')+sub.padStart(4,'0');
}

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
    rows.push({title,pnu:kakaoLotId(r.address),address:addr||road,sub:[road,addr].filter((s,i,all)=>s&&s!==title&&all.indexOf(s)===i).join(' · '),x,y});
   }
   finish(rows,false);
  })}catch(e){finish([],true)}
 }
 run('address',cb=>new k.services.Geocoder().addressSearch(query,cb,{size:30}));
 run('place',cb=>new k.services.Places().keywordSearch(query,cb,{size:15}));
}


let unifiedSearchVersion=0,refreshSearchFilter=null;
const boundaryCache=new Map(),inFlight206=new Map()
function parcelLog206(timing){console.debug('[필지 ms]',timing)}
function getBoundary(p){
 const key=p.pnu||String(p.address||'').replace(/\s+/g,'')
 if(!key)return Promise.reject(Error('지번 정보 없음'))
 let hit=boundaryCache.get(key)
 if(!hit&&p.pnu)try{hit=JSON.parse(sessionStorage.getItem('lot210:'+key))}catch(e){}
 if(hit&&Date.now()-hit.time<900000){parcelLog206({cache:true});return Promise.resolve(hit.data)}
 if(inFlight206.has(key))return inFlight206.get(key)
 const start=performance.now()
 const task=api('parcelBoundary',{pnu:p.pnu||'',address:p.address||''}).then(data=>{
 parcelLog206({requestResponseMs:performance.now()-start,...data.timing})
 if(data?.features?.length){if(boundaryCache.size>=25)boundaryCache.delete(boundaryCache.keys().next().value);const entry={data,time:Date.now()};boundaryCache.set(key,entry)
 if(p.pnu)try{const keys=Object.keys(sessionStorage).filter(k=>k.startsWith('lot210:'));if(keys.length>=25)sessionStorage.removeItem(keys[0]);sessionStorage.setItem('lot210:'+key,JSON.stringify(entry))}catch(e){}}
 return data
 }).finally(()=>inFlight206.delete(key))
 inFlight206.set(key,task);return task
}
function warm206(items,query){
 const norm=x=>String(x||'').replace(/\s/g,'')
 const exact=items.filter(x=>norm(x.address)===norm(query)||norm(x.title)===norm(query))
 const row=items.length===1?items[0]:exact.length===1?exact[0]:null
 if(row)getBoundary(row).catch(()=>{})
}
function unifiedSearch(){clearParcel();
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
  const localItem=m=>result('camera',m.name,'관리번호 '+m.mgmtId+' · '+(m.info[5]||''),()=>{if(pickedGu)updateDashboard();clearParcel();map.setLevel(2);map.setCenter(m.marker.getPosition());m.openInfo()});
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
    warm206(data,q);rows.address=data.map(r=>({...r,title:r.address,sub:r.road||''}));draw();
   }).catch(()=>{if(version===unifiedSearchVersion){rows.address=[];failed.address=true;draw()}});return;
  }
  if(kind==='address')warm206(items,q);rows[kind]=items;failed[kind]=err;draw();
 });
}

function escapeHTML(value) {
 return String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
const cctvImageCache={};
function cctvMarkerImage(done){
 if(cctvImageCache[String(done)])return cctvImageCache[String(done)];
 const selected=done==='last'||done==='lastFault',color=done==='lastFault'?'#da3046':selected?'#8b38da':done==='fault'?'#da3046':done?'#3266ca':'#db8425'
 const size=selected?40:24
 const halo=selected?'<circle cx="12" cy="12" r="12" fill="#963aff" opacity=".27"/>':''
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24">'+halo+'<g transform="'+(selected?'translate(2.4 2.4) scale(.8)':'translate(0 0)')+'"><rect x="2" y="2" width="20" height="20" rx="5" fill="'+color+'" stroke="white" stroke-width="2"/><g transform="translate(5 5) scale(.5833)"><path d="M2 8l15-4 3 9-15 4z" fill="white"/><path d="M10 16l2 4h8v-4" stroke="white" stroke-width="2.5" fill="none"/></g></g></svg>'
 return cctvImageCache[String(done)]=new kakao.maps.MarkerImage('data:image/svg+xml;base64,'+btoa(svg),new kakao.maps.Size(size,size),{offset:new kakao.maps.Point(size/2,size/2)})
}
function image214(m){
 if(areaSelected.has(m.mgmtId))return selectedMarkerImage()
 return cctvMarkerImage(m.marker===last214?(faultSites199.has(m.mgmtId)?'lastFault':'last'):faultSites199.has(m.mgmtId)?'fault':m.isDone==='준공')
}
function highlight214(marker){
 if(last214===marker)return
 const previous=markers.find(m=>m.marker===last214),next=markers.find(m=>m.marker===marker)
 if(!next)return
 last214=marker
 if(previous){
  previous.marker.setImage(image214(previous));previous.marker.setZIndex(0)
  if(!isEditMode&&!areaSelected.has(previous.mgmtId)&&visibleAssetMarkers.includes(previous.marker))clusterer.addMarker(previous.marker)
 }
 if(!isEditMode&&!areaSelected.has(next.mgmtId))clusterer.removeMarker(marker)
 marker.setImage(image214(next));marker.setZIndex(8);marker.setMap(map)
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
    renderStats({},true);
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
 const pressed=performance.now(),request=getBoundary(parcel)
 const pos=new kakao.maps.LatLng(Number(y),Number(x));if(!parcel.picked){map.setCenter(pos);map.setLevel(3)}
 showMapLoadStatus((parcel.address||'')+' · 필지 조회 중…');
 try{const data=await request;if(version!==parcelVersion)return;const convert=performance.now(),paths=[];
 const bounds=new kakao.maps.LatLngBounds();for(const f of data.features||[]){const g=f.geometry;if(!['Polygon','MultiPolygon'].includes(g?.type))throw Error('지원하지 않는 경계 형식');
 const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;
 for(const poly of polys){const path=poly.map(ring=>ring.map(([lng,lat])=>{if(!Number.isFinite(lng)||!Number.isFinite(lat))throw Error('잘못된 경계 좌표');const point=new kakao.maps.LatLng(lat,lng);bounds.extend(point);return point;}));paths.push(path);}}
 const render=performance.now();for(const path of paths)parcelShapes.push(new kakao.maps.Polygon({map,path,strokeWeight:3,strokeColor:'#e5484d',strokeOpacity:1,fillColor:'#ef4444',fillOpacity:.17,zIndex:2}));
 if(!parcelShapes.length)throw Error('필지 경계 없음');map.setBounds(bounds,50,70,70,window.innerWidth>650&&!document.body.classList.contains('menu-hidden')?430:50);showMapLoadStatus('필지 경계 · '+(parcel.address||data.features[0].properties?.addr||''));
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(version===parcelVersion)parcelLog206({waitMs:convert-pressed,convertMs:render-convert,renderToFrameMs:performance.now()-render})}));
 }catch(e){if(version!==parcelVersion)return;parcelShapes.forEach(x=>x.setMap(null));parcelShapes=[];showMapLoadStatus((parcel.address||'')+' · 경계 표시 불가: '+e.message);}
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
 summary210(picked,new kakao.maps.LatLng(north,(west+east)/2),'')
}
function summary210(picked,position,prefix){
 const box=document.createElement('div');box.className='area-summary';const close=document.createElement('button');close.className='area-close';close.textContent='×';close.setAttribute('aria-label','영역 선택 해제');close.onclick=()=>clearAreaSelection();
 const title=document.createElement('strong');const total=picked.reduce((n,m)=>n+(parseInt(m.info[2],10)||0),0);title.textContent=picked.length.toLocaleString()+'개소 · '+total.toLocaleString()+'대';
 const note=document.createElement('small');note.textContent=prefix+'현재 필터 · 지도 등록대수 기준';const detail=document.createElement('button');detail.className='area-detail';detail.textContent='상세 리스트 보기';detail.disabled=!picked.length;
 detail.onclick=()=>{const fragment=encodeURIComponent(JSON.stringify({v:1,ids:[...areaSelected],cameras:total}));location.href=(window.AREA_ASSET_PAGE||'list.html')+'#area='+fragment;};box.append(close,title,note,detail);['click','pointerdown','mousedown','touchstart','dblclick'].forEach(t=>box.addEventListener(t,blockMapEvent));
 areaPopup=new kakao.maps.CustomOverlay({map,position,content:box,yAnchor:0,zIndex:30,clickable:true});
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
 if(measureMode||areaMode)return;highlight214(item.marker);facilityItem=item;const version=++facilityVersion;const panel=document.getElementById('facility-panel');panel.hidden=false;infowindow.close();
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
