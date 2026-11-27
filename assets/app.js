'use strict';
/* 한자 급수 공부 — 8급~5급 (한국어문회 배정한자·대표훈음, data/hanja.json)
 *  카드: 한자 먼저 → 넘김 시간의 2/3 가 지나면 훈음 → 책장 넘기듯 다음 장
 *  4지선다: 훈음을 보고 한자 4개 중 고르기
 *  순서는 시작할 때마다 무작위. 기록은 남기지 않는다(설정만 이 기기에 저장).
 */
const LEVELS = [
  { code: '80', name: '8급' }, { code: '72', name: '7급Ⅱ' }, { code: '70', name: '7급' },
  { code: '62', name: '6급Ⅱ' }, { code: '60', name: '6급' }, { code: '52', name: '5급Ⅱ' }, { code: '50', name: '5급' },
];
const INTERVALS = [2, 5, 10];
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let DATA = null;
const S = (() => { try { return { interval: 5, scope: 'cum', ...JSON.parse(localStorage.getItem('hanja-settings') || '{}') }; } catch { return { interval: 5, scope: 'cum' }; } })();
const save = () => { try { localStorage.setItem('hanja-settings', JSON.stringify(S)); } catch {} };
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const lvName = (code) => LEVELS.find((l) => l.code === code)?.name || '';
// 공부할 한자: 'new' 이 급수에 새로 나온 것만 · 'cum' 8급부터 이 급수까지(시험 범위)
function pool(code, scope) {
  if (scope === 'new') return DATA[code].map((x) => ({ ...x, lv: code }));
  const idx = LEVELS.findIndex((l) => l.code === code);
  return LEVELS.slice(0, idx + 1).flatMap((l) => DATA[l.code].map((x) => ({ ...x, lv: l.code })));
}

/* ───────────── 화면 이동 ───────────── */
function route() {
  stopRun();
  const h = location.hash;
  const m = h.match(/^#\/study\/(\d{2})\/(card|quiz)$/);
  document.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', (h === '#/settings') === (b.dataset.tab === 'settings')));
  document.body.classList.toggle('studying', !!m);
  $('back').hidden = !m;
  if (m && DATA[m[1]]) return study(m[1], m[2]);
  if (h === '#/settings') return settings();
  home();
}
addEventListener('hashchange', route);
document.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { location.hash = b.dataset.tab === 'settings' ? '#/settings' : '#/'; }; });
$('back').onclick = () => { location.hash = '#/'; };

/* ───────────── 첫 화면: 급수 고르기 ───────────── */
let selLv = null;
function home() {
  $('title').textContent = '한자 급수 공부';
  const count = (code) => pool(code, S.scope).length;
  $('view').innerHTML = `
    <div class="scope" id="scope"><button data-v="new">이 급수 새 한자만</button><button data-v="cum">아래 급수 포함 (시험 범위)</button></div>
    <div class="levels">${LEVELS.map((l) => `<button class="lv${selLv === l.code ? ' sel' : ''}" data-lv="${l.code}"><b>${l.name}</b><small>${count(l.code)}자</small>
      <span class="sample hz">${DATA[l.code].slice(0, 3).map((x) => esc(x.h)).join('')}</span></button>`).join('')}</div>
    <div id="modes" class="modes"${selLv ? '' : ' hidden'}>
      <button class="mode" data-mode="card"><span class="ic">🃏</span><span><b>카드 넘기기</b><small>한자 → 잠시 뒤 음과 뜻, 책장처럼 다음 장으로</small></span></button>
      <button class="mode alt" data-mode="quiz"><span class="ic">✍️</span><span><b>4지선다</b><small>음과 뜻을 보고 한자 고르기</small></span></button>
      <p class="note">${selLv ? `${lvName(selLv)} · ${S.scope === 'new' ? '새 한자만' : '아래 급수 포함'} ${count(selLv)}자 · ${S.interval}초마다 넘어가요(설정에서 바꿀 수 있어요). 순서는 매번 섞여요.` : ''}</p>
    </div>
    <p class="note">자료: 한국어문회 급수별 배정한자(대표훈음). 상위 급수는 하위 급수 한자를 모두 포함해요.</p>`;
  document.querySelectorAll('#scope button').forEach((b) => { b.classList.toggle('on', b.dataset.v === S.scope); b.onclick = () => { S.scope = b.dataset.v; save(); home(); }; });
  document.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => { selLv = b.dataset.lv; home(); $('modes').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }; });
  document.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => { location.hash = `#/study/${selLv}/${b.dataset.mode}`; }; });
}

