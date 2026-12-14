/*
 * Surpresa para quem confirma "Vou":
 * inicialização no estilo Windows XP (com o som) → área de trabalho → Windows Media Player com o vídeo.
 *
 * Uso (feito pelo app.js):
 *   XP.prime()          → chamar DENTRO do clique (libera o som no celular)
 *   XP.start({ muted }) → abre a animação
 * O vídeo vem de CONVITE.video.src (js/config.js). Vazio = o player mostra "vídeo em breve".
 */
(function () {
  'use strict';

  var C = window.CONVITE || {};
  var VIDEO = (C.video && C.video.src) || '';
  var POSTER = (C.video && C.video.poster) || '';
  var SOUND_URL = 'audio/xp-startup.mp3';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CRASH_MS = reduce ? 1400 : 3000;  // tela "CRITICAL ERROR" antes de tudo
  var CRASH_BLACK_MS = 800;             // tela preta entre o erro e a inicialização
  var BOOT_MS = reduce ? 1500 : 3600;   // logo + barrinha
  var BLACK_MS = reduce ? 200 : 700;    // tela preta entre a inicialização e o "bem-vindo"
  var WELCOME_MS = reduce ? 900 : 1900; // tela azul "bem-vindo"

  /* ---------------- Som de inicialização ---------------- */
  var ctx = null, soundBuf = null, soundLoading = null, soundNode = null, htmlAudio = null;

  function loadSound() {
    if (soundLoading) return soundLoading;
    soundLoading = fetch(SOUND_URL)
      .then(function (r) { return r.arrayBuffer(); })
      .then(function (data) {
        return new Promise(function (ok, fail) { ctx.decodeAudioData(data, ok, fail); }); // forma antiga: funciona no Safari antigo
      })
      .then(function (buf) { soundBuf = buf; return buf; })
      .catch(function () { soundLoading = null; return null; });
    return soundLoading;
  }

  // Precisa rodar dentro de um toque/clique: o iPhone só libera áudio assim.
  function prime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) {
        if (!htmlAudio) { htmlAudio = new Audio(SOUND_URL); htmlAudio.preload = 'auto'; }
        return;
      }
      if (!ctx) ctx = new AC();
      var b = ctx.createBuffer(1, 1, ctx.sampleRate), s = ctx.createBufferSource();
      s.buffer = b; s.connect(ctx.destination); s.start(0);
      if (ctx.resume) ctx.resume();
      loadSound();
    } catch (e) { /* sem som, segue a animação */ }
  }

  function playSound() {
    if (ctx) {
      var go = function (buf) {
        if (!buf || !open || ctx.state !== 'running') return;
        soundNode = ctx.createBufferSource();
        var g = ctx.createGain(); g.gain.value = 0.9;
        soundNode.buffer = buf; soundNode.connect(g); g.connect(ctx.destination); soundNode.start(0);
      };
      if (soundBuf) go(soundBuf);
      else {
        var asked = Date.now();
        loadSound().then(function (buf) { if (Date.now() - asked < 1200) go(buf); }); // internet lenta: só toca se ainda fizer sentido
      }
    } else if (htmlAudio) {
      try { htmlAudio.currentTime = 0; var p = htmlAudio.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
  }
  function stopSound() {
    try { if (soundNode) soundNode.stop(); } catch (e) {}
    soundNode = null;
    if (htmlAudio) { try { htmlAudio.pause(); } catch (e) {} }
  }

  /* ---------------- Desenhos (SVG) ---------------- */
  function flagSVG(id) {
    var g = function (n, a, b) { return '<linearGradient id="' + id + n + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; };
    return '<svg viewBox="0 0 190 160" aria-hidden="true"><defs>' +
      g('r', '#ff8a3d', '#e4351b') + g('g', '#a6d83c', '#5d9c0c') + g('b', '#3fb6f5', '#1066c9') + g('y', '#ffd23c', '#f2a200') +
      '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<g stroke="#000" stroke-opacity=".25" stroke-width="1">' +
      '<path fill="url(#' + id + 'r)" d="M28 22C52 8 76 10 100 24L88 76C66 62 42 60 16 72Z"/>' +
      '<path fill="url(#' + id + 'g)" d="M106 28C130 42 154 44 182 30L170 84C143 96 118 94 94 80Z"/>' +
      '<path fill="url(#' + id + 'b)" d="M15 78C40 66 64 68 86 82L74 134C52 120 28 118 3 130Z"/>' +
      '<path fill="url(#' + id + 'y)" d="M92 86C116 100 141 102 168 90L156 144C129 156 104 152 80 138Z"/>' +
      '</g><g fill="url(#' + id + 'h)">' +
      '<path d="M28 22C52 8 76 10 100 24L88 76C66 62 42 60 16 72Z"/><path d="M106 28C130 42 154 44 182 30L170 84C143 96 118 94 94 80Z"/>' +
      '</g></svg>';
  }
  var wmpIcon = '<svg viewBox="0 0 20 20" aria-hidden="true"><defs><radialGradient id="wmpi" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe7a8"/><stop offset=".5" stop-color="#f5a623"/><stop offset="1" stop-color="#c25b00"/></radialGradient></defs><circle cx="10" cy="10" r="9" fill="url(#wmpi)" stroke="#7a3a00" stroke-width=".8"/><circle cx="10" cy="10" r="5.6" fill="#1d4fd8"/><path d="M8.3 7l4.4 3-4.4 3z" fill="#fff"/></svg>';
  var icons = {
    docs: '<svg viewBox="0 0 48 48"><defs><linearGradient id="fdA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset="1" stop-color="#f0b72f"/></linearGradient><linearGradient id="fdB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c2"/><stop offset=".45" stop-color="#ffd665"/><stop offset="1" stop-color="#e9a31c"/></linearGradient></defs>' +
      '<path d="M4 12a2 2 0 0 1 2-2h12l4 4h20a2 2 0 0 1 2 2v24H4z" fill="url(#fdA)" stroke="#b07d12"/>' +
      '<g transform="rotate(-8 24 20)"><rect x="13" y="7" width="20" height="24" fill="#fff" stroke="#8b96a8"/><path d="M16 12h14M16 15h14M16 18h14M16 21h10" stroke="#9fb1cc"/></g>' +
      '<rect x="22" y="9" width="16" height="22" fill="#f7fbff" stroke="#8b96a8"/><path d="M25 14h10M25 17h10M25 20h10M25 23h7" stroke="#9fb1cc"/>' +
      '<path d="M3 19h42l-3 22H6z" fill="url(#fdB)" stroke="#b07d12"/></svg>',
    pc: '<svg viewBox="0 0 48 48"><defs><linearGradient id="pcS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fc4ff"/><stop offset=".5" stop-color="#2e7fe0"/><stop offset="1" stop-color="#1c56b8"/></linearGradient><linearGradient id="pcB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f3ee"/><stop offset="1" stop-color="#c9c5b5"/></linearGradient></defs>' +
      '<rect x="6" y="5" width="32" height="25" rx="2" fill="url(#pcB)" stroke="#7d7966"/><rect x="9" y="8" width="26" height="18" fill="url(#pcS)" stroke="#5a7499"/>' +
      '<path d="M9 8h26v7C26 11 17 17 9 13z" fill="#fff" opacity=".35"/><path d="M17 30h10l2 4H15z" fill="#bdb8a6" stroke="#7d7966"/>' +
      '<path d="M10 35h30l4 6H6z" fill="url(#pcB)" stroke="#7d7966"/><path d="M12 37h24M11 39h26" stroke="#a9a594"/><rect x="39" y="14" width="6" height="18" rx="1" fill="url(#pcB)" stroke="#7d7966"/></svg>',
    bin: '<svg viewBox="0 0 48 48"><defs><linearGradient id="rbA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a9c7de"/><stop offset=".35" stop-color="#f4f9fd"/><stop offset=".7" stop-color="#cfe2f1"/><stop offset="1" stop-color="#8fb0cb"/></linearGradient></defs>' +
      '<path d="M10 12h28l-3 31c0 1-1 2-2 2H15c-1 0-2-1-2-2z" fill="url(#rbA)" stroke="#5f7f9c"/><ellipse cx="24" cy="12" rx="14" ry="3.6" fill="#e7f1f9" stroke="#5f7f9c"/><ellipse cx="24" cy="12" rx="11" ry="2.2" fill="#9db8cf"/>' +
      '<path d="M17 18l1.5 22M24 18v22M31 18l-1.5 22" stroke="#9cb6cc" stroke-width="1.2"/>' +
      '<path d="M19 27l3-4 3 4m-1 6h-6m10-4 2 3-3 3" stroke="#2f9e44" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    folder: '<svg viewBox="0 0 48 48"><defs><linearGradient id="ffA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset="1" stop-color="#f0b72f"/></linearGradient><linearGradient id="ffB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c2"/><stop offset=".45" stop-color="#ffd665"/><stop offset="1" stop-color="#e9a31c"/></linearGradient></defs>' +
      '<path d="M4 12a2 2 0 0 1 2-2h12l4 4h20a2 2 0 0 1 2 2v24H4z" fill="url(#ffA)" stroke="#b07d12"/><path d="M3 19h42l-3 22H6z" fill="url(#ffB)" stroke="#b07d12"/>' +
      '<path d="M14 27l10-5 10 5-10 5z" fill="#1d2f5c"/><path d="M18 29v5c4 2 8 2 12 0v-5l-6 3z" fill="#2d4580"/><path d="M33 27v6" stroke="#f2c230" stroke-width="1.4"/></svg>',
    showDesk: '<svg viewBox="0 0 16 16"><rect x="1" y="2" width="14" height="10" rx="1" fill="#e9f1ff" stroke="#fff"/><rect x="2.5" y="3.5" width="11" height="7" fill="#3f8be8"/><path d="M2.5 9l3-3 2 2 3-3 3 3v2.5h-11z" fill="#5cbf3a"/><rect x="5" y="12.5" width="6" height="1.5" fill="#fff"/></svg>',
    globe: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5" fill="#2f86e6" stroke="#fff"/><path d="M4 5c2 1 3 0 4 1s0 3 2 3 2 2 1 4M9 2c0 2 2 2 3 3" stroke="#8fe07a" stroke-width="1.6" fill="none"/></svg>'
  };
  var trayIcons = '<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="#fff"/><path d="M11 5c1.4 1.6 1.4 4.4 0 6" stroke="#fff" fill="none"/></svg>' +
    '<svg viewBox="0 0 16 16"><rect x="2" y="3" width="9" height="7" fill="#cfe6ff" stroke="#fff"/><rect x="5" y="6" width="9" height="7" fill="#9fd0ff" stroke="#fff"/></svg>';

  /* ---------------- Montagem ---------------- */
  var crash, errBox, errBase, errSl, blks, glitchTimer = null;
  var root, boot, welcome, desk, win, screen, video, playBtn, stopBtn, muteBtn, seek, vol, statusEl, timeEl, taskBtn, clockEl;
  var open = false, timers = [], lastFocus = null, glitched = false;

  function build() {
    if (root) return;
    root = document.createElement('div');
    root.className = 'xp';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Mensagem especial para quem confirmou presença');
    var errLayer = function (cls) {
      return '<div class="xp-err-l ' + cls + '"><svg viewBox="0 0 100 90" aria-hidden="true"><path d="M50 7 93 83H7z" fill="none" stroke="currentColor" stroke-width="8.5" stroke-linejoin="round"/>' +
        '<rect x="45.5" y="31" width="9" height="30" rx="3" fill="currentColor"/><circle cx="50" cy="71" r="5.2" fill="currentColor"/></svg><span>CRITICAL ERROR</span></div>';
    };
    root.innerHTML =
      '<div class="xp-crash" hidden><div class="xp-err">' + errLayer('base') + errLayer('sl1') + errLayer('sl2') + '</div>' +
        '<i class="xp-blk"></i><i class="xp-blk"></i></div>' +
      '<div class="xp-boot">' +
        '<div class="xp-logo">' +
          '<div class="xp-flag">' + flagSVG('xpf') + '</div>' +
          '<div class="xp-tm">™</div>' +
          '<div class="xp-word"><span class="ms">Microsoft<sup>®</sup></span><span class="xp-wm">Windows<sup>®</sup><span class="xpt">xp</span></span></div>' +
        '</div>' +
        '<div class="xp-progress" aria-label="Carregando"><i></i><i></i><i></i></div>' +
        '<div class="xp-copy">Copyright © Microsoft Corporation</div>' +
        '<div class="xp-msft">Microsoft<sup>®</sup></div>' +
      '</div>' +
      '<div class="xp-welcome" aria-hidden="true"><div class="xp-wtop"></div><p>bem-vindo</p><div class="xp-wbot"></div></div>' +
      '<div class="xp-desk" aria-hidden="true">' +
        '<div class="xp-icons">' +
          '<div class="xp-ico">' + icons.docs + 'Meus documentos</div>' +
          '<div class="xp-ico">' + icons.pc + 'Meu computador</div>' +
          '<div class="xp-ico">' + icons.bin + 'Lixeira</div>' +
          '<div class="xp-ico">' + icons.folder + 'Formatura 2027</div>' +
        '</div>' +
        '<div class="xp-task">' +
          '<button type="button" class="xp-start" tabindex="-1"><svg viewBox="0 0 190 160">' + flagSVG('xps').replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>iniciar</button>' +
          '<div class="xp-quick">' + icons.showDesk + icons.globe + wmpIcon + '</div>' +
          '<button type="button" class="xp-tbtn" tabindex="-1">' + wmpIcon + '<span>Windows Media Player</span></button>' +
          '<div class="xp-tray">' + trayIcons + '<span class="xp-clock"></span></div>' +
        '</div>' +
      '</div>' +
      '<section class="xp-wmp" aria-label="Windows Media Player">' +
        '<div class="xp-title">' + wmpIcon + '<span>Windows Media Player</span>' +
          '<button type="button" class="xp-tb xp-min" aria-label="Minimizar"></button>' +
          '<button type="button" class="xp-tb xp-max" aria-label="Tela cheia"></button>' +
          '<button type="button" class="xp-tb xp-x" aria-label="Fechar e voltar ao convite"></button>' +
        '</div>' +
        '<div class="xp-menu" aria-hidden="true"><span><u>A</u>rquivo</span><span><u>E</u>xibir</span><span><u>R</u>eproduzir</span><span><u>F</u>erramentas</span><span>Aj<u>u</u>da</span></div>' +
        '<div class="xp-info" aria-hidden="true"><b></b><i></i><i></i></div>' +
        '<div class="xp-screen">' +
          (VIDEO
            ? '<video playsinline webkit-playsinline preload="metadata"' + (POSTER ? ' poster="' + POSTER + '"' : '') + ' src="' + VIDEO + '"></video>' +
              '<div class="xp-glitch"></div>'
            : '<p class="xp-empty">▶ vídeo em breve…<br>volte aqui mais perto da festa!</p>') +
        '</div>' +
        '<div class="xp-status"><span class="xp-st">Pronto</span><span class="xp-st-time"></span></div>' +
        '<div class="xp-ctrl">' +
          '<div class="xp-seek" role="slider" aria-label="Posição do vídeo" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0"><span class="fill"></span><span class="knob"></span></div>' +
          '<div class="xp-row">' +
            '<button type="button" class="xp-btn xp-play" aria-label="Reproduzir"></button>' +
            '<button type="button" class="xp-btn xp-stop" aria-label="Parar"></button>' +
            '<button type="button" class="xp-btn xp-pill xp-prev" aria-label="Voltar ao início"></button>' +
            '<button type="button" class="xp-btn xp-pill xp-next" aria-label="Avançar 10 segundos"></button>' +
            '<button type="button" class="xp-btn xp-mute" aria-label="Sem som" aria-pressed="false"></button>' +
            '<div class="xp-vol" role="slider" aria-label="Volume" aria-valuemin="0" aria-valuemax="100" aria-valuenow="80" tabindex="0"><span class="fill"></span><span class="knob"></span></div>' +
            '<span class="xp-time">00:00</span>' +
          '</div>' +
        '</div>' +
      '</section>';
    document.body.appendChild(root);

    var q = function (s) { return root.querySelector(s); };
    crash = q('.xp-crash'); errBox = q('.xp-err'); errBase = q('.xp-err-l.base');
    errSl = [q('.xp-err-l.sl1'), q('.xp-err-l.sl2')]; blks = root.querySelectorAll('.xp-blk');
    boot = q('.xp-boot'); welcome = q('.xp-welcome'); desk = q('.xp-desk'); win = q('.xp-wmp'); screen = q('.xp-screen');
    video = q('video');
    playBtn = q('.xp-play'); stopBtn = q('.xp-stop'); muteBtn = q('.xp-mute');
    seek = q('.xp-seek'); vol = q('.xp-vol'); statusEl = q('.xp-st'); timeEl = q('.xp-time');
    taskBtn = q('.xp-tbtn'); clockEl = q('.xp-clock');

    q('.xp-tb.xp-x').onclick = close;
    q('.xp-tb.xp-min').onclick = function () { win.classList.add('minimized'); taskBtn.classList.add('is-min'); taskBtn.tabIndex = 0; taskBtn.focus(); };
    taskBtn.onclick = function () { win.classList.remove('minimized'); taskBtn.classList.remove('is-min'); taskBtn.tabIndex = -1; };
    q('.xp-tb.xp-max').onclick = fullscreen;
    root.addEventListener('keydown', onKey);

    if (!video) {
      [playBtn, stopBtn, q('.xp-prev'), q('.xp-next'), muteBtn].forEach(function (b) { b.disabled = true; });
      setVol(0.8);
      return;
    }
    video.volume = 0.8; setVol(0.8);
    playBtn.onclick = toggle;
    video.addEventListener('click', toggle);
    stopBtn.onclick = function () { video.pause(); try { video.currentTime = 0; } catch (e) {} status('Parado'); };
    q('.xp-prev').onclick = function () { try { video.currentTime = 0; } catch (e) {} };
    q('.xp-next').onclick = function () { try { video.currentTime = Math.min(video.duration || 0, video.currentTime + 10); } catch (e) {} };
    muteBtn.onclick = function () { video.muted = !video.muted; };
    video.addEventListener('play', function () { syncPlay(); status('Reproduzindo'); });
    video.addEventListener('pause', function () { syncPlay(); if (!video.ended && video.currentTime > 0) status('Pausado'); });
    video.addEventListener('ended', function () { syncPlay(); status('Pronto'); });
    video.addEventListener('waiting', function () { status('Carregando…'); });
    video.addEventListener('playing', function () { status('Reproduzindo'); });
    video.addEventListener('timeupdate', syncTime);
    video.addEventListener('loadedmetadata', syncTime);
    video.addEventListener('volumechange', function () {
      muteBtn.classList.toggle('off', video.muted);
      muteBtn.setAttribute('aria-pressed', String(video.muted));
      setVol(video.volume, true);
    });
    video.addEventListener('error', function () { status('Não foi possível carregar o vídeo'); });
    drag(seek, function (f) { if (video.duration) video.currentTime = f * video.duration; });
    drag(vol, function (f) { video.volume = f; if (f > 0) video.muted = false; });
    seek.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { video.currentTime += 5; e.preventDefault(); }
      if (e.key === 'ArrowLeft') { video.currentTime -= 5; e.preventDefault(); }
    });
    vol.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { video.volume = Math.min(1, video.volume + .1); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { video.volume = Math.max(0, video.volume - .1); e.preventDefault(); }
    });
  }

  /* ---------------- Player ---------------- */
  function status(t) { statusEl.textContent = t; }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return ('0' + Math.floor(s / 60)).slice(-2) + ':' + ('0' + (s % 60)).slice(-2); }
  function syncPlay() {
    var p = !video.paused && !video.ended;
    playBtn.classList.toggle('playing', p);
    playBtn.setAttribute('aria-label', p ? 'Pausar' : 'Reproduzir');
    if (p) playBtn.classList.remove('xp-hint');
  }
  function syncTime() {
    var d = video.duration || 0, f = d ? video.currentTime / d : 0;
    seek.querySelector('.fill').style.width = (f * 100) + '%';
    seek.querySelector('.knob').style.left = (f * 100) + '%';
    seek.setAttribute('aria-valuenow', String(Math.round(f * 100)));
    timeEl.textContent = fmt(video.currentTime) + (d ? ' / ' + fmt(d) : '');
  }
  function setVol(v, fromVideo) {
    var m = video && video.muted ? 0 : v;
    vol.querySelector('.fill').style.width = (m * 100) + '%';
    vol.querySelector('.knob').style.left = (v * 100) + '%';
    vol.setAttribute('aria-valuenow', String(Math.round(v * 100)));
  }
  function toggle() {
    if (video.paused || video.ended) {
      if (!glitched && !reduce) { // efeito de glitch só na primeira vez, como no vídeo de referência
        glitched = true;
        screen.classList.add('glitching');
        setTimeout(function () { screen.classList.remove('glitching'); }, 950);
      }
      var p = video.play(); if (p && p.catch) p.catch(function () { status('Toque em ▶ para reproduzir'); });
    } else video.pause();
  }
  function drag(el, set) {
    function at(e) {
      var r = el.getBoundingClientRect(), x = (e.touches ? e.touches[0].clientX : e.clientX);
      set(Math.max(0, Math.min(1, (x - r.left) / r.width)));
    }
    function move(e) { at(e); e.preventDefault(); }
    function up() {
      document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up);
    }
    el.addEventListener('pointerdown', function (e) {
      at(e); document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
    });
  }
  function fullscreen() {
    var el = video || screen;
    if (video && video.webkitEnterFullscreen && !screen.requestFullscreen) { try { video.webkitEnterFullscreen(); } catch (e) {} return; }
    var target = screen;
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (target.requestFullscreen) target.requestFullscreen().catch(function () {});
    else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
    else if (el && el.webkitEnterFullscreen) { try { el.webkitEnterFullscreen(); } catch (e) {} }
  }

  /* ---------------- Tela "CRITICAL ERROR" com glitch ---------------- */
  var TEXT = 'CRITICAL ERROR';
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // ruído digital curto (sintetizado na hora, sem arquivo)
  function crashSound(kind) {
    if (!ctx || ctx.state !== 'running') return;
    try {
      var t0 = ctx.currentTime, dur = kind === 'off' ? 0.18 : rnd(0.04, 0.13);
      var n = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * dur)), ctx.sampleRate), d = n.getChannelData(0);
      var hold = 0, v = 0, step = Math.floor(rnd(4, 40)); // "bitcrush": repete amostras para soar digital
      for (var i = 0; i < d.length; i++) { if (hold-- <= 0) { v = Math.random() * 2 - 1; hold = step; } d[i] = v; }
      var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = n; f.type = 'bandpass'; f.frequency.value = kind === 'off' ? 180 : rnd(500, 4200); f.Q.value = 0.8;
      g.gain.setValueAtTime(kind === 'off' ? 0.35 : rnd(0.08, 0.2), t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(ctx.destination); src.start(t0); src.stop(t0 + dur + 0.02);
      if (kind !== 'off' && Math.random() < 0.4) { // bipe quadrado junto, de vez em quando
        var o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'square'; o.frequency.value = pick([110, 220, 440, 880, 1760]);
        og.gain.setValueAtTime(0.05, t0); og.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        o.connect(og); og.connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
      }
    } catch (e) {}
  }

  function resetErr() {
    errBox.style.transform = ''; errBox.style.filter = ''; errBox.style.opacity = '';
    errBase.style.clipPath = errBase.style.webkitClipPath = ''; errBase.style.transform = '';
    errBase.querySelector('span').textContent = TEXT; errBase.querySelector('svg').style.visibility = '';
    errSl.forEach(function (l) { l.style.opacity = 0; });
    Array.prototype.forEach.call(blks, function (b) { b.style.opacity = 0; });
  }
  function clip(el, top, bottom) { var c = 'inset(' + top + '% 0 ' + bottom + '% 0)'; el.style.clipPath = c; el.style.webkitClipPath = c; }

  function glitchFrame(withSound) {
    resetErr();
    var r = Math.random();
    // posição: na maior parte do tempo perto do centro; às vezes pula para longe
    var x = rnd(-3, 3), y = rnd(-2, 2);
    if (r < 0.22) { x = rnd(-28, 28); y = rnd(-22, 22); }
    errBox.style.transform = 'translate(calc(-50% + ' + x + 'vw), calc(-50% + ' + y + 'vh))';
    var loud = false;
    if (r < 0.40 && r >= 0.22) { // fatias deslocadas
      errSl.forEach(function (l) {
        var a = rnd(0, 80); clip(l, a, Math.max(0, 100 - a - rnd(6, 22)));
        l.style.transform = 'translateX(' + rnd(-24, 24) + 'px)'; l.style.opacity = 1;
      });
      clip(errBase, rnd(0, 30), rnd(0, 30)); loud = true;
    } else if (r < 0.48) { // pisca verde
      errBox.style.filter = 'hue-rotate(120deg) saturate(1.6)'; loud = true;
    } else if (r < 0.56) { // texto cortado
      errBase.querySelector('span').textContent = pick(['CRITICAL ER', 'CRI', 'CRITICAL ERR', 'CRITICAL']);
      if (Math.random() < 0.5) errBase.querySelector('svg').style.visibility = 'hidden';
    } else if (r < 0.62) { // some por um instante
      errBox.style.opacity = 0; loud = true;
    } else if (r < 0.70) { // triângulo "quebrado" em faixas
      errBase.style.transform = 'skewX(' + rnd(-18, 18) + 'deg)';
      errSl[0].style.opacity = 1; clip(errSl[0], rnd(10, 60), rnd(10, 30));
      errSl[0].style.transform = 'translateX(' + rnd(-40, 40) + 'px) scaleX(' + rnd(1.1, 1.6) + ')'; loud = true;
    }
    if (Math.random() < 0.18) { // blocos cinza de "tela corrompida"
      Array.prototype.forEach.call(blks, function (b) {
        if (Math.random() < 0.6) {
          b.style.left = rnd(0, 70) + '%'; b.style.top = rnd(0, 70) + '%'; b.style.width = rnd(15, 45) + '%'; b.style.height = rnd(10, 45) + '%'; b.style.opacity = 1;
        }
      });
    }
    if (withSound && loud) crashSound();
  }

  function startGlitch(withSound) {
    stopGlitch();
    resetErr();
    if (reduce) return; // movimento reduzido: só a mensagem parada
    if (withSound) crashSound();
    (function loop() {
      glitchFrame(withSound);
      glitchTimer = setTimeout(loop, rnd(55, 140));
    })();
  }
  function stopGlitch() { if (glitchTimer) clearTimeout(glitchTimer); glitchTimer = null; }

  /* ---------------- Abrir / fechar ---------------- */
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clock() { var d = new Date(); clockEl.textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  function start(opts) {
    opts = opts || {};
    build();
    if (open) return;
    open = true;
    lastFocus = document.activeElement;
    timers.forEach(clearTimeout); timers = [];
    root.classList.remove('closing');
    crash.hidden = false; boot.hidden = true;
    boot.classList.remove('off');
    welcome.classList.remove('on', 'off'); welcome.hidden = true;
    desk.classList.remove('on', 'ready');
    win.classList.remove('on', 'minimized'); taskBtn.classList.remove('is-min');
    if (video) { video.pause(); try { video.currentTime = 0; } catch (e) {} playBtn.classList.add('xp-hint'); glitched = false; status('Pronto'); }
    clock();
    root.hidden = false;
    document.documentElement.classList.add('xp-open');
    root.focus && root.setAttribute('tabindex', '-1');
    root.focus();

    startGlitch(!opts.muted);                                                    // "CRITICAL ERROR"
    var t = CRASH_MS;
    later(function () { stopGlitch(); crash.hidden = true; if (!opts.muted) crashSound('off'); }, t);
    later(function () { boot.hidden = false; }, t += CRASH_BLACK_MS);            // inicialização do XP
    later(function () { boot.classList.add('off'); }, t += BOOT_MS);             // logo some
    later(function () { boot.hidden = true; welcome.hidden = false; }, t += 250);
    later(function () { welcome.classList.add('on'); }, t += BLACK_MS);           // "bem-vindo"
    later(function () { welcome.classList.add('off'); }, t += WELCOME_MS);
    later(function () {                                                          // área de trabalho + som
      welcome.hidden = true;
      desk.classList.add('on');
      if (!opts.muted) playSound();
    }, t += 300);
    later(function () { desk.classList.add('ready'); }, t += 450);              // ícones e barra de tarefas
    later(function () {                                                          // janela do player
      win.classList.add('on');
      var b = video ? playBtn : root.querySelector('.xp-tb.xp-x');
      if (b) b.focus();
    }, t += 650);
  }

  function close() {
    if (!open) return;
    open = false;
    timers.forEach(clearTimeout); timers = [];
    stopGlitch();
    stopSound();
    if (video) video.pause();
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
    root.classList.add('closing');
    setTimeout(function () {
      root.hidden = true;
      document.documentElement.classList.remove('xp-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }, 350);
  }

  function onKey(e) {
    if (e.key === 'Escape' || e.key === 'Esc') { e.stopPropagation(); close(); return; }
    if (e.key === 'Tab') { // mantém o foco dentro da janela
      var f = Array.prototype.filter.call(root.querySelectorAll('button, [tabindex="0"]'), function (el) { return !el.disabled && el.offsetParent !== null && el.tabIndex >= 0; });
      if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); e.preventDefault(); }
      else if (!e.shiftKey && i === f.length - 1) { f[0].focus(); e.preventDefault(); }
    }
  }

  window.XP = { prime: prime, start: start, close: close };
})();
