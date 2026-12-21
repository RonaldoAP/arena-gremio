/* Carga dos dados. No site publicado cada arquivo vem compactado em binário (pasta dados/, feita por scripts/leve/empacota.mjs) e é aberto aqui; sem isso, ou em navegador antigo, carrega o .js de sempre.
   Também compila todos os efeitos em paralelo antes de mostrar a cena, para a abertura não travar. */
(function () {
  'use strict';
  var P = window.PACOTES, pode = P && /^http/.test(location.protocol) && typeof DecompressionStream === 'function';
  function script(s) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  window.BYTES = function (s) { if (typeof s !== 'string') return s; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  // inversos dos filtros de empacota.mjs
  function i16(u, o, n, st) { var a = new Uint16Array(n); for (var i = 0; i < n; i++) { var v = u[o + i] | u[o + n + i] << 8; v = (v >>> 1) ^ -(v & 1); a[i] = v + (i >= st ? a[i - st] : 0); } return new Uint8Array(a.buffer); }
  function b8(u, o, n, st, d) { var a = new Uint8Array(n), k = o; for (var s = 0; s < st; s++) for (var i = s; i < n; i += st) a[i] = u[k++] + (d && i >= st ? a[i - st] : 0); return a; }
  var ABRE = {
    real: function (j, u) { window.ARENA_REAL = { p: j.p, j: j.j, b: u.slice() }; },
    povo: function (j, u) { return window.MeshoptDecoder.ready.then(function () {
      var o = 0, by = new Uint8Array(j.t), L = j.p, m = L.map(function (p) { return p.o; }), poe = function (i, a) { by.set(a, m[i]); m[i] += a.length; };
      L.forEach(function (p, i) { poe(i, i16(u, o, p.v * 3, 3)); o += p.v * 6; }); L.forEach(function (p, i) { poe(i, b8(u, o, p.v * 3, 3, 1)); o += p.v * 3; }); L.forEach(function (p, i) { poe(i, b8(u, o, p.v, 1, 1)); o += p.v; }); L.forEach(function (p, i) { poe(i, b8(u, o, p.v * 4, 4, 0)); o += p.v * 4; }); L.forEach(function (p, i) { poe(i, b8(u, o, p.v * 4, 4, 1)); o += p.v * 4; }); L.forEach(function (p, i) { poe(i, i16(u, o, p.v * 2, 2)); o += p.v * 4; });
      L.forEach(function (p, i) { var t = new Uint8Array(p.i * 4); window.MeshoptDecoder.decodeIndexBuffer(t, p.i, 4, u.subarray(o, o += j.ix[i])); poe(i, new Uint8Array(new Uint16Array(new Uint32Array(t.buffer)).buffer)); }); window.ARENA_POVO = { p: L, j: j.j, a: j.a, b: by }; }); },
    bairro: function (j, u) { window.RPX_BAIRRO = i16(u, 0, j.n, 2); },
    mov: function (j, u) { var o = 0; for (var k in j.m) { var c = j.m[k], q = c.n * 60, p = c.n * 3; c.q = i16(u, o, q, 60); o += q * 2; c.p = i16(u, o, p, 3); o += p * 2; } window.GENTE_MOV = j.m; },
    glb: function (j, u) { (window.ARENA_GLB = window.ARENA_GLB || {})[j.k] = u.slice(); Object.assign(window, j.g); },
    sala: function (j, u) { var o = 0, D = { d: j.d, img: {} }; j.l.forEach(function (k) { var b = u.slice(o, o += k[1]); if (k[0] === 'glb') D.glb = b; else D.img[k[0]] = URL.createObjectURL(new Blob([b], { type: k[2] })); }); (window.ARENA_SALAS = window.ARENA_SALAS || {})[j.k] = D; },
    gente: function (j, u) { return window.MeshoptDecoder.ready.then(function () {
      var D = j.D, o = 0, by = new Uint8Array(j.t), L = D.p, m = L.map(function (p) { return p.o; }), poe = function (i, a) { by.set(a, m[i]); m[i] += a.length; };
      L.forEach(function (p, i) { poe(i, i16(u, o, p.v * 3, 3)); o += p.v * 6; }); L.forEach(function (p, i) { poe(i, b8(u, o, p.v * 3, 3, 1)); o += p.v * 3; }); L.forEach(function (p, i) { poe(i, b8(u, o, p.v, 1, 1)); o += p.v; }); L.forEach(function (p, i) { poe(i, b8(u, o, p.v * 4, 4, 0)); o += p.v * 4; }); L.forEach(function (p, i) { poe(i, b8(u, o, p.v * 4, 4, 1)); o += p.v * 4; });
      L.forEach(function (p, i) { var t = new Uint8Array(p.i * 4); window.MeshoptDecoder.decodeIndexBuffer(t, p.i, 4, u.subarray(o, o += j.ix[i])); poe(i, new Uint8Array(new Uint16Array(new Uint32Array(t.buffer)).buffer)); }); D.b = by; window.ARENA_GENTE = D; }); }
  };
  window.PEGA = function (s) {
    if (!pode || !P[s]) return script(s);
    return fetch(P[s]).then(function (r) { if (!r.ok) throw Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }).then(function (b) { var n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); return ABRE[j.f](j, new Uint8Array(b, 4 + n)); }).catch(function (e) { console.warn('pacote', s, e); return script(s); });
  };
  function plana(g) { var p = g.attributes.position, n = p.count; if (g.isInstancedBufferGeometry || n > 400 || n < 3) return false; var a = [p.getX(0), p.getY(0), p.getZ(0)], k = 0, u, N, i, v = function (i) { return [p.getX(i) - a[0], p.getY(i) - a[1], p.getZ(i) - a[2]]; }; for (i = 1; i < n; i++) { var w = v(i); if (!u) { if (Math.hypot(w[0], w[1], w[2]) > 1e-4) u = w; continue; } if (!N) { var c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(c[0], c[1], c[2]); if (l > 1e-6) N = [c[0] / l, c[1] / l, c[2] / l]; continue; } if (Math.abs(N[0] * w[0] + N[1] * w[1] + N[2] * w[2]) > 1e-3) return false; } return !!N; }
  // compila os efeitos dos objetos visíveis e espera a placa terminar, sem travar a página
  window.COMPILA = function (ren, cena, cam, so) {                          // so: apenas este grupo ou esta lista, mesmo escondidos
    var lista = Array.isArray(so), f = function (g) { if (lista) so.forEach(g); else if (so) so.traverse(g); else cena.traverseVisible(function (o) { if (o.layers.mask) g(o); }); }, usa = new Map();
    // transparente de dois lados é desenhado duas vezes pelo three.js. Quando dá no mesmo (peça plana, luz somada ou sombra com máscara), desenha uma só
    (lista ? { traverse: f } : so || cena).traverse(function (o) { var m = o.material; if (!m || !m.transparent || m.side !== 2) return; usa.set(m, usa.get(m) !== false && (m.blending === 2 || m.stencilWrite && m.stencilFunc === 517 || plana(o.geometry))); }); usa.forEach(function (v, m) { if (v) m.umaVez = true; });
    var gl = ren.getContext(), ext = gl.getExtension('KHR_parallel_shader_compile'), t0 = performance.now(), i = 0; performance.mark('compila-ini'); ren.compile({ isScene: true, environment: cena.environment, fog: cena.fog, traverse: f, traverseVisible: function (g) { cena.traverseVisible(g); } }, cam);
    return new Promise(function (ok) { (function v() { var l = ren.info.programs; while (ext && i < l.length && gl.getProgramParameter(l[i].program, ext.COMPLETION_STATUS_KHR)) i++; if (!ext || i >= l.length || performance.now() - t0 > 8000) { performance.mark('compila-fim', { detail: i + ' de ' + l.length }); l.forEach(function (p) { if (!p.lido) { p.lido = true; p.getUniforms(); p.getAttributes(); } }); ok(); } else setTimeout(v, 12); })(); });
  };
  // espera a placa terminar o que já foi pedido, sem travar a página
  window.PLACA = function (ren, max) { var gl = ren.getContext(), f = gl.fenceSync && gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now(); gl.flush(); return new Promise(function (ok) { (function v() { if (!f || performance.now() - t0 > (max || 4000) || gl.clientWaitSync(f, 0, 0) !== gl.TIMEOUT_EXPIRED) { if (f) gl.deleteSync(f); ok(); } else setTimeout(v, 10); })(); }); };
  /* Abertura em etapas: guarda() tira da vista o que pode chegar depois; solta() devolve um material por vez, na ordem de nivel(), já compilado e com uma pausa para a placa.
     Preparar tudo de uma vez travava a primeira visita por vários segundos. */
  window.ETAPAS = function (ren, cena, cam) {
    var fila = [];
    return {
      guarda: function (nivel) { cena.traverse(function (o) { var n = o.material && nivel(o); if (n) fila.push({ o: o, m: o.layers.mask, n: n }); }); fila.forEach(function (k) { k.o.layers.mask = 0; }); },
      solta: function () {
        var L = [], M = new Map(); fila.forEach(function (k) { var c = Array.isArray(k.o.material) ? k.o.material[0] : k.o.material, g = M.get(c); if (!g) { M.set(c, g = { n: k.n, l: [] }); L.push(g); } g.n = Math.min(g.n, k.n); g.l.push(k); }); L.sort(function (a, b) { return a.n - b.n; }); fila = [];
        // o que está escondido e não é do cenário de fora só volta para a lista: é preparado quando for usado
        var aVista = function (o) { for (; o; o = o.parent) if (!o.visible) return false; return true; };
        var volta = function (g) { g.l.forEach(function (k) { k.o.layers.mask |= k.m; }); };
        var pausa = function () { return new Promise(function (ok) { var r = 0, f = function () { if (!r) { r = 1; ok(); } }; requestAnimationFrame(function () { requestAnimationFrame(f); }); setTimeout(f, 300); }).then(function () { return window.PLACA(ren, 1500); }); };
        return L.reduce(function (p, g) { return p.then(function () {
          var l = g.l.map(function (k) { return k.o; }), n = ren.info.programs.length; if (g.n > 2 && !l.some(aVista)) return volta(g);
          return window.COMPILA(ren, cena, cam, l).then(function () { volta(g); if (ren.info.programs.length > n) return pausa(); });
        }).catch(function (e) { console.warn('etapa', e); volta(g); }); }, Promise.resolve());
      }
    };
  };
})();
