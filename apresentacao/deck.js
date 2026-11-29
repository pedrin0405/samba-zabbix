(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage'), slides = $$('.slide');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = n => String(n).padStart(2, '0');
  let cur = -1;

  /* palco 1920x1080 escalado */
  const fit = () => {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(-50%,-50%) scale(${s})`;
  };
  addEventListener('resize', fit); fit();

  /* navegação */
  function go(n, force) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur && !force) return;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === n));
    cur = n;
    stage.dataset.tone = slides[n].classList.contains('light') ? 'light' : slides[n].classList.contains('acc-ground') ? 'acc' : 'dark';
    $('#count').textContent = `${pad(n + 1)} / ${pad(slides.length)}`;
    $('#bar').style.width = ((n + 1) / slides.length * 100) + '%';
    history.replaceState(null, '', '#' + (n + 1));
    const s = slides[n];
    if (s.classList.contains('s-svc')) playLog();
    if (s.classList.contains('s-sim')) sim();
  }
  const next = () => go(cur + 1), prev = () => go(cur - 1);
  addEventListener('keydown', e => {
    if (e.target.matches('input') && ['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const k = e.key;
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(k) && !e.target.matches('button')) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0);
    else if (k === 'End') go(slides.length - 1);
    else if (/^[1-9]$/.test(k)) go(+k - 1);
    else if (k === 'f' || k === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
    else if (k === 't' || k === 'T') toggleTimer();
    else if (k === 'r' || k === 'R') playLog();
  });
  $('#next').onclick = next; $('#prev').onclick = prev;
  let tx = null;
  addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  addEventListener('touchend', e => { if (tx == null) return; const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 60) d < 0 ? next() : prev(); tx = null; });
  setTimeout(() => $('#hint').classList.add('off'), 5500);

  let t0, tid;
  function toggleTimer() {
    const el = $('#timer');
    if (el.hidden) {
      el.hidden = false; t0 = Date.now();
      tid = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); el.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; el.classList.toggle('late', s > 600); }, 500);
    } else { el.hidden = true; clearInterval(tid); }
  }

  /* painel vivo do slide 1: valores do laboratório oscilando levemente */
  const base = { disk: 83.9, mem: 30.7, cpu: 1.1, smbd: 3, port: 1 };
  const hist = {};
  Object.keys(base).forEach(k => hist[k] = Array.from({ length: 24 }, () => base[k]));
  const fmt = (k, v) => k === 'smbd' ? String(Math.round(v)) : k === 'port' ? 'aberta' : v.toFixed(1).replace('.', ',') + '%';
  function paint() {
    $$('#metrics li').forEach(li => {
      const k = li.dataset.k, h = hist[k];
      const lo = Math.min(...h) - 0.5, hi = Math.max(...h) + 0.5;
      const pts = h.map((v, i) => `${(i / (h.length - 1) * 160).toFixed(1)},${(36 - (v - lo) / (hi - lo) * 32).toFixed(1)}`).join(' ');
      $('.spark', li).innerHTML = `<polyline points="${pts}"/>`;
      $('.v', li).textContent = fmt(k, h[h.length - 1]);
    });
  }
  function tick() {
    const j = { disk: .15, mem: .5, cpu: 1.4, smbd: 0, port: 0 };
    Object.keys(base).forEach(k => { const v = Math.max(0, base[k] + (Math.random() - .5) * 2 * j[k]); hist[k].push(v); hist[k].shift(); });
    paint();
  }
  paint();
  if (!reduce) setInterval(tick, 1300);

  /* teste das triggers (slide 4) */
  const M = {
    disco: { a: 50, d: 60, v: 42, key: 'vfs.fs.size[/,pused]', alta: 'last() > 50 and last() <= 60', des: 'last() > 60' },
    cpu: { a: 30, d: 100, v: 18, key: 'system.cpu.util', alta: 'avg(1m) > 30' },
    mem: { a: 30, d: 100, v: 24, key: 'vm.memory.size[pused]', alta: 'avg(1m) > 30' },
  };
  let metric = 'disco';
  const range = $('#range');
  function sim() {
    const m = M[metric], v = +range.value, tr = $('#track');
    tr.style.setProperty('--a', m.a); tr.style.setProperty('--d', m.d); tr.style.setProperty('--v', v);
    $('#tk1').style.left = m.a + '%'; $('#tk2').style.left = m.d + '%';
    $('#tk1').textContent = m.a + '%'; $('#tk2').textContent = m.d + '%';
    $('#tk2').style.display = m.d >= 100 ? 'none' : '';
    $('#val').textContent = v;
    let st = 'ok';
    if (m.d < 100 && v > m.d) st = 'des'; else if (v > m.a) st = 'alta';
    const chip = $('#state');
    chip.className = 'chip big ' + st;
    chip.textContent = { ok: 'Em dia', alta: 'Alta', des: 'Desastre' }[st];
    $('#rule').textContent = st === 'ok' ? `${m.key}: dentro do limite, nenhuma trigger ativa.` : `${m.key}: ${st === 'alta' ? m.alta : m.des}`;
  }
  range.addEventListener('input', sim);
  $$('.tabs button').forEach(b => b.addEventListener('click', () => {
    metric = b.dataset.m;
    $$('.tabs button').forEach(x => x.setAttribute('aria-selected', x === b));
    range.value = M[metric].v; sim();
  }));

  /* sequência do serviço (slide 6) */
  const LOG = [
    ['t', '14:02:11', 'proc.num[smbd] = 0'],
    ['e', '14:02:11', 'trigger "Samba: serviço smbd PARADO" → Disaster'],
    ['t', '14:02:12', 'Telegram ← Problem enviado'],
    ['t', '14:02:12', 'ação: comando remoto "start smbd"'],
    ['g', '14:02:19', 'proc.num[smbd] = 3'],
    ['g', '14:02:20', 'Telegram ← Resolved enviado'],
  ];
  let timers = [];
  function playLog() {
    if (!slides[cur]?.classList.contains('s-svc')) return;
    timers.forEach(clearTimeout); timers = [];
    const lis = $$('#steps li'), pre = $('#log');
    lis.forEach(l => l.classList.remove('on', 'now')); pre.innerHTML = '';
    const stepOf = [0, 0, 1, 2, 3, 4];
    LOG.forEach(([c, t, msg], i) => timers.push(setTimeout(() => {
      pre.insertAdjacentHTML('beforeend', `<span class="t">[${t}]</span> <span class="${c === 't' ? '' : c}">${msg}</span>\n`);
      const s = stepOf[i];
      lis.forEach((l, j) => { l.classList.toggle('now', j === s); if (j <= s) l.classList.add('on'); });
      if (i === LOG.length - 1) lis.forEach(l => l.classList.remove('now'));
    }, 1100 + i * (reduce ? 200 : 1050))));
  }
  $('#replay').addEventListener('click', playLog);

  /* prints reais, com reserva */
  $$('.shot').forEach(f => {
    f.innerHTML = `<div class="bt"><i></i>${f.dataset.name}</div><div class="fr">Colar print em apresentacao/${f.dataset.img}</div>`;
    const img = new Image(); img.alt = f.dataset.name;
    img.onload = () => { const fr = $('.fr', f); fr.textContent = ''; fr.classList.add('ok'); fr.appendChild(img); };
    img.src = f.dataset.img;
  });
  const chat = $('.chat[data-img]');
  if (chat) { const img = new Image(); img.alt = 'Mensagens reais do Telegram'; img.onload = () => { chat.innerHTML = ''; chat.classList.add('has-img'); chat.appendChild(img); }; img.src = chat.dataset.img; }

  sim();
  const start = parseInt(location.hash.slice(1), 10);
  go(Number.isFinite(start) ? start - 1 : 0, true);
})();