/* ───────────── 설정 ───────────── */
function settings() {
  $('title').textContent = '설정';
  $('view').innerHTML = `
    <div class="card-s"><h3>⏱️ 넘어가는 시간</h3><div class="seg" id="iv">${INTERVALS.map((s) => `<button data-v="${s}">${s}초</button>`).join('')}</div>
      <p class="note">카드는 시간의 2/3가 지나면 음과 뜻이 나타나요(5초면 약 3.3초). 4지선다는 고르면 잠깐 정답을 보여 주고 바로 다음 문제로 가요.</p></div>
    <div class="card-s"><h3>ℹ️ 정보</h3><p class="note">한자와 음·뜻: 한국어문회 「급수별 배정한자(대표훈음)」 2020년 갱신본 — 8급 50자 · 7급Ⅱ 100자 · 7급 150자 · 6급Ⅱ 225자 · 6급 300자 · 5급Ⅱ 400자 · 5급 500자.<br>장단음 표시(:)는 빼고, 女는 ‘여자 녀’로 바꿔 보여 줘요(공식: 계집 녀). 음·뜻이 여럿이면 ‘ · ’로 이어 보여 줘요.<br>공부 기록은 저장하지 않아요.</p></div>`;
  document.querySelectorAll('#iv button').forEach((b) => { b.classList.toggle('on', +b.dataset.v === S.interval); b.onclick = () => { S.interval = +b.dataset.v; save(); settings(); }; });
}

