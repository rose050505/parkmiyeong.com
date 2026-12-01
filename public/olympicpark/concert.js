// 관람객 「오늘 공연」 — 공연을 고르면 종료 예상 시각과 출차 몰림 3단계(직후 / 30분 뒤 / 60분 뒤).
// 지금은 시연용 예시 값. 실제 서비스는 「올림픽공원 2025 차량입출차, 공연, 날씨정보 등 연계 데이터」로
// 공연장 · 요일 · 시작 시각이 비슷한 지난 공연의 종료 뒤 출차 대수를 묶어 계산한다.
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // lv: 0 여유 · 1 보통 · 2 몰림 · 3 매우 몰림 (예시)
  const SHOWS = [
    { id: 'c1', hall: 'KSPO DOME', kind: '대형 콘서트', start: '19:00', run: 180, lv: [3, 1, 1], near: ['P01', 'P05', 'P03'] },
    { id: 'c2', hall: '올림픽홀', kind: '뮤지컬 · 공연', start: '19:30', run: 150, lv: [2, 0, 0], near: ['P11', 'P12', 'P13'] },
    { id: 'c3', hall: '티켓링크 라이브 아레나', kind: '콘서트', start: '18:00', run: 150, lv: [3, 1, 1], near: ['P13', 'P14', 'P04'] },
    { id: 'c4', hall: '88잔디마당', kind: '야외 페스티벌', start: '14:00', run: 420, lv: [3, 3, 2], near: ['P07', 'P08', 'P09'] },
  ];
  const LV = [['여유', 'l0'], ['보통', 'l1'], ['몰림', 'l2'], ['매우 몰림', 'l3']];
  const add = (hm, m) => { const [h, mm] = hm.split(':').map(Number); const t = h * 60 + mm + m; return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  let sel = 'c1';

  function best(s) { let i = 0; s.lv.forEach((v, k) => { if (k > 0 && v < s.lv[i]) i = k; }); return i; }
  function html() {
    const s = SHOWS.find(x => x.id === sel) || SHOWS[0];
    const end = add(s.start, s.run), b = best(s);
    const M = window.MAPDATA, SP = Object.fromEntries(M.spaces.map(x => [x.id, x]));
    const steps = [['공연 직후', end], ['30분 뒤', add(end, 30)], ['60분 뒤', add(end, 60)]];
    return `<section class="cx" id="cx">
      <h3>오늘 공연 <span class="tag demo">시연용 예시</span></h3>
      <div class="cxpick" role="tablist">${SHOWS.map(x => `<button role="tab" aria-selected="${x.id === s.id}" class="${x.id === s.id ? 'on' : ''}" data-cx="${x.id}"><b>${esc(x.hall)}</b><small>${esc(x.kind)} · ${esc(x.start)} 시작</small></button>`).join('')}</div>
      <p class="cxend">종료 예상 <b>${end}</b> <small>(${esc(s.start)} 시작 · 약 ${Math.round(s.run / 6) / 10}시간)</small></p>
      <ol class="cxlv">${steps.map(([t, hm], k) => `<li class="${LV[s.lv[k]][1]}${k === b ? ' best' : ''}"><span class="t">${t}<small>${hm}</small></span><span class="bar"><i style="width:${25 + s.lv[k] * 25}%"></i></span><span class="v">${LV[s.lv[k]][0]}</span></li>`).join('')}</ol>
      <p class="cxtip">${b === 0 ? '바로 나가도 괜찮아요.' : `바로 나가면 출차가 몰려요. <b>${steps[b][0]}(${steps[b][1]})</b>에 나가면 덜 붐벼요 — 그 사이 주변 가게에 들러 보세요.`}</p>
      ${b ? `<ul class="cxnear">${s.near.filter(id => SP[id]).map(id => `<li><button data-act="space" data-id="${id}"><b>${esc(SP[id].bld)}</b><small>${esc(SP[id].was)} · ${esc(SP[id].addr)}</small></button></li>`).join('')}</ul>` : ''}
      <p class="fine demo">시연용 예시 — 공연 · 시각 · 몰림 단계는 지어낸 값이에요. 실제 서비스는 「올림픽공원 2025 차량입출차, 공연, 날씨정보 등 연계 데이터」와 공연 · 대관 정보로 공연장 · 요일 · 시작 시각이 비슷한 지난 공연의 종료 뒤 출차를 묶어 계산해요.</p>
    </section>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cx]'); if (!b) return;
    sel = b.dataset.cx; const el = document.getElementById('cx'); if (el) el.outerHTML = html();
  });
  window.CONCERT = { html, SHOWS, add, LV };
})();
