// 공원 도우미 (시연판) — 모든 화면 오른쪽 아래. 규칙으로 답한다(서버 · AI 호출 없음).
// 실제 서비스는 한국체육산업개발 FAQ · 유실물 · 공연 · 대관 개방 데이터를 찾아 답한다. 지금 답은 시연용 안내 문구.
(function () {
  const A = window.APP, { esc } = A;
  const $ = s => document.querySelector(s);
  const log = [];
  document.body.insertAdjacentHTML('beforeend', `
    <button class="chatfab" id="chatFab" aria-label="공원 도우미 열기"><span class="cf-i">💬</span><span class="cf-t">공원 도우미</span></button>
    <section class="chatbox" id="chatBox" hidden role="dialog" aria-label="공원 도우미">
      <header><b>공원 도우미</b><span class="caimode">시연</span><button class="cx" data-c="close" aria-label="닫기">×</button></header>
      <div class="clog" id="chatLog" aria-live="polite"></div>
      <div class="cchips" id="chatChips"></div>
      <form class="cform" id="chatForm"><input id="chatIn" type="text" placeholder="예: 공연 끝나고 언제 나가요?" autocomplete="off" aria-label="도우미에게 묻기"><button class="csend">보내기</button></form>
    </section>`);
  const DEMO = '<br><small>이 답은 사이트 안내 문구예요. 주차, 분실, 공원 이용 질문은 공공데이터 자주 묻는 질문정보에서 찾아 답해요.</small>';
  const btn = (act, label, extra = '') => `<button class="chip" data-c="${act}"${extra}>${esc(label)}</button>`;
  const RULES = [
    [/출차|나가|주차|막혀|붐벼|언제/, () => { A.go('home'); const P = window.PARK, v = P && P.avgStage; return (v ? `실제 데이터(2024년 7월 입출차)로 보면 공연 있는 저녁엔 출차 정점 15분에 평균 <b>${v[0]}대</b>, <b>30분 뒤 ${v[1]}대</b>, 60분 뒤 ${v[2]}대가 나갔어요. <b>30분만 늦게 나가면 절반쯤</b>으로 줄어요. ` : '') + '첫 화면에 「공연 끝난 뒤 출차」를 열어 뒀어요. 그 30분은 지도의 주변 가게에서 보내 보세요.'; }],
    [/가게|먹|카페|밥|맛집|30분/, () => { A.go('home'); return '지도의 예시 가게를 누르면 그 근처 관람객 바람을 볼 수 있어요. 가게를 하신다면 왼쪽 주변 가게 화면에서 공연 달력을 보고 바람에 답할 수 있어요.'; }],
    [/유실|잃어|분실|두고/, () => '유실물 목록은 아직 연결하지 않았어요. 공원 안내센터나 홈페이지 유실물센터에서 찾을 수 있어요.'],
    [/바람|있으면|남기/, () => '지도에서 가게를 누르고 「공연 끝나고 이런 곳 있으면 — 바람 남기기」를 눌러 주세요. 공감이 모이면 주변 가게가 메뉴 · 영업시간으로 답해요.'],
    [/공연|일정|오늘|뭐 해/, () => { const S = window.SHOWS25; return S ? `2025년에는 올림픽공원에서 <b>${S.nDays}일</b> 공연이 있었어요(문화공공데이터광장 연계 데이터, 실제). 날짜별 공연 · 관람객 수는 「주변 가게」의 공연 달력과 「공원 운영팀」 표에서 볼 수 있어요. 올해 일정은 공연 · 대관 정보가 연결되면 채워요.` : '공연 일정은 공연 · 대관 정보 데이터로 채워요.'; }],
    [/사장|준비|내 가게|몇 개|만들/, () => '주변 가게는 왼쪽 「주변 가게」에서 공연 달력 · 종료 예상 시각을 보고 <b>공연 있는 날 / 없는 날</b> 기준으로 준비량을 정해요.' + btn('store', '주변 가게 열기')],
    [/운영|예보|실제/, () => '공원 운영팀은 왼쪽 「공원 운영팀」에서 공연별 출차 예보와 실제를 나란히 봐요.'],
  ];
  // 공공데이터포털 「자주 묻는 질문정보」(data/faq.js)에서 가장 닮은 질문 찾기 — 글자 두 개씩 겹치는 정도
  const bg = x => { const c = String(x).replace(/[^가-힣a-zA-Z0-9]/g, ''); const S = new Set(); for (let i = 0; i < c.length - 1; i++) S.add(c.slice(i, i + 2)); return S; };
  const STOP = new Set(['올림', '림픽', '픽공', '공원', '어떻', '떻게', '되나', '나요', '있나', '싶어', '어요', '알려', '려주', '주세', '세요', '어디', '디서', '디에', '얼마', '마예', '예요', '돼요', '가도', '해요', '아요', '고싶', '하고', '는데', '은데', '데요', '수있', '있어', '있는', '나여', '려요', '래요']);
  // 비교 전에 비슷한 말을 FAQ 낱말로 바꾼다
  const SYN = [[/분실물|잃어버|잃어 버|두고 왔|유실물/g, '분실 소지품'], [/반려동물|강아지|개를|애완/g, '반려견 애완동물'], [/주차\s*요금|주차비|요금\s*얼마|얼마/g, '주차장 이용 및 요금'], [/화장실|화장/g, '화장실'], [/몇 시까지|몇시까지|문 닫|운영 시간|개방/g, '이용시간'], [/담배|흡연/g, '금연'], [/날려|띄워|띄우/g, '비행']];
  const norm = t => SYN.reduce((x, [re, w]) => x.replace(re, ' ' + w + ' '), t);
  const FAQS = (window.FAQ || []).filter(f => !/미사/.test(f.q + f.c));
  function faqHit(t) {
    const Q = [...bg(norm(t))].filter(x => !STOP.has(x)); if (!Q.length) return null;
    let best = null;
    FAQS.forEach(f => { const T = bg(f.q), A = bg(f.a); const sc = Q.reduce((n, x) => n + (T.has(x) ? 2 : A.has(x) ? 0.5 : 0), 0) / Q.length - T.size * 0.004; if (!best || sc > best.sc) best = { f, sc }; });
    return best && best.sc >= 0.5 ? best.f : null;
  }
  const faqHTML = f => `<b>「${esc(f.q)}」</b><br>${esc(f.a.length > 260 ? f.a.slice(0, 260) + '…' : f.a)}<br><small>출처: 공공데이터포털 한국체육산업개발 자주 묻는 질문정보 (${esc(f.d)} 등록) — 실제 데이터</small>`;
  function answer(t) {
    if (!t || /^(안녕|hi|hello)/i.test(t.trim())) return '안녕하세요! 올림픽공원 <b>공연 끝난 뒤 출차</b> · <b>주변 가게</b> · <b>유실물</b>을 도와 드려요.';
    if (/창업|가게|카페|맛집|먹을|밥/.test(t)) { const r0 = RULES.find(([re]) => re.test(t)); if (r0) return r0[1]() + DEMO; }   // 가게 질문은 FAQ보다 사이트 안내 먼저
    const f = faqHit(t);
    if (f && !/언제 나가|출차|몇 시에 나/.test(t)) return faqHTML(f);
    const r = RULES.find(([re]) => re.test(t));
    if (r) return r[1]() + (f ? '<br><br>' + faqHTML(f) : '') + DEMO;
    return '아직 그 질문은 잘 몰라요. 「공연 끝나고 언제 나가요?」 「주차 요금은?」 「공연 보고 물건을 잃어버렸어요」처럼 물어봐 주세요.' + DEMO;
  }
  const CH = ['공연 끝나고 언제 나가요?', '주차장 이용 요금은?', '공연 보고 소지품을 잃어버렸어요', '근처에 늦게 여는 카페 있어요?'];
  function draw() {
    $('#chatLog').innerHTML = log.map(m => `<div class="cm ${m.who}">${m.html}</div>`).join(''); $('#chatLog').scrollTop = 1e6;
    $('#chatChips').innerHTML = CH.map(c => `<button class="chip ex" data-c="say" data-v="${esc(c)}">${esc(c)}</button>`).join('');
  }
  function say(t) { t = String(t || '').trim(); if (!t) return; log.push({ who: 'me', html: esc(t) }); log.push({ who: 'bot', html: answer(t) }); draw(); }
  function open() { $('#chatBox').hidden = false; $('#chatFab').hidden = true; if (!log.length) log.push({ who: 'bot', html: answer('안녕') }); draw(); $('#chatIn').focus(); }
  function close() { $('#chatBox').hidden = true; $('#chatFab').hidden = false; }
  $('#chatFab').onclick = open;
  $('#chatForm').onsubmit = e => { e.preventDefault(); const v = $('#chatIn').value; $('#chatIn').value = ''; say(v); };
  $('#chatBox').addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const c = b.dataset.c;
    if (c === 'close') return close();
    if (c === 'say') return say(b.dataset.v);
    if (c === 'store') { const d = document.querySelector('.door[data-act="mystore"]'); if (d) d.click(); return close(); }
  });
  window.CHAT = { open, say };
})();