/* ───────────── 공부 ───────────── */
let run = null;
function stopRun() { if (run) { cancelAnimationFrame(run.raf); releaseWake(); run = null; } }
function study(code, mode) {
  const items = shuffle(pool(code, S.scope));
  $('title').textContent = `${lvName(code)} · ${mode === 'card' ? '카드' : '4지선다'}`;
  run = { code, mode, items, all: pool(code, 'cum'), i: 0, paused: false, elapsed: 0, last: 0, raf: 0, opts: [], picked: [], answeredAt: null, revealAt: null, correct: 0, dir: 1 };
  $('view').innerHTML = `<div class="study">
    <div class="st-head"><span id="pos"></span><span id="state"></span></div>
    <div class="bar"><i id="bar"></i></div>
    <div class="stage" id="stage"></div>
    <div class="ctrl"><button id="prev">◀ 이전</button><button id="pause" class="pause">⏸ 멈춤</button><button id="next">다음 ▶</button></div></div>`;
  $('prev').onclick = () => go(-1);
  $('next').onclick = () => go(1);
  $('pause').onclick = togglePause;
  show();
  requestWake();
  run.last = performance.now();
  run.raf = requestAnimationFrame(tick);
}
function go(d) {
  if (!run) return;
  if (run.i + d < 0) return;
  run.dir = d;
  if (run.mode === 'card' && run.i < run.items.length) {
    const c = document.querySelector('.card');
    if (c) { c.classList.add(d > 0 ? 'flip-out' : 'flip-back-out'); }
    const r = run; setTimeout(() => { if (run === r) { r.i += d; show(); } }, d > 0 ? 260 : 200);
  } else { run.i += d; show(); }
  run.elapsed = 0; run.answeredAt = null; run.revealAt = null;
}
function togglePause() {
  if (!run) return;
  run.paused = !run.paused;
  $('pause').textContent = run.paused ? '▶ 계속' : '⏸ 멈춤';
  $('pause').classList.toggle('paused', run.paused);
  $('state').textContent = run.paused ? '멈춤' : '';
  run.paused ? releaseWake() : requestWake();
}
// 4지선다 보기: 정답 + 같은 범위(모자라면 아래 급수까지)에서 뜻이 다른 한자 3개
function optionsFor(i) {
  if (run.opts[i]) return run.opts[i];
  const ans = run.items[i];
  const src = run.items.length >= 8 ? run.items : run.all;
  const others = shuffle(src.filter((x) => x.h !== ans.h && x.m !== ans.m));
  const picks = []; for (const x of others) { if (!picks.some((p) => p.m === x.m)) picks.push(x); if (picks.length === 3) break; }
  return (run.opts[i] = shuffle([ans, ...picks]));
}
function show() {
  if (!run) return;
  const total = run.items.length;
  $('bar').style.width = '0%';
  if (run.i >= total) return done();
  $('pos').textContent = `${run.i + 1} / ${total}`;
  const it = run.items[run.i];
  if (run.mode === 'card') {
    $('stage').innerHTML = `<div class="card ${run.dir > 0 ? 'flip-in' : 'flip-back-in'}"><span class="tag">${lvName(it.lv)}</span><div class="big hz">${esc(it.h)}</div><div class="mean" id="mean">${esc(it.m)}</div></div>`;
  } else {
    const opts = optionsFor(run.i), picked = run.picked[run.i];
    $('stage').innerHTML = `<div class="quiz"><div class="q"><small>이 음과 뜻의 한자는?</small><b>${esc(it.m)}</b></div>
      <div class="choices">${opts.map((o, k) => `<button class="choice hz" data-k="${k}">${esc(o.h)}</button>`).join('')}</div>
      <div class="result" id="result"></div></div>`;
    document.querySelectorAll('.choice').forEach((b) => { b.onclick = () => answer(+b.dataset.k); });
    if (picked != null) mark(picked, false);
  }
}
function mark(k, fresh) {
  const opts = run.opts[run.i], ans = run.items[run.i];
  document.querySelectorAll('.choice').forEach((b, j) => {
    b.disabled = true;
    if (opts[j].h === ans.h) b.classList.add('ok'); else if (j === k) b.classList.add('bad');
  });
  if (k == null) { $('result').textContent = `정답: ${ans.h}`; $('result').className = 'result bad'; return; }
  const right = opts[k].h === ans.h;
  $('result').textContent = right ? '정답! 👏' : `아쉬워요. 정답은 ${ans.h}`;
  $('result').className = 'result ' + (right ? 'ok' : 'bad');
  if (fresh && right) run.correct++;
}
function answer(k) {
  if (!run || run.picked[run.i] != null || run.revealAt) return;
  run.picked[run.i] = k; mark(k, true);
  run.answeredAt = run.elapsed;
}
// 시간 흐름: 멈춤이면 멈춤. 카드는 2/3 지점에 훈음, 끝에 다음 장. 문제는 고르면 1.2초 뒤, 못 고르면 정답을 1초 보여 주고 다음.
function tick(t) {
  if (!run) return;
  const dt = t - run.last; run.last = t;
  if (!run.paused && run.i < run.items.length) {
    run.elapsed += dt;
    const D = S.interval * 1000;
    $('bar').style.width = Math.min(100, run.elapsed / D * 100) + '%';
    if (run.mode === 'card') {
      if (run.elapsed >= D * 2 / 3) $('mean')?.classList.add('show'); // 넘김 시간의 2/3 지점에 훈음
      if (run.elapsed >= D) go(1);
    } else if (run.answeredAt != null) {
      if (run.elapsed - run.answeredAt >= 1200) go(1);
    } else if (run.revealAt != null) {
      if (run.elapsed - run.revealAt >= 1000) go(1);
    } else if (run.elapsed >= D) {
      run.revealAt = run.elapsed; mark(null, false);
    }
  }
  run.raf = requestAnimationFrame(tick);
}
function done() {
  releaseWake();
  $('pos').textContent = `${run.items.length} / ${run.items.length}`;
  $('bar').style.width = '100%';
  const quiz = run.mode === 'quiz';
  $('stage').innerHTML = `<div class="done"><div class="big">🎉</div><h2>${run.items.length}자를 모두 ${quiz ? '풀었어요' : '봤어요'}!</h2>
    ${quiz ? `<p class="note">이번에 맞힌 문제 ${run.correct}개 (저장되지 않아요)</p>` : ''}
    <div class="acts"><button class="btn pri" id="again">🔀 다시 섞어서 처음부터</button><button class="btn" id="home">급수 고르기</button></div></div>`;
  $('again').onclick = () => { const { code, mode } = run; stopRun(); study(code, mode); };
  $('home').onclick = () => { location.hash = '#/'; };
}
// 화면이 꺼지지 않게(자동으로 넘어가는 동안만) · 다른 앱으로 가면 자동 멈춤
let wake = null;
async function requestWake() { try { if ('wakeLock' in navigator && !wake) wake = await navigator.wakeLock.request('screen'); } catch {} }
function releaseWake() { try { wake?.release(); } catch {} wake = null; }
document.addEventListener('visibilitychange', () => { if (document.hidden && run && !run.paused) togglePause(); });
addEventListener('keydown', (e) => {
  if (!run) return;
  if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1);
  else if (e.key === ' ') { e.preventDefault(); togglePause(); }
  else if (run.mode === 'quiz' && /^[1-4]$/.test(e.key)) answer(+e.key - 1);
});

(async function start() {
  try { DATA = (await (await fetch('data/hanja.json')).json()).levels; }
  catch { $('view').innerHTML = '<p class="note">자료를 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.</p>'; return; }
  route();
})();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
