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

  // ---- 실제 데이터: 공공데이터포털 「올림픽공원 입출차 정보」 2024-07 (data/parking.js, tools/build_parking.py) ----
  let rsel = Math.max(0, ((window.PARK && window.PARK.evenings) || []).findIndex(e => e.shows.length));   // 처음엔 공연명이 확인된 저녁
  const hm = (start, k) => { const [h, m] = start.split(':').map(Number); const t = h * 60 + m + k * 15; return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  function spark(e, P) {
    const W = 300, H = 70, n = e.bins.length, mx = Math.max(...e.bins, ...P.base) * 1.08;
    const x = i => 4 + i * (W - 8) / (n - 1), y = v => H - 14 - v / mx * (H - 20);
    const line = arr => arr.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const lab = [0, 8, 16, 23].map(i => `<text x="${x(i)}" y="${H - 2}" font-size="9" text-anchor="${i ? (i === 23 ? 'end' : 'middle') : 'start'}" fill="#6b7280">${hm(P.binStart, i)}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" class="cxspark" role="img" aria-label="${e.date} 저녁 15분별 출차"><path d="${line(P.base)}" fill="none" stroke="#9aa1ab" stroke-width="1.5" stroke-dasharray="4 3"/><path d="${line(e.bins)}" fill="none" stroke="#d33a2c" stroke-width="2"/><circle cx="${x(e.p)}" cy="${y(e.bins[e.p])}" r="3" fill="#d33a2c"/>${lab}</svg>`;
  }
  // 2025 실제(EXIT25: 입출차 API + 공연 연계 API)가 있으면 그것을 먼저, 2024년 7월 파일(PARK)은 탭으로
  let ds = window.EXIT25 && window.EXIT25.evenings.length >= 3 ? '25' : '24';
  const DS = () => ds === '25' && window.EXIT25 && window.EXIT25.evenings.length ? window.EXIT25 : window.PARK;
  let sel25 = window.EXIT25 && window.EXIT25.evenings.length ? window.EXIT25.evenings.reduce((m, e, i, A) => e.aud > A[m].aud ? i : m, 0) : 0;
  const mon = d => `${+d.slice(5, 7)}월`;
  function realHTML() {
    const P = DS(); if (!P || !P.evenings.length) return '';
    const is25 = P === window.EXIT25, ri = is25 ? sel25 : rsel;
    const e = P.evenings[ri] || P.evenings[0], st = e.stage, mx = Math.max(...st, ...P.base);
    const bi = k => Math.min(P.base.length - 1, e.p + k * 2), pct = (a, b) => Math.round((1 - a / b) * 100);
    const av = P.avgStage;
    const tag = is25 ? `2025년 ${P.from === P.to ? mon(P.from) : mon(P.from) + '~' + mon(P.to)} 실제 입출차 기록` : '2024년 7월 실제 입출차 기록';
    const tabs = window.EXIT25 && window.EXIT25.evenings.length && window.PARK ? `<div class="cxyr"><button class="${is25 ? 'on' : ''}" data-cxy="25">2025년</button><button class="${is25 ? '' : 'on'}" data-cxy="24">2024년 7월</button></div>` : '';
    const showLine = e.shows.length ? (is25 ? ` · 이날 공연 ${e.shows.map(esc).join(', ')} (관람객 ${e.aud.toLocaleString()}명)` : ` · 이날 공연정보 파일의 공연: ${e.shows.map(esc).join(', ')}`) : '';
    return `<section class="cx real" id="cxr">
      <h3>공연 끝난 뒤 출차 <span class="tag real">${tag}</span></h3>${tabs}
      <div class="cxdays">${P.evenings.map((x, i) => `<button class="${i === ri ? 'on' : ''}" data-cxr="${i}">${+x.date.slice(5, 7)}/${+x.date.slice(8)} ${x.wd}</button>`).join('')}</div>
      <p class="cxend">저녁 출차 정점 <b>${e.peakAt}</b> <small>${is25 ? '정점 15분을 100으로 본 비율이에요' : `15분 동안 ${st[0]}대가 나갔어요`}${showLine}</small></p>
      <ol class="cxlv">${[['정점 15분', 0], ['30분 뒤', 1], ['60분 뒤', 2]].map(([t, k]) => `<li class="${st[k] > P.base[bi(k)] * 1.6 ? 'l3' : st[k] > P.base[bi(k)] * 1.15 ? 'l2' : 'l1'}${k === 1 ? ' best' : ''}"><span class="t">${t}<small>${hm(e.peakAt, k * 2)}</small></span><span class="bar"><i style="width:${Math.max(6, Math.round(st[k] / mx * 100))}%"></i></span><span class="v">${is25 ? Math.round(st[k] / st[0] * 100) : st[k] + '대'}</span></li>`).join('')}</ol>
      ${spark(e, P)}
      <p class="oplg"><span><i style="background:#d33a2c"></i>이날 15분별 출차</span><span><i style="background:#9aa1ab"></i>공연 없는 저녁 평균(${P.nNormal}일)</span></p>
      <p class="cxtip">공연 있는 저녁 ${P.nShow || P.evenings.length}일 평균으로 보면 ${is25 ? `정점 15분을 100으로 놓았을 때 30분 뒤 <b>${100 - pct(av[1], av[0])}</b>, 60분 뒤 <b>${100 - pct(av[2], av[0])}</b>이었어요.` : `정점 15분에 <b>${av[0]}대</b>, 30분 뒤 <b>${av[1]}대</b>(${pct(av[1], av[0])}% 적음), 60분 뒤 <b>${av[2]}대</b>(${pct(av[2], av[0])}% 적음)가 나갔어요.`} 30분만 늦게 나가도 훨씬 덜 붐벼요. 그 시간을 주변 가게에서 보내 보세요.</p>
      <p class="fine">${is25 ? `출처: 문화공공데이터광장 올림픽공원 2025 입출차정보와 2025 연계 데이터(공연명, 관람객 수). 전체 ${(P.total || 0).toLocaleString()}건 가운데 마감 전까지 받은 ${P.rows.toLocaleString()}건(${P.from}~${P.to})을 가공해서 비율로만 보여 줘요. 공연 있는 저녁은 연계 데이터에 18시 이후 공연이 있던 날이에요.` : `출처: ${esc(P.src)} ${P.rows.toLocaleString()}건 가공. 공연 있는 저녁은 18~24시 15분 출차 정점이 그달 중앙값(${P.medPeak}대)의 1.4배를 넘은 날로 골랐어요. 공연명은 공공데이터 영문 공연정보에 그날 날짜로 적힌 것만 붙였어요.`}</p>
    </section>`;
  }
  function best(s) { let i = 0; s.lv.forEach((v, k) => { if (k > 0 && v < s.lv[i]) i = k; }); return i; }
  function html() {
    const s = SHOWS.find(x => x.id === sel) || SHOWS[0];
    const end = add(s.start, s.run), b = best(s);
    const M = window.MAPDATA, SP = Object.fromEntries(M.spaces.map(x => [x.id, x]));
    const steps = [['공연 직후', end], ['30분 뒤', add(end, 30)], ['60분 뒤', add(end, 60)]];
    return `<div id="cxwrap">${realHTML()}<section class="cx" id="cx">
      <h3>공연장별 예보 <span class="tag demo">시연용 예시</span></h3>
      <div class="cxpick" role="tablist">${SHOWS.map(x => `<button role="tab" aria-selected="${x.id === s.id}" class="${x.id === s.id ? 'on' : ''}" data-cx="${x.id}"><b>${esc(x.hall)}</b><small>${esc(x.kind)} · ${esc(x.start)} 시작</small></button>`).join('')}</div>
      <p class="cxend">종료 예상 <b>${end}</b> <small>(${esc(s.start)} 시작 · 약 ${Math.round(s.run / 6) / 10}시간)</small></p>
      <ol class="cxlv">${steps.map(([t, hm], k) => `<li class="${LV[s.lv[k]][1]}${k === b ? ' best' : ''}"><span class="t">${t}<small>${hm}</small></span><span class="bar"><i style="width:${25 + s.lv[k] * 25}%"></i></span><span class="v">${LV[s.lv[k]][0]}</span></li>`).join('')}</ol>
      <p class="cxtip">${b === 0 ? '바로 나가도 괜찮아요.' : `바로 나가면 출차가 몰려요. <b>${steps[b][0]}(${steps[b][1]})</b>에 나가면 덜 붐벼요 — 그 사이 주변 가게에 들러 보세요.`}</p>
      ${b ? `<ul class="cxnear">${s.near.filter(id => SP[id]).map(id => `<li><button data-act="space" data-id="${id}"><b>${esc(SP[id].bld)}</b><small>${esc(SP[id].was)} · ${esc(SP[id].addr)}</small></button></li>`).join('')}</ul>` : ''}
      <p class="fine demo">시연용 예시 — 공연 · 시각 · 몰림 단계는 지어낸 값이에요. 실제 서비스는 「올림픽공원 2025 차량입출차, 공연, 날씨정보 등 연계 데이터」와 공연 · 대관 정보로 공연장 · 요일 · 시작 시각이 비슷한 지난 공연의 종료 뒤 출차를 묶어 계산해요.</p>
    </section></div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cx],[data-cxr],[data-cxy]'); if (!b) return;
    if (b.dataset.cxy) ds = b.dataset.cxy; else if (b.dataset.cxr != null) { if (DS() === window.EXIT25) sel25 = +b.dataset.cxr; else rsel = +b.dataset.cxr; } else sel = b.dataset.cx;
    const el = document.getElementById('cxwrap'); if (el) el.outerHTML = html();
  });
  window.CONCERT = { html, SHOWS, add, LV, hm };
})();
