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
  const DEMO = '<small>시연 답 — 실제 서비스는 한국체육산업개발 FAQ · 유실물 · 공연 · 대관 데이터를 찾아 답해요.</small>';
  const btn = (act, label, extra = '') => `<button class="chip" data-c="${act}"${extra}>${esc(label)}</button>`;
  const RULES = [
    [/출차|나가|주차|막혀|붐벼|언제/, () => { A.go('home'); return '공연을 고르면 <b>종료 예상 시각</b>과 <b>직후 / 30분 뒤 / 60분 뒤</b> 출차 몰림을 보여 드려요. 첫 화면의 「오늘 공연」을 열어 뒀어요. 덜 붐비는 때까지 주변 가게에 들러 보세요.'; }],
    [/가게|먹|카페|밥|맛집|30분/, () => { A.go('home'); return '지도의 가게(예시)를 누르면 그 근처 관람객 바람을 볼 수 있어요. 「오늘 공연」에서 덜 붐비는 시간을 보면 아래에 가까운 가게도 나와요.'; }],
    [/유실|잃어|분실|두고/, () => '잃어버린 물건은 공원 <b>유실물 정보</b>에서 날짜 · 장소 · 물건 종류로 찾아 드리는 기능이에요(실제 서비스에서 유실물 개방 데이터와 연결). 지금은 시연이라 목록이 없어요.'],
    [/바람|있으면|남기/, () => '지도에서 가게를 누르고 「공연 끝나고 이런 곳 있으면 — 바람 남기기」를 눌러 주세요. 공감이 모이면 주변 가게가 메뉴 · 영업시간으로 답해요.'],
    [/공연|일정|오늘|뭐 해/, () => { A.go('home'); return '오늘 공연 목록을 첫 화면에 열어 뒀어요(시연용 예시). 실제 서비스는 공연 · 대관 정보 데이터로 채워요.'; }],
    [/사장|준비|내 가게|몇 개|만들/, () => '주변 가게는 왼쪽 「주변 가게」에서 공연 달력 · 종료 예상 시각을 보고 <b>공연 있는 날 / 없는 날</b> 기준으로 준비량을 정해요.' + btn('store', '주변 가게 열기')],
    [/운영|예보|실제/, () => '공원 운영팀은 왼쪽 「공원 운영팀」에서 공연별 출차 예보와 실제를 나란히 봐요.'],
  ];
  function answer(t) {
    if (!t || /^(안녕|hi|hello)/i.test(t.trim())) return '안녕하세요! 올림픽공원 <b>공연 끝난 뒤 출차</b> · <b>주변 가게</b> · <b>유실물</b>을 도와 드려요.';
    const r = RULES.find(([re]) => re.test(t));
    return (r ? r[1]() : '아직 그 질문은 잘 몰라요. 「공연 끝나고 언제 나가요?」 「근처에 늦게 여는 카페?」 「유실물 찾고 싶어요」처럼 물어봐 주세요.') + DEMO;
  }
  const CH = ['공연 끝나고 언제 나가요?', '근처에 늦게 여는 카페 있어요?', '유실물 찾고 싶어요', '바람은 어떻게 남겨요?'];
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
