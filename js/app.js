/* final_commit.exe — lógica do convite.
 * Escrito sem recursos muito novos de JavaScript para funcionar
 * também em celulares mais antigos (iOS 12+ / Android 7+). */
(function () {
  'use strict';

  var C = window.CONVITE;
  var EV = C.evento;
  var app = $('app');
  var reduceMotion = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  function $(id) { return document.getElementById(id); }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }

  /* ---------------- Datas ---------------- */
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  var dp = EV.data.split('-').map(Number);
  var eventDay = new Date(dp[0], dp[1] - 1, dp[2]);
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var dataCurta = DIAS[eventDay.getDay()].slice(0, 3) + ' · ' + pad(dp[2]) + ' ' + MESES[dp[1] - 1].slice(0, 3) + ' ' + dp[0];
  var dataLonga = DIAS[eventDay.getDay()] + ', ' + dp[2] + ' de ' + MESES[dp[1] - 1] + ' de ' + dp[0];
  var horarioTxt = EV.horario ? 'às ' + EV.horario : 'Horário a definir';

  function countdownText() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var days = Math.round((eventDay - today) / 864e5);
    if (days > 1) return '# faltam ' + days + ' dias para o deploy';
    if (days === 1) return '# o deploy é amanhã!';
    if (days === 0) return '# o deploy é hoje! 🚀';
    return '# deploy concluído ✓';
  }

  /* ---------------- Convidado (link personalizado ?para=Nome) ---------------- */
  var guest = '';
  try { guest = (new URLSearchParams(location.search).get('para') || '').replace(/\s+/g, ' ').trim().slice(0, 60); } catch (e) {}
  var guestFirst = guest.split(' ')[0];

  if (guestFirst) {
    var hello = $('hello');
    hello.textContent = '';
    var b = document.createElement('b');
    b.textContent = 'Olá, ' + guestFirst + '!';
    var s = document.createElement('span');
    s.className = 'muted';
    s.textContent = 'você recebeu um arquivo:';
    hello.appendChild(b); hello.appendChild(document.createElement('br')); hello.appendChild(s);
  }

  /* ---------------- Conteúdo ---------------- */
  var fields = {
    name: C.nome, course: C.curso, dash: '—', grad: 'FORMATURA', year: C.ano,
    cmd: '> git merge formatura_2027', ok: '✓ Formatura concluída!', countdown: countdownText(),
    msg: C.mensagem,
    date: dataCurta, place: EV.local, time: horarioTxt
  };
  var bootCmd = guestFirst ? '> ./final_commit.exe --para="' + guestFirst + '"' : '> ./final_commit.exe';

  $('summary').textContent = 'Convite de formatura de ' + C.nomeCompleto + ', ' + C.curso.replace('•', '-') +
    '. ' + dataLonga + ', no ' + EV.local + '. ' + horarioTxt + '.';
  $('mapLink').href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(EV.mapa || EV.local);

  // barras de título das janelas
  each('.win[data-title]', function (w) {
    var bar = document.createElement('div');
    bar.className = 'bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i class="dot red"></i><i class="dot yellow"></i><i class="dot green"></i><span class="label"></span>';
    bar.lastChild.textContent = w.getAttribute('data-title');
    w.insertBefore(bar, w.firstChild);
  });

  /* ---------------- Som ---------------- */
  var ac = null, muted = !!store('fc_muted');
  function unlock() {
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      var buf = ac.createBuffer(1, 1, ac.sampleRate), src = ac.createBufferSource();
      src.buffer = buf; src.connect(ac.destination); src.start(0);
      return ac.resume().catch(function () {});
    } catch (e) { return Promise.resolve(); }
  }
  function sound(kind) {
    if (muted || !ac || ac.state !== 'running') return;
    var t = ac.currentTime;
    if (kind === 'key') {
      var n = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.045), ac.sampleRate), d = n.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.15));
      var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = n; f.type = 'bandpass'; f.frequency.value = 1100 + Math.random() * 1200; g.gain.value = 0.45;
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start();
      return;
    }
    (kind === 'ok' ? [523, 659, 784] : [260]).forEach(function (hz, i) {
      var o = ac.createOscillator(), gg = ac.createGain(), st = t + i * 0.09;
      o.type = 'sine'; o.frequency.value = hz;
      gg.gain.setValueAtTime(0.001, st);
      gg.gain.exponentialRampToValueAtTime(0.12, st + 0.015);
      gg.gain.exponentialRampToValueAtTime(0.001, st + 0.15);
      o.connect(gg); gg.connect(ac.destination); o.start(st); o.stop(st + 0.16);
    });
  }
  function renderMute() {
    $('mute').textContent = muted ? '♪ som: desligado' : '♪ som: ligado';
    $('mute').setAttribute('aria-pressed', String(muted));
  }
  renderMute();
  $('mute').onclick = function () {
    muted = !muted; store('fc_muted', muted);
    if (!muted) unlock();
    renderMute();
  };
  document.addEventListener('touchend', function () { if (!muted && ac && ac.state !== 'running') unlock(); }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !muted && ac && ac.state !== 'running') unlock(); });

  /* ---------------- Animação ---------------- */
  var run = 0;

  async function type(id, str, ms, k) {
    var el = $(id);
    if (reduceMotion) { el.textContent = str; return; }
    el.classList.add('typing');
    for (var i = 0; i < str.length; i++) {
      if (k !== run) return;
      var ch = str[i];
      el.textContent += ch;
      if (ch.trim()) sound('key');
      await wait(ms + Math.random() * 12);
    }
    el.classList.remove('typing');
  }

  function focusWin(id) {
    each('.win.focus', function (w) { w.classList.remove('focus'); });
    $(id).classList.add('focus');
  }

  async function open(id, k) {
    if (k !== run) return;
    $(id).classList.add('show');
    focusWin(id);
    sound('open');
    await wait(reduceMotion ? 0 : 400);
  }

  function reset() {
    each('#stage .win', function (w) { w.classList.remove('show', 'focus'); });
    Object.keys(fields).concat('boot').forEach(function (id) { $(id).textContent = ''; $(id).classList.remove('typing'); });
    $('eventActions').classList.remove('show');
  }

  function setState(s) { app.setAttribute('data-state', s); }

  function finish() {
    setState('done');
    each('#stage .win.focus', function (w) { w.classList.remove('focus'); });
    $('eventActions').classList.add('show');
    var btn = $('rsvpBtn');
    btn.classList.remove('pulse'); void btn.offsetWidth; btn.classList.add('pulse');
  }

  async function play() {
    var k = ++run;
    $('intro').hidden = true;
    setState('playing');
    reset();
    await Promise.race([unlock(), wait(500)]);
    if (k !== run) return;

    await type('boot', bootCmd, 55, k);
    await wait(450);
    if (k !== run) return;
    $('boot').textContent = '';

    await open('winA', k);
    var ids = ['name', 'course', 'dash', 'grad', 'year'];
    for (var i = 0; i < ids.length; i++) {
      if (k !== run) return;
      await type(ids[i], fields[ids[i]], ids[i] === 'name' ? 75 : 38, k);
    }
    await open('winB', k);
    await wait(reduceMotion ? 0 : 1500);

    await open('winC', k);
    await type('cmd', fields.cmd, 70, k);
    if (k !== run) return;
    await wait(450);
    await type('ok', fields.ok, 45, k);
    if (k !== run) return;
    sound('ok');
    confetti();
    await type('countdown', fields.countdown, 30, k);
    await wait(500);

    await open('winD', k);
    await type('msg', fields.msg, 65, k);

    await open('winE', k);
    var ev = ['date', 'place', 'time'];
    for (var j = 0; j < ev.length; j++) {
      if (k !== run) return;
      await type(ev[j], fields[ev[j]], 55, k);
    }
    if (k === run) finish();
  }

  function showAll() {
    run++;
    $('intro').hidden = true;
    $('boot').textContent = '';
    Object.keys(fields).forEach(function (id) { $(id).textContent = fields[id]; $(id).classList.remove('typing'); });
    each('#stage .win', function (w) { w.classList.add('show'); });
    finish();
  }

  $('start').onclick = play;
  $('exe').onclick = play;
  $('replay').onclick = play;
  $('skip').onclick = showAll;

  /* ---------------- Confete (0s e 1s) ---------------- */
  function confetti() {
    if (reduceMotion) return;
    var cv = $('confetti'), stage = $('stage');
    if (!cv.getContext) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = stage.clientWidth, H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    var ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    var colors = ['#3299ee', '#38df68', '#febc2e', '#ff5f57', '#eef3f8', '#6fb5ef'];
    var glyphs = ['0', '1', '{', '}', ';', '■', '■', '■'];
    var size = W / 30, parts = [];
    var ox = W * 0.5, oy = H * 0.56;
    for (var i = 0; i < 90; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
      var v = W * (0.012 + Math.random() * 0.02);
      parts.push({
        x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
        c: colors[i % colors.length], g: glyphs[(Math.random() * glyphs.length) | 0],
        s: size * (0.6 + Math.random() * 0.6)
      });
    }
    var start = performance.now();
    (function frame(now) {
      var t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 1.6) / 1);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.vy += W * 0.0007; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.font = '700 ' + p.s + 'px "JetBrains Mono", monospace';
        ctx.fillText(p.g, -p.s / 3, p.s / 3);
        ctx.restore();
      }
      if (t < 2.6) requestAnimationFrame(frame); else ctx.clearRect(0, 0, W, H);
    })(start);
  }

  /* ---------------- Modais ---------------- */
  var lastFocus = null;
  function openModal(id) {
    var m = $(id);
    if (!m) return;
    lastFocus = document.activeElement;
    m.hidden = false;
    document.body.classList.add('modal-open');
    var target = m.querySelector('input:not([type=radio]), .btn.primary, [data-close]');
    if (target) setTimeout(function () { target.focus(); }, 30);
  }
  function closeModal(m) {
    m.hidden = true;
    if (!document.querySelector('.modal:not([hidden])')) document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    var opener = t.closest ? t.closest('[data-open]') : null;
    if (opener) { e.preventDefault(); openModal(opener.getAttribute('data-open')); return; }
    if (t.classList && t.classList.contains('modal')) { closeModal(t); return; }
    var closer = t.closest ? t.closest('[data-close]') : null;
    if (closer) closeModal(closer.closest('.modal'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    var m = document.querySelector('.modal:not([hidden])');
    if (m) closeModal(m);
  });

  /* trajetoria.md */
  C.trajetoria.forEach(function (c) {
    var li = document.createElement('li');
    var h = document.createElement('span'); h.className = 'hash'; h.textContent = c.hash; li.appendChild(h);
    if (c.tag) { var tg = document.createElement('span'); tg.className = 'tag'; tg.textContent = '(' + c.tag + ')'; li.appendChild(tg); }
    li.appendChild(document.createTextNode(c.msg));
    $('log').appendChild(li);
  });

  /* CONTRIBUTORS.md */
  C.contributors.forEach(function (c) {
    var li = document.createElement('li');
    var bb = document.createElement('b'); bb.textContent = c.nome;
    li.appendChild(bb);
    li.appendChild(document.createTextNode(' — ' + c.papel));
    $('contrib').appendChild(li);
  });

  /* ---------------- Agenda ---------------- */
  (function () {
    var title = 'Formatura — ' + C.nomeCompleto;
    var details = C.curso.replace('•', '-') + '. Convite: ' + location.href.split('?')[0];
    var where = [EV.local, EV.endereco].filter(Boolean).join(', ');
    var ymd = '' + dp[0] + pad(dp[1]) + pad(dp[2]);
    var next = new Date(dp[0], dp[1] - 1, dp[2] + 1);
    var ymdNext = '' + next.getFullYear() + pad(next.getMonth() + 1) + pad(next.getDate());
    var gDates, icsStart, icsEnd;
    if (EV.horario) {
      var hm = EV.horario.split(':').map(Number);
      var st = new Date(dp[0], dp[1] - 1, dp[2], hm[0], hm[1] || 0);
      var en = new Date(st.getTime() + (EV.duracaoHoras || 4) * 36e5);
      var f = function (d) { return '' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; };
      gDates = f(st) + '/' + f(en);
      icsStart = 'DTSTART;TZID=America/Sao_Paulo:' + f(st);
      icsEnd = 'DTEND;TZID=America/Sao_Paulo:' + f(en);
    } else {
      gDates = ymd + '/' + ymdNext;
      icsStart = 'DTSTART;VALUE=DATE:' + ymd;
      icsEnd = 'DTEND;VALUE=DATE:' + ymdNext;
    }
    $('gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(title) + '&dates=' + gDates +
      '&details=' + encodeURIComponent(details) + '&location=' + encodeURIComponent(where) +
      (EV.horario ? '&ctz=America/Sao_Paulo' : '');
    var esc = function (s) { return String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); };
    var now = new Date();
    var stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//final_commit//convite//PT', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:formatura-' + ymd + '@final-commit', 'DTSTAMP:' + stamp, icsStart, icsEnd,
      'SUMMARY:' + esc(title), 'LOCATION:' + esc(where), 'DESCRIPTION:' + esc(details),
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    $('ics').href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    $('calInfo').textContent = dataLonga + ' · ' + horarioTxt + (EV.horario ? '' : ' (o evento entra como dia inteiro)');
  })();

  /* ---------------- Confirmação de presença ---------------- */
  var RSVP_KEY = 'fc_rsvp';
  // Modo de teste (só no seu computador, com ?teste no endereço): não envia nada para a planilha
  // e começa sempre sem resposta salva.
  var TESTE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]teste\b/.test(location.search);
  if (TESTE) { try { localStorage.removeItem(RSVP_KEY); } catch (e) {} }
  var ID_KEY = 'fc_rsvp_id'; // identificador deste aparelho: o mesmo em todas as respostas
  var form = $('rsvpForm'), notice = $('notice');
  var memId = '';            // reserva, se o navegador não deixar salvar

  for (var n = 0; n <= (C.rsvp.maxAcompanhantes || 0); n++) {
    var o = document.createElement('option');
    o.value = String(n); o.textContent = n === 0 ? 'Só eu' : '+' + n;
    $('companions').appendChild(o);
  }
  if (!C.rsvp.maxAcompanhantes) $('companionsRow').hidden = true;

  function presencaValue() {
    var c = form.querySelector('input[name=presenca]:checked');
    return c ? c.value : 'sim';
  }
  each('input[name=presenca]', function (r) {
    r.onchange = function () { $('companionsRow').hidden = presencaValue() !== 'sim' || !C.rsvp.maxAcompanhantes; };
  });

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var a = new Uint8Array(16);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (var i = 0; i < 16; i++) a[i] = (Math.random() * 256) | 0;
    a[6] = (a[6] & 15) | 64; a[8] = (a[8] & 63) | 128;
    var h = Array.prototype.map.call(a, function (x) { return (x + 256).toString(16).slice(1); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
  }
  function timeoutSignal(ms) {
    if (!window.AbortController) return undefined;
    var c = new AbortController();
    setTimeout(function () { c.abort(); }, ms);
    return c.signal;
  }
  // Mesma regra do Apps Script: só letras (com acento), espaço, apóstrofo, ponto e hífen; nome e sobrenome.
  var NAME_RE;
  try { NAME_RE = new RegExp("^[\\p{L}\\p{M}\u2019'.-]+(?: [\\p{L}\\p{M}\u2019'.-]+)+$", 'u'); }
  catch (e) { NAME_RE = /^[A-Za-zÀ-ÖØ-öø-ÿ\u2019'.-]+(?: [A-Za-zÀ-ÖØ-öø-ÿ\u2019'.-]+)+$/; } // navegadores antigos
  function nameProblem(name) {
    if (name.split(' ').length < 2) return 'Inclua seu nome e sobrenome.';
    if (/[0-9]/.test(name)) return 'Use só letras no nome, sem números.';
    var ok = NAME_RE.test(name) && name.split(' ').every(function (w) { return /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(w) || /[^\x00-\x7F]/.test(w); });
    if (!ok) return 'Use só letras no nome, sem símbolos.';
    return '';
  }

  // Sempre o mesmo identificador para a mesma pessoa neste aparelho.
  // Assim, ao alterar a resposta, o script atualiza a linha existente em vez de criar outra.
  function rsvpId() {
    var saved = store(RSVP_KEY);
    var id = (saved && saved.id) || store(ID_KEY) || memId;
    if (!id) { id = uuid(); store(ID_KEY, id); }
    memId = id;
    return id;
  }
  function setPresenca(v) {
    each('input[name=presenca]', function (r) { r.checked = r.value === v; });
    $('companionsRow').hidden = v !== 'sim' || !C.rsvp.maxAcompanhantes;
  }
  function say(msg, isErr) { notice.textContent = msg; notice.className = 'notice' + (isErr ? ' err' : ''); }

  function renderRsvp() {
    var saved = store(RSVP_KEY);
    var btn = $('rsvpBtn');
    if (saved && saved.name) {
      btn.textContent = saved.presenca === 'nao' ? '✓ Resposta enviada' : '✓ Presença confirmada';
      btn.classList.add('confirmed');
      $('doneMsg').textContent = saved.presenca === 'nao'
        ? 'Obrigado por avisar, ' + saved.name.split(' ')[0] + '. Vai fazer falta!'
        : 'Presença confirmada, ' + saved.name.split(' ')[0] + '! Nos vemos em ' + dataCurta + '.';
      $('rsvpDone').hidden = false;
      $('watchBtn').hidden = saved.presenca === 'nao' || !window.XP;
      form.hidden = true;
    } else {
      btn.textContent = 'Confirmar presença';
      btn.classList.remove('confirmed');
      $('rsvpDone').hidden = true;
      form.hidden = false;
      $('send').textContent = 'Enviar resposta';
    }
  }

  // Surpresa para quem vai: inicialização do Windows XP + vídeo (js/xp.js)
  function surpresa() {
    var m = $('modal-rsvp');
    if (!m.hidden) closeModal(m);
    window.XP.start({ muted: muted });
  }
  $('watchBtn').onclick = function () { window.XP.prime(); surpresa(); };

  $('changeRsvp').onclick = function () {
    var saved = store(RSVP_KEY) || {};
    $('rsvpDone').hidden = true;
    form.hidden = false;
    $('guest').value = saved.name || '';
    setPresenca(saved.presenca === 'nao' ? 'nao' : 'sim');
    $('companions').value = saved.acompanhantes || '0';
    $('note').value = saved.recado || '';
    $('send').textContent = 'Atualizar resposta';
    say('');
    $('guest').focus();
  };

  // nome do link personalizado já preenchido
  if (guest && !(store(RSVP_KEY) || {}).name) $('guest').value = guest;

  form.onsubmit = async function (e) {
    e.preventDefault();
    var name = $('guest').value.replace(/\s+/g, ' ').trim();
    var problem = nameProblem(name);
    if (problem) { say(problem, true); $('guest').focus(); return; }
    var presenca = presencaValue();
    var acompanhantes = presenca === 'sim' ? $('companions').value : '0';
    var recado = $('note').value.trim().slice(0, 300);
    var requestId = rsvpId();
    if (presenca === 'sim' && window.XP) window.XP.prime(); // ainda dentro do clique: libera o som no celular

    $('send').disabled = true;
    say('Enviando…');
    try {
      var body = 'name=' + encodeURIComponent(name) + '&id=' + encodeURIComponent(requestId) +
        '&presenca=' + presenca + '&acompanhantes=' + acompanhantes + '&recado=' + encodeURIComponent(recado);
      var res = TESTE ? await wait(700).then(function () { return new Response('{"ok":true}'); }) : await fetch(C.rsvp.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: body,
        signal: timeoutSignal(45000)
      });
      var json = res.ok ? await res.json() : null;
      if (json && json.ok === false) { say('Não foi possível registrar com esse nome. Confira se tem nome e sobrenome, só com letras.', true); $('guest').focus(); return; }
      if (!json || json.ok !== true) throw new Error('falhou');
      store(RSVP_KEY, { id: requestId, name: name, presenca: presenca, acompanhantes: acompanhantes, recado: recado, at: Date.now() });
      say('');
      renderRsvp();
      if (presenca === 'sim' && window.XP) setTimeout(surpresa, 2000);
    } catch (err) {
      say('Não foi possível enviar. Verifique a internet e tente novamente.', true);
    } finally {
      $('send').disabled = false;
    }
  };

  renderRsvp();

  /* ---------------- Easter egg ---------------- */
  try {
    console.log('%c> git log --author="você"%c\n\nAbriu o DevTools num convite de formatura? Você é dos meus. 😄\n' +
      'Te vejo em ' + dataCurta + ' no ' + EV.local + '.',
      'color:#3299ee;font:700 14px monospace', 'color:#38df68;font:12px monospace');
  } catch (e) {}
})();
