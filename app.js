/* Arena do Grêmio · câmeras, seleção de lugar, jogo e interface. */
(function () {
  'use strict';
  var T = THREE, doc = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); }, V = function (x, y, z) { return new T.Vector3(x, y, z); };
  var celular = Math.min(innerWidth, innerHeight) < 700, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, q = new URLSearchParams(location.search), lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  $$('img[data-e]').forEach(function (i) { i.src = window.ESCUDOS[i.dataset.e].src; });
  var canvas = $('#cena'), ren = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' }); ren.setPixelRatio(Math.min(devicePixelRatio || 1, celular ? 1.75 : 2)); ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = .95;
  var cena = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 1, 9000), ctl = new T.OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = .07; ctl.rotateSpeed = .55; ctl.zoomSpeed = .8; ctl.enablePan = false;
  var AR, JG, CID, modo = 'carga', sel = { t: 3, b: 14, f: 8, c: 12 }, retrato = function () { return innerWidth < 701; }, compacto = matchMedia('(max-width:700px),(max-height:560px)');
  var IC = { volta: '<svg viewBox="0 0 24 24"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>', e: '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>', d: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>', olho: '<svg viewBox="0 0 24 24"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/></svg>', baixar: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>', elo: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg>' };

  // ---- câmera: voos com mira, abertura e rota
  var viagem = null, mira = V(0, 0, 0), olhar = { yaw: 0, pitch: 0 }, dirv = V(0, 0, 0);
  function voar(d, dur, meio, fim) { var r = [cam.position.clone()].concat(meio || [], [d.p]); viagem = { t: 0, dur: calmo ? .01 : dur, c: new T.CatmullRomCurve3(r, false, 'centripetal'), a0: mira.clone(), a1: d.a, f0: cam.fov, f1: d.f || 32, o0: desl.v, o1: d.o === undefined ? 0 : d.o, fim: fim }; ctl.enabled = false; }
  var desl = { v: 0 };                                             // desloca a imagem para o painel não cobrir o assunto
  function aplicarDesl() { var W = innerWidth, H = innerHeight, v = desl.v, tr = modo !== 'gol' && !compacto.matches ? 52 : 0; if (Math.abs(v) < .002 && !tr) { if (cam.view && cam.view.enabled) cam.clearViewOffset(); return; } if (retrato()) cam.setViewOffset(W, H, -tr, v * H * .23, W, H); else cam.setViewOffset(W, H, -tr - v * 172, modo === 'setores' ? -v * 30 : 0, W, H); }
  function alvoDe(m) {
    var r = retrato();
    if (m === 'arena') return r ? { p: V(-560, 440, -760), a: V(-10, 6, -14) } : { p: V(-246, 196, -352), a: V(-6, 4, -22) };
    if (m === 'bairro') return r ? { p: V(-900, 1150, 1500), a: V(60, 0, -60) } : { p: V(-560, 520, 860), a: V(10, 0, -60) };
    if (m === 'setores') return r ? { p: V(0, 780, -2), a: V(0, 7, 0), o: 1 } : { p: V(0, 482, -2), a: V(0, 7, 0), o: 1 };
    if (m === 'esplanada') { var vm = FS.letreiro.position, n_ = Math.atan2(vm.x, vm.z), pe = V(vm.x + Math.sin(n_) * (r ? 52 : 33) - Math.cos(n_) * (r ? 0 : 21), 11.2, vm.z + Math.cos(n_) * (r ? 52 : 33) + Math.sin(n_) * (r ? 0 : 21)), al = AR.EX(r ? .614 : .613, 0, r ? 18 : 17.6).clone(); return { p: pe, a: al, f: r ? 58 : 46 }; }
    if (m === 'estatua') { var e0 = AR.dados.estatua; if (perto) return { p: V(e0[0] + .2955 * (r ? 4.6 : 3.5) - .5, 10.5, e0[1] - .955 * (r ? 4.6 : 3.5)), a: V(e0[0], 10.5, e0[1]), f: 40 }; return { p: V(e0[0] - (r ? 2.6 : 4.4), 9.4, e0[1] - (r ? 13 : 9.6)), a: V(e0[0] + .1, r ? 9.2 : 9.0, e0[1]), f: r ? 46 : 36 }; }
    if (m === 'campo') return { p: V(-17, 8.75, 21), a: V(22, 13, -14), f: 55 };
  }
  function blocoCam(s) { var a = AR.anelDe(s.t, s.b), u = s.b / AR.NB, rm = (a.r0 + a.r1) / 2, ym = (a.y0 + a.y1) / 2, d = AR.eGeral(s.t, s.b) ? 22 : [15, 13, 12, 22][s.t], k = retrato() ? 1.35 : 1; return { p: AR.P(u, Math.max(-8, rm - d * k), ym + [10.5, 2.9, 2.4, 8.5][s.t] * k + 7), a: AR.P(u, rm - .5, ym + 7.4), f: 42, o: 1 }; }
  function vistaCam(s) { var c = AR.cadeira(s.t, s.b, s.f, s.c); return { p: V(c.x - c.nx * .12, c.y + (c.geral ? 8.68 : 8.28), c.z - c.nz * .12), a: V(c.x * .10, 7 + lim(c.y * .12, 0, 5), c.z * .10), f: retrato() ? 74 : 60, o: retrato() ? 1 : .5 }; }
  // no bloco a câmera gira livre, mas passa por cima da arquibancada: nunca entra no concreto, no anel de cima nem na parede do fundo
  var orb = { on: false, livre: V(0, 0, 0), usada: V(0, 0, 0) };
  function desviar() {
    var a = AR.anelDe(sel.t, sel.b), ge = AR.eGeral(sel.t, sel.b), p = cam.position, i = AR.inversa(p.x, p.z) || { u: 0, r: 0 }, fundo = a.r1 - 1.3, r = Math.min(i.r, fundo), y = p.y; orb.livre.copy(p); orb.on = true;
    if (r > a.r0 - 3) { var k = lim((r - a.r0) / (a.r1 - a.r0), 0, 1), chao = a.y0 + (a.y1 - a.y0) * k + 7, e = lim((r - a.r0 + 3) / 3, 0, 1), teto_ = (ge ? 15.7 : [11.2, 15.7, 19.9, 99][sel.t]) + 7, perto_ = lim((r - (ge ? 29.5 : [26.5, 29.5, 32.6, 99][sel.t])) / 2, 0, 1); y = Math.max(y, chao + 2.1 * e - (1 - e) * 6); if (perto_) y = Math.min(y, Math.max(chao + 1.5, teto_ + (1 - perto_) * 12)); }
    if (r !== i.r) { var q1 = AR.P(i.u, i.r, 0).clone(), q2 = AR.P(i.u, r, 0).clone(); p.set(p.x + q2.x - q1.x, y, p.z + q2.z - q1.z); } else p.y = y;
    orb.usada.copy(p); cam.lookAt(ctl.target);
  }
  function limites(m) { var l = { arena: [170, 1000, .1, 1.5], bairro: [400, 2300, .1, 1.35], setores: [200, 900, 0, 1.1], bloco: [8, 46, .55, 1.5], estatua: [2.4, 20, .8, 1.72] }[m]; ctl.enabled = !!l; if (!l) return; ctl.minDistance = l[0]; ctl.maxDistance = l[1]; ctl.minPolarAngle = l[2]; ctl.maxPolarAngle = l[3]; ctl.autoRotate = m === 'arena' && !calmo; ctl.autoRotateSpeed = .2; ctl.target.copy(mira); ctl.update(); }
  ctl.addEventListener('start', function () { ctl.autoRotate = false; });
  function mirarDe() { dirv.copy(mira).sub(cam.position).normalize(); olhar.yaw = Math.atan2(dirv.x, dirv.z); olhar.pitch = Math.asin(dirv.y); }

  // ---- modos
  var teto = true, tetoU = true;
  function ambiente() {
    var m = modo, dentro = m === 'bloco' || m === 'vista' || m === 'campo' || m === 'gol', jogo = m === 'campo' || m === 'gol' || m === 'vista'; tetoU = m === 'setores' ? false : dentro ? true : teto; AR.cobrir(tetoU);
    CID.grupo.children.forEach(function (o, i) { if (i) o.visible = !dentro; }); AR.torcida.visible = m === 'campo' || m === 'gol' || (m === 'vista' && torcidaOn); JG.grupo.visible = jogo || m === 'arena'; foco(m === 'bloco'); AR.teloes.visible = m !== 'bloco'; $('#jogo').hidden = !jogo; $('#lado').style.display = m === 'vista' || m === 'gol' || (m === 'campo' && retrato()) || m === 'esplanada' ? 'none' : ''; $('#festa').hidden = jogo || m === 'setores' || m === 'bloco'; $('#b-estatua').hidden = m === 'bairro'; $('#b-estatua span').textContent = m !== 'estatua' ? 'Ver a estátua' : perto ? 'Ver inteira' : 'Ver de perto'; $('#b-teto').hidden = m !== 'arena'; $('#j-seguir').hidden = m === 'gol'; $('#j-sair').hidden = $('#j-angulo').hidden = m !== 'gol';
    doc.setAttribute('data-modo', m); $$('nav [data-ir]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.ir === m || ((m === 'esplanada' || m === 'estatua') && b.dataset.ir === 'arena') || (b.dataset.ir === 'setores' && (m === 'bloco' || m === 'vista')))); });
    $('#dica').innerHTML = m === 'campo' ? 'W A S D para andar<small>Arraste para olhar em volta</small>' : m === 'arena' ? 'Clique na arquibancada<small>Arraste para girar, role para aproximar</small>' : m === 'estatua' ? 'Renato Portaluppi<small>Arraste para girar em volta da estátua</small>' : m === 'esplanada' ? 'Esplanada<small>Arraste para olhar em volta</small>' : m === 'bairro' ? 'Humaitá e Farrapos<small>Mapa © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></small>' : '';
  }
  function dentroDe(m) { return m === 'bloco' || m === 'vista' || m === 'campo' || m === 'gol'; }
  var torcidaOn = false, focoV = 0; function foco(v) { focoV = v ? 1 : 0; if (v) { var c = AR.cadeira(sel.t, sel.b, sel.f, sel.c); AR.uniformes.foco.value.set(c.x, c.y + .6, c.z, AR.uniformes.foco.value.w); } }
  function url(h) { try { history.replaceState(null, '', location.pathname + location.search + (h ? '#' + h : '')); } catch (e) { /* arquivo local */ } }
  function ir(m, op) {
    op = op || {}; var ant = modo, d, meio = [], dentroAnt = dentroDe(ant); sopro(null); AR.realcar(null); seguir(false);
    if (m !== 'estatua') perto = false; if (m === 'gol') return verGol();
    if (m === 'bloco') d = blocoCam(sel); else if (m === 'vista') d = vistaCam(sel); else d = alvoDe(m);
    if (m === 'bloco' || m === 'vista') { AR.detalhar(sel.t, sel.b); AR.selecionar(m === 'bloco' ? AR.cadeira(sel.t, sel.b, sel.f, sel.c) : null); url('cadeira=' + [AR.numero(sel.t, sel.b), sel.f + 1, sel.c + 1].join('-')); } else { AR.selecionar(null); url(m === 'arena' ? '' : m); }
    modo = m; var indo = dentroDe(m); if (indo !== dentroAnt || ant === 'setores') { if (indo) meio = [V(d.p.x * .25, Math.max(95, cam.position.y * .5), d.p.z * .25 + 1), V(d.p.x * .5, 46, d.p.z * .5)]; else meio = [V(cam.position.x * .45, 52, cam.position.z * .45), V(d.p.x * .3, 130, d.p.z * .3)]; if (ant === 'setores') meio.shift(); }
    var dist = cam.position.distanceTo(d.p), dur = op.dur || lim(.9 + dist / 170, .7, 3.2); painel();
    var chegar = function () { mira.copy(d.a); cam.position.copy(d.p); cam.fov = d.f || 32; cam.updateProjectionMatrix(); desl.v = d.o || 0; mirarDe(); ambiente(); limites(m); if (op.fim) op.fim(); };
    if (op.ja) return chegar(); if (indo && !dentroAnt) { var m2 = modo; modo = ant; modo = m2; ambienteVoo = function (k) { if (k > .62) { ambienteVoo = null; ambiente(); } }; doc.setAttribute('data-modo', m); } else ambiente();
    voar(d, dur, meio, chegar);
  }
  var ambienteVoo = null;

  // ---- jogo e gol
  var tj = 4, rodando = true, seg = false, angulo = 0, voltar = 'campo', marcou = false, ANG = ['TV', 'Atrás do gol', 'Na trave'];
  function seguir(v) { seg = v; $('#j-seguir').setAttribute('aria-pressed', String(v)); }
  function verGol() { if (modo !== 'gol') voltar = modo === 'vista' ? 'vista' : modo === 'campo' ? 'campo' : 'arena'; viagem = null; modo = 'gol'; tj = JG.GOL - 7.2; rodando = true; angulo = 0; desl.v = 0; aplicarDesl(); ctl.enabled = false; AR.selecionar(null); AR.realcar(null); sopro(null); painel(); ambiente(); cameraGol(0, true); rotAng(); url('gol'); }
  function rotAng() { $('#j-angulo span').textContent = 'Câmera: ' + ANG[angulo]; }
  var alvoG = V(0, 0, 0), posG = V(0, 0, 0);
  function cameraGol(dt, ja) { var b = JG.bola(tj), p, f; if (angulo === 0) { p = posG.set(lim(b.x * .75 + 6, -30, 40), 22, 46); f = 27; } else if (angulo === 1) { p = posG.set(60.2, 12.2, -6.5); f = 46; } else { p = posG.set(51.4, 8.15, -6.2); f = 58; } var a = V(b.x, b.y + 7.4, b.z), k = ja ? 1 : 1 - Math.exp(-dt * 5); if (tj % JG.DUR > JG.GOL + 1.2) a.set(44, 8.4, 20); alvoG.lerp(a, k); if (ja) alvoG.copy(a); cam.position.lerp(p, ja || angulo ? 1 : k); cam.fov = f * (retrato() ? 1.35 : 1); cam.updateProjectionMatrix(); cam.lookAt(alvoG); mira.copy(alvoG); }
  $('#j-gol').onclick = verGol; $('#j-seguir').onclick = function () { seguir(!seg); if (!seg) mirarDe(); }; $('#j-pausa').onclick = function () { rodando = !rodando; this.setAttribute('aria-label', rodando ? 'Pausar' : 'Continuar'); this.innerHTML = rodando ? '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 4.500v15l12-7.500z"/></svg>'; };
  $('#j-angulo').onclick = function () { angulo = (angulo + 1) % 3; rotAng(); cameraGol(0, true); }; $('#j-sair').onclick = function () { ir(voltar, { ja: true }); };

  // ---- painel
  var filtro = 'Todos', P = $('#painel');
  function setores() { var s = {}, l = []; for (var t = 0; t < AR.ANEIS.length; t++) for (var b = 0; b < AR.NB; b++) { if (!AR.existe(t, b)) continue; var n = AR.setor(t, b), k = s[n]; if (!k) { k = s[n] = { n: n, t: t, l: AR.quad(b), b: [] }; l.push(k); } if (k.t === t) k.b.push(b); } return l; }
  function meioSetor(s) { var d = function (x) { return s.b.reduce(function (q, y) { var e = Math.abs(x - y); return q + Math.min(e, 36 - e); }, 0); }; return s.b.reduce(function (a, b) { return d(b) < d(a) ? b : a; }); }
  function noFiltro(l) { return filtro === 'Todos' || { Norte: /N/, Sul: /S/, Leste: /L|E/, Oeste: /O|W/ }[filtro].test(l); }
  function mapa(s) { var o = '<svg viewBox="-112 -95 224 190" aria-hidden="true"><g transform="rotate(180)">', f = function (u, r) { var p = AR.P(u, r, 0); return p.x.toFixed(1) + ',' + p.z.toFixed(1); }; AR.ANEIS.forEach(function (a, t) { for (var b = 0; b < AR.NB; b++) { if (!AR.existe(t, b)) continue; var p = [], m0 = [14, 28.6, 33.4, 38][t], m1 = AR.eGeral(t, b) ? 33 : [28.2, 33, 37.6, 54][t]; for (var k = 0; k <= 4; k++) p.push(f((b - .46 + .92 * k / 4) / AR.NB, m0 + .3)); for (k = 4; k >= 0; k--) p.push(f((b - .46 + .92 * k / 4) / AR.NB, m1 - .4)); o += '<polygon points="' + p.join(' ') + '" fill="' + (t === s.t && b === s.b ? '#ffd23c' : ['#3a9fe6', '#2477b8', '#12406f', '#2b84c8'][t]) + '"/>'; } }); return o + '<rect x="-52" y="-34" width="104" height="68" fill="#1e7a3c"/><path d="M0-34V34" stroke="#ffffff90"/></g></svg>'; }
  function painel() {
    if (modo === 'setores') {
      P.hidden = false; P.innerHTML = '<h1>Escolha o setor</h1><p>Ou clique direto na arquibancada.</p><div class="filtro">' + ['Todos', 'Norte', 'Sul', 'Leste', 'Oeste'].map(function (f) { return '<button data-f="' + f + '" aria-pressed="' + (f === filtro) + '">' + f + '</button>'; }).join('') + '</div>' + setores().map(function (s, i) { return !noFiltro(s.l) ? '' : '<button class="setor" data-s="' + i + '" style="--c:' + ['#3a9fe6', '#2477b8', '#12406f', '#0d86da'][s.t] + '"><i></i><span><b>' + s.n + '</b><small>' + s.b.length + ' blocos, ' + (AR.eGeral(s.t, s.b[0]) ? 'em pé' : AR.ANEIS[s.t].n + ' filas') + '</small></span>' + IC.d + '</button>'; }).join('');
    } else if (modo === 'bloco' || modo === 'vista') {
      var v = modo === 'vista', par = function (k, t) { return '<button data-p="' + k + '-" aria-label="' + t + ' anterior">' + IC.e + '</button>', 0; };
      P.hidden = false; P.innerHTML = '<div class="topo"><button data-a="' + (v ? 'bloco' : 'setores') + '">' + IC.volta + (v ? 'Trocar lugar' : 'Setores') + '</button><button data-a="arena" aria-label="Fechar">' + IC.x + '</button></div><h1>' + AR.setor(sel.t, sel.b) + '</h1><p>' + (v ? 'Arraste para olhar em volta.' : AR.eGeral(sel.t, sel.b) ? 'Setor em pé. Clique em um degrau.' : 'Clique em uma cadeira.') + '</p><div class="mapa">' + mapa(sel) + '<div>Bloco<strong>' + AR.numero(sel.t, sel.b) + '</strong><span class="par"><button data-p="b-" aria-label="Bloco anterior">' + IC.e + '</button><button data-p="b+" aria-label="Próximo bloco">' + IC.d + '</button></span></div></div><div class="passos">' + [['f', AR.eGeral(sel.t, sel.b) ? 'Degrau' : 'Fila', sel.f + 1], ['c', AR.eGeral(sel.t, sel.b) ? 'Posição' : 'Cadeira', sel.c + 1]].map(function (k) { return '<label>' + k[1] + '<div><button data-p="' + k[0] + '-" aria-label="' + k[1] + ' anterior">' + IC.e + '</button><b>' + k[2] + '</b><button data-p="' + k[0] + '+" aria-label="Próxima ' + k[1].toLowerCase() + '">' + IC.d + '</button></div></label>'; }).join('') + '</div>' + (v ? '<button class="acao leve" data-a="torcida">' + (torcidaOn ? 'Esvaziar o estádio' : 'Encher o estádio') + '</button><div class="dois"><button class="acao leve" data-a="elo">' + IC.elo + 'Copiar link</button><button class="acao leve" data-a="foto">' + IC.baixar + 'Salvar foto</button></div>' : '<button class="acao" data-a="vista">' + IC.olho + (AR.eGeral(sel.t, sel.b) ? 'Ver deste lugar' : 'Ver desta cadeira') + '</button>');
    } else P.hidden = true;
  }
  function mudar(k) { var d = k[1] === '+' ? 1 : -1; if (k[0] === 'b') do sel.b = (sel.b + d + AR.NB) % AR.NB; while (!AR.existe(sel.t, sel.b)); var a = AR.anelDe(sel.t, sel.b); sel.f = Math.min(sel.f, a.n - 1); if (k[0] === 'f') sel.f = lim(sel.f + d, 0, a.n - 1); var n = AR.fileiras[sel.t][sel.b][sel.f].n; if (k[0] === 'c') sel.c = (sel.c + d + n) % n; sel.c = lim(sel.c, 0, n - 1); if (k[0] === 'b' || modo === 'vista') ir(modo, { dur: .7 }); else marcar(); }
  function marcar() { AR.selecionar(AR.cadeira(sel.t, sel.b, sel.f, sel.c)); foco(true); url('cadeira=' + [AR.numero(sel.t, sel.b), sel.f + 1, sel.c + 1].join('-')); painel(); }
  function abrirBloco(t, b, f, c) { sel.t = t; sel.b = b; sel.f = f === undefined ? Math.floor(AR.anelDe(t, b).n * .55) : f; var n = AR.fileiras[t][b][sel.f].n; sel.c = c === undefined ? Math.floor(n / 2) : lim(c, 0, n - 1); ir('bloco'); }
  P.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset; if (d.f) { filtro = d.f; painel(); } else if (d.s) { var s = setores()[+d.s]; abrirBloco(s.t, meioSetor(s)); } else if (d.p) { var alvo = d.p; mudar(alvo); var nb = P.querySelector('[data-p="' + alvo + '"]'); if (nb) nb.focus({ preventScroll: true }); } else if (d.a === 'torcida') { torcidaOn = !torcidaOn; AR.torcida.visible = torcidaOn; painel(); } else if (d.a === 'elo') copiar(); else if (d.a === 'foto') foto(); else if (d.a) ir(d.a);
  });
  P.addEventListener('pointerover', function (e) { var b = e.target.closest('[data-s]'); if (modo === 'setores') { var s = b && setores()[+b.dataset.s]; AR.realcar(s ? function (t, k) { return t === s.t && s.b.indexOf(k) >= 0; } : null); } }); P.addEventListener('pointerleave', function () { if (modo === 'setores') AR.realcar(null); });
  function aviso(t) { var a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.classList.remove('on'); }, 2400); }
  function copiar() { var ok = function () { aviso('Link copiado'); }, l = location.href; if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(l).then(ok, function () { prompt('Copie o link:', l); }); else prompt('Copie o link:', l); }
  function foto() {
    ren.render(cena, cam); var W = 1200, H = 1500, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'), s = canvas, e = Math.max(W / s.width, 1130 / s.height); x.fillStyle = '#071426'; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); x.rect(0, 0, W, 1130); x.clip(); x.drawImage(s, (W - s.width * e) / 2, (1130 - s.height * e) / 2, s.width * e, s.height * e); x.restore();
    ['#0d86da', '#f4f8fb', '#05090f'].forEach(function (k, i) { x.fillStyle = k; x.fillRect(i * 400, 1130, 400, 14); }); x.fillStyle = '#fff'; x.font = '800 104px "Roboto Condensed",Arial'; x.fillText(AR.setor(sel.t, sel.b), 60, 1270); x.font = '600 52px "Roboto Condensed",Arial'; x.fillStyle = '#a9d6f8'; x.fillText('Bloco ' + AR.numero(sel.t, sel.b) + (AR.eGeral(sel.t, sel.b) ? '    Degrau ' : '    Fila ') + (sel.f + 1) + (AR.eGeral(sel.t, sel.b) ? '    Posição ' : '    Cadeira ') + (sel.c + 1), 60, 1346); x.font = '500 32px Roboto,Arial'; x.fillStyle = '#8ba3bd'; x.fillText('Arena do Grêmio em 3D. Simulação, não vale como ingresso.', 60, 1440);
    c.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'minha-cadeira-na-arena.png'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); aviso('Foto salva'); });
  }

  // ---- ponteiro: passar, clicar, olhar
  var ray = new T.Raycaster(), pt = new T.Vector2(), baixo = null, pin = {};
  function acha(e) { pt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(pt, cam); var o = ray.ray.origin.clone(); o.y -= 7; return AR.apontar(o, ray.ray.direction, tetoU); }
  function sopro(h, e) { var s = $('#sopro'); s.hidden = !h; canvas.classList.toggle('mao', !!h); if (!h) return; s.innerHTML = h; s.style.transform = 'translate(' + Math.min(innerWidth - s.offsetWidth - 10, e.clientX + 16) + 'px,' + Math.max(10, e.clientY - 62) + 'px)'; }
  canvas.addEventListener('pointerdown', function (e) { pin[e.pointerId] = 1; baixo = { x: e.clientX, y: e.clientY, ux: e.clientX, uy: e.clientY, n: Object.keys(pin).length, d: 0 }; if (olhando()) canvas.setPointerCapture(e.pointerId); });
  function olhando() { return (modo === 'vista' || modo === 'campo' || modo === 'esplanada') && !viagem; }
  canvas.addEventListener('pointermove', function (e) {
    if (baixo) { baixo.d = Math.max(baixo.d, Math.hypot(e.clientX - baixo.x, e.clientY - baixo.y)); if (olhando()) { if (seg) { seguir(false); mirarDe(); } var k = cam.fov / innerHeight * Math.PI / 180; olhar.yaw += (e.clientX - baixo.ux) * k; olhar.pitch = lim(olhar.pitch + (e.clientY - baixo.uy) * k, -1.3, 1.2); } baixo.ux = e.clientX; baixo.uy = e.clientY; if (baixo.d > 6) sopro(null); return; }
    if (viagem || e.pointerType === 'touch' || !AR) return; if (modo !== 'arena' && modo !== 'setores' && modo !== 'bloco') return; var a = acha(e); if (!a) { sopro(null); AR.realcar(null); return; }
    if (modo === 'bloco' && a.t === sel.t) sopro('<b>Bloco ' + AR.numero(a.t, a.b) + (AR.eGeral(a.t, a.b) ? '</b>Degrau ' : '</b>Fila ') + (a.f + 1) + (AR.eGeral(a.t, a.b) ? ', posição ' : ', cadeira ') + (a.c + 1), e); else { AR.realcar(function (t, b) { return t === a.t && b === a.b; }); sopro('<b>' + AR.setor(a.t, a.b) + '</b>Bloco ' + AR.numero(a.t, a.b), e); }
  });
  function solta(e) { delete pin[e.pointerId]; var b = baixo; baixo = null; if (!b || b.d > 6 || b.n > 1 || viagem || e.type !== 'pointerup') return; if (modo !== 'arena' && modo !== 'setores' && modo !== 'bloco') return; var a = acha(e); if (!a) return; if (modo === 'bloco' && a.t === sel.t && a.b === sel.b) { sel.f = a.f; sel.c = a.c; marcar(); } else abrirBloco(a.t, a.b, a.f, a.c); }
  canvas.addEventListener('pointerup', solta); canvas.addEventListener('pointercancel', solta); canvas.addEventListener('pointerleave', function () { if (!baixo) { sopro(null); if (AR) AR.realcar(null); } });
  canvas.addEventListener('dblclick', function () { if (modo === 'bloco') ir('vista'); });
  canvas.addEventListener('wheel', function (e) { if (!olhando()) return; e.preventDefault(); cam.fov = lim(cam.fov * (e.deltaY > 0 ? 1.06 : .94), 18, 78); cam.updateProjectionMatrix(); }, { passive: false });
  // ---- horário: dia, fim de tarde e noite. ?hora=dia abre direto; a escolha fica guardada
  var CL = window.ARENA_CLIMA; function hora(n, ja) { CL.mudar(n, ja || calmo); $$('#clima button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.c === CL.nome())); }); doc.setAttribute('data-hora', CL.nome()); try { localStorage.setItem('arena-hora', CL.nome()); } catch (e) { /* sem armazenamento */ } }
  (function () { var n = q.get('hora'); if (!n) try { n = localStorage.getItem('arena-hora'); } catch (e) { /* sem armazenamento */ } hora(/^(dia|tarde|noite)$/.test(n) ? n : 'noite', true); })();
  $$('#clima button').forEach(function (b) { b.onclick = function () { hora(b.dataset.c); }; });
  var tec = {}; addEventListener('keydown', function (e) { if (e.target.closest && e.target.closest('dialog,input')) return; var k = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[e.key] || e.key.toLowerCase(); tec[k] = 1; if (e.key === 'Escape' && !viagem) ir(modo === 'vista' ? 'bloco' : modo === 'bloco' ? 'setores' : modo === 'gol' ? voltar : 'arena', modo === 'gol' ? { ja: true } : {}); if (modo === 'bloco' && /^Arrow/.test(e.key) && !viagem) { e.preventDefault(); mudar({ ArrowUp: 'f+', ArrowDown: 'f-', ArrowLeft: 'c-', ArrowRight: 'c+' }[e.key]); } });
  addEventListener('keyup', function (e) { delete tec[{ ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd' }[e.key] || e.key.toLowerCase()]; }); addEventListener('blur', function () { tec = {}; });
  $$('#andar button').forEach(function (b) { b.onpointerdown = function (e) { b.setPointerCapture(e.pointerId); tec[b.dataset.k] = 1; }; b.onpointerup = b.onpointercancel = function () { delete tec[b.dataset.k]; }; });
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-ir]'); if (b && AR && modo !== 'carga') ir(b.dataset.ir); });
  $('#lado').addEventListener('click', function (e) { var b = e.target.closest('[data-z]'); if (!b || viagem) return; var z = +b.dataset.z; if (!z) return ir(modo); if (modo === 'campo') { cam.fov = lim(cam.fov * (z > 0 ? .8 : 1.25), 18, 78); cam.updateProjectionMatrix(); return; } var d = cam.position.clone().sub(ctl.target), n = lim(d.length() * (z > 0 ? .74 : 1.35), ctl.minDistance, ctl.maxDistance), o = desl.v, f = cam.fov; voar({ p: ctl.target.clone().add(d.setLength(n)), a: ctl.target.clone(), f: f, o: o }, .4, [], function () { ctl.enabled = true; }); });
  $('#b-teto').onclick = function () { teto = !teto; this.setAttribute('aria-pressed', String(teto)); ambiente(); aviso(teto ? 'Cobertura completa' : 'Sem cobertura'); };
  $('#b-sobre').onclick = function () { $('#sobre').showModal(); }; $('#b-cheia').onclick = function () { document.fullscreenElement ? document.exitFullscreen() : doc.requestFullscreen && doc.requestFullscreen().catch(function () {}); };

  // ---- som da torcida, sintetizado na hora
  var som = null; function torcida(on) {
    if (!som) { var C = new (window.AudioContext || window.webkitAudioContext)(), b = C.createBuffer(2, C.sampleRate * 6, C.sampleRate); for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch), l = 0; for (var i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 9 * (.75 + .25 * Math.sin(i / C.sampleRate * Math.PI * 2 / 3 + ch)); } } var s = C.createBufferSource(); s.buffer = b; s.loop = true; var f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5; var g = C.createGain(), m = C.createGain(); g.gain.value = .10; m.gain.value = 0; s.connect(f); f.connect(g); g.connect(m); m.connect(C.destination); s.start(); som = { C: C, f: f, g: g, m: m, on: false }; }
    som.on = on; som.C.resume(); som.m.gain.setTargetAtTime(on ? 1 : 0, som.C.currentTime, .3); var b = $('#b-som'); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Desligar o som' : 'Ligar o som'); b.querySelector('.x').setAttribute('d', on ? 'M16 9a4.500 4.500 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11' : 'M16 9.500l5 5M21 9.500l-5 5');
  };

  // ---- pinos
  var pinos = [], v3 = V(0, 0, 0); function pino(t, x, y, z, m, f) { var e = document.createElement(f ? 'button' : 'div'); e.className = 'pino'; e.textContent = t; if (f) e.onclick = f; $('#pinos').appendChild(e); pinos.push({ e: e, p: V(x, y, z), m: m }); }
  function pinar() { pinos.forEach(function (k) { var on = !viagem && k.m.indexOf(modo) >= 0; if (on) { v3.copy(k.p).project(cam); if (!k.w) k.w = k.e.offsetWidth; on = v3.z < 1 && Math.abs(v3.x) < 1 - (k.w + 12) / innerWidth && v3.y < .8 && v3.y > -.74; if (on) k.e.style.transform = 'translate(' + ((v3.x + 1) / 2 * innerWidth - k.w / 2).toFixed(1) + 'px,' + ((1 - v3.y) / 2 * innerHeight - 46).toFixed(1) + 'px)'; } if (k.on !== on) { k.on = on; k.e.style.visibility = on ? 'visible' : 'hidden'; } }); }

  // ---- fogos: no gol, pelo botão e de tempos em tempos na vista de fora
  var FS = null, proxShow = 1.2;
  function show() { FS.disparar(); proxShow = 34; tiros(); }
  function tiros() { if (som && som.on) { for (var i = 0; i < 22; i++) estampido(.25 + i * .5 + Math.random() * .3); } }
  function estampido(q) { var C = som.C, t = C.currentTime + q, n = C.createBufferSource(), b = C.createBuffer(1, C.sampleRate * .6, C.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / C.sampleRate * 9); n.buffer = b; var f = C.createBiquadFilter(), g = C.createGain(); f.type = 'lowpass'; f.frequency.value = 260 + Math.random() * 500; g.gain.value = .5 + Math.random() * .5; n.connect(f); f.connect(g); g.connect(som.m); n.start(t); }
  $$('[data-fx]').forEach(function (b) { b.onclick = function () { proxShow = 45; if (b.dataset.fx === 'fogos') { FS.fogos(); tiros(); } else FS.fumaca(); }; });
  var perto = false; $('#b-estatua').onclick = function () { if (modo !== 'estatua') return ir('estatua'); perto = !perto; ir('estatua', { dur: 1.1 }); };

  // ---- músicas: o player do YouTube só é carregado quando a pessoa abre o painel
  var YT_ = null, mus = -1, tocando = false, fundo = false, mudo = false, web = /^https?:$/.test(location.protocol);
  (function () {
    var M = window.MUSICAS, box = $('#musica'), ol = $('#m-lista'); M.itens.forEach(function (m, i) { var li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('span'), t = document.createElement('small'); n.textContent = m[1]; t.textContent = m[2]; b.appendChild(n); b.appendChild(t); b.onclick = function () { escolher(i); }; li.appendChild(b); ol.appendChild(li); });
    function abrir(v) { box.hidden = !v; $('#b-musica').setAttribute('aria-expanded', String(v)); if (v) preparar(false); if (v && !web) $('#m-yt').innerHTML = '<p>O YouTube só toca aqui dentro com o site publicado. Neste arquivo local, a música escolhida abre no YouTube.</p>'; }
    function estado() { $('#m-play').textContent = tocando ? 'Pausar' : 'Tocar'; [].forEach.call(ol.querySelectorAll('button'), function (b, i) { b.setAttribute('aria-current', String(i === mus)); }); if (som) som.g.gain.setTargetAtTime(tocando ? .03 : .10, som.C.currentTime, .4); }
    // a pessoa escolheu na lista: volume cheio e ícone ligado
    function escolher(i) { fundo = false; mudo = false; torcida(true); tocar(i); volume(); }
    function volume() { if (!YT_ || !YT_.setVolume) return; YT_.setVolume(fundo ? 60 : 100); mudo ? YT_.mute() : YT_.unMute(); }
    // ícone de volume: torcida + música da Geral. Se já há música da lista tocando, é ela que fica
    $('#b-som').onclick = function () {
      var on = !(som && som.on); torcida(on); mudo = !on;
      if (!on) { if (fundo) { tocando = false; estado(); if (YT_ && YT_.pauseVideo) YT_.pauseVideo(); if (YT_ && !YT_.setVolume) YT_.fila = false; box.hidden = true; } volume(); return; }
      if (!web) return aviso('Som da torcida ligado. A música toca na versão publicada.');
      if (tocando && !fundo) return volume();
      fundo = true; box.hidden = false; box.classList.add('mini'); $('#m-mini').setAttribute('aria-label', 'Abrir a lista');
      if (YT_ && YT_.playVideo && mus >= 0) { volume(); YT_.playVideo(); } else tocar(mus >= 0 ? mus : Math.floor(Math.random() * M.itens.length));
      setTimeout(function () { if (fundo && !mudo && !tocando) aviso('Toque no vídeo para começar a música'); }, 7000);
    };
    function tocar(i) { mus = (i + M.itens.length) % M.itens.length; var id = M.itens[mus][0]; if (!web) { estado(); window.open('https://www.youtube.com/watch?v=' + id + '&list=' + M.lista, '_blank', 'noopener'); return; } if (YT_ && YT_.loadVideoById) { YT_.loadVideoById(id); estado(); return; } estado(); if (YT_) { YT_.fila = true; return; } preparar(true); }
    function preparar(ja) { if (YT_ || !web) return; YT_ = { fila: ja };
      window.onYouTubeIframeAPIReady = function () { var pl = new YT.Player('m-yt', { host: 'https://www.youtube-nocookie.com', videoId: M.itens[Math.max(0, mus)][0], playerVars: { playsinline: 1, rel: 0, origin: location.origin }, events: { onReady: function () { var f = YT_ && YT_.fila; YT_ = pl; volume(); if (f) YT_.loadVideoById(M.itens[mus][0]); }, onStateChange: function (e) { if (e.data === 0) return tocar(mus + 1); if (e.data === 1 && fundo && mudo) return pl.pauseVideo(); /* o aviso de 'tocando' chegou depois de desligar */ if (e.data === 1 || e.data === 2) { tocando = e.data === 1; if (tocando) volume(); estado(); } doc.setAttribute('data-musica', String(e.data)); }, onError: function () { aviso('Essa música não tocou. Indo para a próxima.'); setTimeout(function () { tocar(mus + 1); }, 900); } } }); };
      script('https://www.youtube.com/iframe_api').catch(function () { YT_ = null; aviso('Sem conexão com o YouTube'); }); }
    $('#b-musica').onclick = function () { // fechado ou pequeno: abre a lista. Lista aberta: volta ao tocador pequeno se houver música, senão fecha
      var lista = !box.hidden && !box.classList.contains('mini'), m = lista && tocando; if (!lista || !m) abrir(!lista); box.classList.toggle('mini', m); $('#m-mini').setAttribute('aria-label', m ? 'Abrir a lista' : 'Recolher a lista'); }; $('#m-mini').onclick = function () { var m = box.classList.toggle('mini'); this.setAttribute('aria-label', m ? 'Abrir a lista' : 'Recolher a lista'); }; $('#m-x').onclick = function () { if (YT_ && YT_.stopVideo) YT_.stopVideo(); tocando = fundo = false; estado(); abrir(false); if (!compacto.matches) $('#b-musica').focus(); };
    $('#m-play').onclick = function () { if (YT_ && YT_.getPlayerState) tocando ? YT_.pauseVideo() : YT_.playVideo(); else escolher(Math.max(0, mus)); }; $('#m-ant').onclick = function () { escolher(mus - 1); }; $('#m-prox').onclick = function () { escolher(mus + 1); };
  })();

  // ---- laço
  var rel = new T.Clock(), festa = 0;
  function quadro() {
    requestAnimationFrame(quadro); var dt = Math.min(.05, rel.getDelta()); if (!AR || modo === 'carga') return; CL.quadro(dt, cam);
    if (viagem) { var v = viagem; v.t = Math.min(1, v.t + dt / v.dur); var k = v.t < .5 ? 4 * v.t * v.t * v.t : 1 - Math.pow(-2 * v.t + 2, 3) / 2; v.c.getPoint(k, cam.position); mira.lerpVectors(v.a0, v.a1, k); cam.fov = v.f0 + (v.f1 - v.f0) * k; desl.v = v.o0 + (v.o1 - v.o0) * k; cam.lookAt(mira); cam.updateProjectionMatrix(); if (ambienteVoo) ambienteVoo(k); if (v.t >= 1) { viagem = null; ambienteVoo = null; if (v.fim) v.fim(); } }
    else if (modo === 'gol') cameraGol(dt);
    else if (modo === 'vista' || modo === 'campo' || modo === 'esplanada') {
      if (modo === 'campo') { var fw = (tec.w ? 1 : 0) - (tec.s ? 1 : 0), sd = (tec.d ? 1 : 0) - (tec.a ? 1 : 0); if (fw || sd) { var s = dt * 7.5, sy = Math.sin(olhar.yaw), cy = Math.cos(olhar.yaw); cam.position.x = lim(cam.position.x + (sy * fw - cy * sd) * s, -56, 56); cam.position.z = lim(cam.position.z + (cy * fw + sy * sd) * s, -37, 37); } }
      if (seg) { var b = JG.bola(tj); v3.set(b.x, b.y + 7.6, b.z); mira.lerp(v3, 1 - Math.exp(-dt * 6)); cam.lookAt(mira); } else { var cp = Math.cos(olhar.pitch); mira.set(cam.position.x + Math.sin(olhar.yaw) * cp * 30, cam.position.y + Math.sin(olhar.pitch) * 30, cam.position.z + Math.cos(olhar.yaw) * cp * 30); cam.lookAt(mira); }
    } else { if (modo === 'bloco' && orb.on && cam.position.distanceToSquared(orb.usada) < 1e-6) cam.position.copy(orb.livre); ctl.update(); mira.copy(ctl.target); if (modo === 'bloco') desviar(); else orb.on = false; }
    aplicarDesl(); var dist = cam.position.distanceTo(mira), nr = dentroDe(modo) && !viagem ? .25 : lim(dist * .02, modo === 'estatua' ? .1 : .4, 12); if (viagem) nr = lim((cam.position.y - 8) * .04, .15, 8); if (Math.abs(cam.near - nr) > .05 * nr) { cam.near = nr; cam.updateProjectionMatrix(); }
    if (JG.grupo.visible) { if (rodando) tj += dt * (modo === 'gol' && tj % JG.DUR > JG.GOL - 1.0 && tj % JG.DUR < JG.GOL + .5 ? .5 : 1); if (modo === 'gol' && tj > JG.GOL + 11) tj = JG.GOL - 7.2; JG.desenha(tj, cam); } AR.torcida.perto(cam);
    var tq = ((tj % JG.DUR) + JG.DUR) % JG.DUR, gol = tq > JG.GOL && (modo === 'campo' || modo === 'gol' || modo === 'vista'); if (gol !== marcou) { marcou = gol; if (gol) show(); $('#pl').textContent = gol ? '1 × 0' : '0 × 0'; AR.placar(gol ? 1 : 0, 0, gol); var gg = $('#gol'); gg.textContent = gol ? 'Gol do Grêmio!' : ''; gg.classList.toggle('on', gol); if (gol) setTimeout(function () { gg.classList.remove('on'); AR.placar(1, 0); }, 3600); if (som) som.g.gain.setTargetAtTime(gol ? .62 : tocando ? .03 : .10, som.C.currentTime, gol ? .12 : 1.5); }
    festa += ((gol && tq < JG.GOL + 9 ? 1 : 0) - festa) * Math.min(1, dt * 3); var U = AR.uniformes; U.festa.value = festa; U.t.value += dt; U.foco.value.w += (focoV - U.foco.value.w) * Math.min(1, dt * 7); FS.panos.visible = AR.torcida.visible && !(modo === 'vista' && AR.eGeral(sel.t, sel.b)); if (!calmo && !viagem && (modo === 'arena' || modo === 'esplanada')) { proxShow -= dt; if (proxShow <= 0) show(); } FS.quadro(dt, dentroDe(modo)); v3.set(72, 13, 0); AR.barras.visible = cam.position.distanceTo(v3) < 62; AR.leds.material.map.offset.x = (AR.leds.material.map.offset.x + dt * .035) % 1;
    var d = cam.position.length(); CID.uniformes.nevN.value = Math.max(800, d * 1.05); CID.uniformes.nevF.value = 2500 + d; CID.quadro(dt, cam, calmo || (dentroDe(modo) && !viagem)); ren.render(cena, cam); pinar();
  }
  function tamanho() { ren.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); pinos.forEach(function (k) { k.w = 0; }); if (AR) AR.escP.value = innerHeight * ren.getPixelRatio() / (2 * Math.tan(16 * Math.PI / 180)); if (CID) CID.tamanho(innerHeight * ren.getPixelRatio(), 32); }
  // ---- celular: menu hambúrguer à direita com navegação, horário e atalhos
  (function () {
    var nav = $('nav'), b = $('#b-menu'), veu = $('#veu-menu'), casas = [$('#clima'), $('.ops')].map(function (e) { return { e: e, p: e.parentNode, n: e.nextSibling }; }), bs = $('#b-som'), bsN = bs.nextSibling;
    function menu(v, foco) { doc.toggleAttribute('data-menu', v); b.setAttribute('aria-expanded', String(v)); b.setAttribute('aria-label', v ? 'Fechar o menu' : 'Abrir o menu'); if (v) nav.querySelector('button').focus({ preventScroll: true }); else if (foco) b.focus({ preventScroll: true }); }
    function arruma() { var c = compacto.matches; menu(false); if (c) { casas.forEach(function (k) { nav.appendChild(k.e); }); document.body.appendChild(bs); } else { casas.forEach(function (k) { k.p.insertBefore(k.e, k.n); }); $('.ops').insertBefore(bs, bsN); } if (AR) aplicarDesl(); }
    b.onclick = function () { menu(!doc.hasAttribute('data-menu')); }; veu.onclick = function () { menu(false, true); };
    nav.addEventListener('click', function (e) { if (compacto.matches && e.target.closest('[data-ir],#b-musica,#b-sobre')) menu(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && doc.hasAttribute('data-menu')) { e.stopImmediatePropagation(); menu(false, true); } }, true);
    compacto.addEventListener('change', arruma); arruma();
  })();
  var lw = innerWidth; addEventListener('resize', function () { tamanho(); if (AR && modo !== 'carga' && modo !== 'gol' && lw !== innerWidth) { lw = innerWidth; ir(modo, { ja: true }); } });

  // ---- carga
  function script(s) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  function barra(n) { $('.barra i').style.width = n * 100 + '%'; } function respira() { return new Promise(function (ok) { setTimeout(ok, 16); }); }
  var fontes = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('800 40px "Roboto Condensed"', 'GRÊMIO'), document.fonts.load('900 40px "Roboto Condensed"', 'GRÊMIO'), document.fonts.load('700 40px Roboto', 'GRÊMIO'), document.fonts.load('600 40px "Roboto Slab"', 'CAMPEÃO'), document.fonts.load('italic 900 40px "Roboto Condensed"', 'VAMOS')]), new Promise(function (ok) { setTimeout(ok, 1800); })]).catch(function () {}) : Promise.resolve();
  var brasoes = Promise.all(['gre', 'fla', 'topo'].map(function (k) { return new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = function () { (window.ESCUDOS_IMG = window.ESCUDOS_IMG || {})[k] = i.width ? i : null; ok(); }; i.src = window.ESCUDOS[k].src; }); }));
  Promise.all([script('bairro.js'), script('modelos/arena.glb.js'), script('modelos/estatua.glb.js'), script('modelos/gente.js'), fontes, brasoes]).then(function () { barra(.4); return respira(); }).then(function () { CID = window.RPX_ENTORNO(T, cena, celular); barra(.6); return respira(); }).then(function () { window.GENTE = window.CriarGente(T, ren, celular); AR = window.CriarArena(T, celular); cena.add(AR.grupo); JG = window.CriarJogo(T, AR.grupo, window.GENTE, celular); FS = window.CriarFesta(T, AR, celular); tamanho(); barra(.85); return respira(); }).then(function () {
    var l = new T.GLTFLoader(); l.setMeshoptDecoder(MeshoptDecoder); return Promise.all(['arena', 'estatua'].map(function (n) { var b = atob(window.ARENA_GLB[n]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Promise(function (ok, no) { l.parse(u.buffer, '', ok, no); }); }));
  }).then(function (gls) {
    delete window.ARENA_GLB; AR.estrutura(gls[0], window.ARENA_GANHOS); window.CriarEstatua(T, AR, gls[1], ren); barra(1);
    [['Norte', 104, 0], ['Sul', -104, 0], ['Leste', 0, 84], ['Oeste', 0, -84]].forEach(function (k) { pino(k[0], k[1], 52, k[2], ['arena', 'setores'], function () { filtro = k[0]; var b = { Norte: 0, Leste: 9, Sul: 18, Oeste: 27 }[k[0]]; if (modo === 'setores') painel(); else abrirBloco(2, b); }); });
    var pe_ = AR.dados.estatua; pino('Estátua do Renato', pe_[0], 13.5, pe_[1], ['arena'], function () { ir('estatua'); }); var ps = FS.letreiro.position; pino('Vamos Grêmio!', ps.x, 17, ps.z, ['arena'], function () { ir('esplanada'); });
    pino('Arena do Grêmio', 0, 62, 0, ['bairro'], function () { ir('arena'); }); pino('Freeway', 245, 14, -262, ['bairro']); pino('Delta do Jacuí', -980, 10, -690, ['bairro']); pino('Rio Gravataí', 800, 10, 300, ['bairro']); pino('Humaitá', -370, 20, 800, ['bairro']); pino('Farrapos', -900, 20, 238, ['bairro']);
    window.ARENA = { ir: ir, hora: hora, ctl: ctl, CID: CID, olhar: olhar, FS: FS, show: show, sel: sel, AR: AR, cam: cam, modo: function () { return modo; }, abrirBloco: abrirBloco, acha: acha, tempo: function (v) { if (v !== undefined) tj = v; return tj; } };
    var h = location.hash.slice(1), c = /^cadeira=(\d+)-(\d+)-(\d+)$/.exec(h), ok = false; modo = 'arena'; if (c) { AR.ANEIS.forEach(function (a, t) { var n = +c[1] - a.cent - 1; if (n >= 0 && n < AR.NB && AR.existe(t, n) && +c[2] >= 1 && +c[2] <= AR.anelDe(t, n).n) { sel.t = t; sel.b = n; sel.f = +c[2] - 1; sel.c = lim(+c[3] - 1, 0, AR.fileiras[t][n][sel.f].n - 1); ok = true; } }); }
    if (ok) ir('vista', { ja: true }); else if (/^(bairro|setores|campo|esplanada|estatua)$/.test(h)) ir(h, { ja: true }); else if (h === 'gol') verGol(); else if (calmo || q.has('direto')) ir('arena', { ja: true }); else { cam.position.set(-700, 420, -1750); mira.set(-200, 0, -100); cam.lookAt(mira); modo = 'arena'; painel(); ambiente(); voar(alvoDe('arena'), 6, [V(-900, 210, -900), V(-560, 130, -640)], function () { ir('arena', { ja: true }); }); }
    setTimeout(function () { $('#carga').classList.add('fim'); doc.setAttribute('data-arena', '1'); doc.setAttribute('data-modelos', '1'); }, 80);
  }).catch(function (e) { console.error(e); $('#carga b').textContent = 'Não foi possível abrir a Arena. Recarregue a página.'; });
  quadro();
})();
