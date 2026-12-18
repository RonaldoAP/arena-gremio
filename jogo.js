/* Jogo: 22 jogadores, árbitro e bola. Tudo é função do tempo, então dá para pular direto para o gol. */
window.CriarJogo = function (T, g) {
  'use strict';
  var DUR = 52, GOL = 38.2, V = function (x, y, z) { return new T.Vector3(x, y, z); }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, sv = function (v) { v = lim(v, 0, 1); return v * v * (3 - 2 * v); };
  // [jogador, x, z, altura do passe que chega, tempo com a bola]
  var J = [[0, -47, 1, 0, 1.2], [3, -34, -13, .2, .8], [2, -33, 12, .3, .9], [5, -18, 3, .1, .8], [6, -8, -15, .2, .8], [1, -14, -27, .2, .9], [8, 8, -22, 3.5, 1.2], [5, -2, -4, .3, .7], [7, 10, 13, .6, .9], [4, 16, 28, .4, 1.0], [10, 33, 27, .5, 1.5], [7, 24, 12, .2, .6], [8, 30, -10, .6, .7], [9, 41.6, -2.6, .15, .55]], ev = [], t = .8;
  J.forEach(function (j, i) { if (i) t += Math.hypot(j[1] - J[i - 1][1], j[2] - J[i - 1][2]) / (j[3] > 2 ? 19 : 17) + .12; ev.push({ t0: t, t1: t + j[4], p: j[0], x: j[1], z: j[2], h: j[3] }); t += j[4]; });
  var k = (GOL - .62) / ev[ev.length - 1].t1; ev.forEach(function (e) { e.t0 *= k; e.t1 *= k; }); var chute = ev[ev.length - 1];
  function bola(t, o) {
    if (t >= chute.t1) { var q = (t - chute.t1) / (GOL - chute.t1); if (q < 1) return o.set(chute.x + .5 + (52.6 - chute.x - .5) * q, .15 + 1.75 * Math.sin(q * 1.9) / Math.sin(1.9), chute.z + (2.75 - chute.z) * q); var d = t - GOL; return o.set(52.6 + 1.25 * sv(d * 4) - .4 * sv(d - .3), Math.max(.12, 1.9 - 3.2 * d * d), 2.75 - .5 * sv(d)); }
    for (var i = 0; i < ev.length; i++) { var e = ev[i]; if (t < e.t0) { if (!i) return o.set(e.x + .5, .12, e.z); var p = ev[i - 1], f = (t - p.t1) / (e.t0 - p.t1); return o.set(p.x + .5 + (e.x - p.x) * f, .12 + 4 * e.h * f * (1 - f), p.z + (e.z - p.z) * f); } if (t <= e.t1) return o.set(e.x + .5 + .12 * Math.sin(t * 9), .12, e.z); } return o.set(0, .12, 0);
  }
  var F = [[-49, 0], [-22, -25], [-27, 8], [-27, -8], [-22, 25], [-12, 0], [-3, -12], [-3, 12], [14, -22], [18, 0], [14, 22]], b1 = V(0, 0, 0), b2 = V(0, 0, 0);
  function suave(t) { var x = 0, z = 0; for (var i = 0; i < 5; i++) { bola(Math.max(0, t - .5 + i * .28), b2); x += b2.x; z += b2.z; } b1.set(x / 5, 0, z / 5); return b1; }
  function lugar(i, t, o) {
    var casa = i < 11, n = casa ? i : i - 11, s = casa ? 1 : -1, b = suave(t), f = F[n], x, z, w = Math.sin(t * .42 + i * 2.1) * 1.8, w2 = Math.cos(t * .37 + i * 1.3) * 1.8;
    if (i === 22) return o.set(lim(b.x - 9, -44, 40) + w * .5, 0, b.z * .5 + 8 + w2 * .5);
    if (n === 0) { x = s * -(49.5 - 4 * sv((b.x * s + 10) / 60)); z = b.z * .07; } else { x = f[0] * s + b.x * (casa ? .62 : .60) + (casa ? 4 : 5); z = f[1] * s * .92 + b.z * .28; x += w; z += w2; if (!casa) x = Math.min(x, 49); x = lim(x, -50, 50.5); z = lim(z, -33, 33); }
    if (casa) ev.forEach(function (e) { if (e.p === n) { var q = sv(1 - Math.max(0, e.t0 - t) / 2.6) * sv(1 - Math.max(0, t - e.t1) / 2.4); x += (e.x - x) * q; z += (e.z - z) * q; } });
    if (n === 0 && !casa && t > chute.t1 - .15) { var d = sv((t - chute.t1 + .05) / .75); z += (2.1 - z) * d; x = 50.6; }
    if (t > GOL + .5) { var c = sv((t - GOL - .5) / 3.2); if (casa && n) { var a = n * .63; x += (43 + Math.cos(a) * 2.1 - x) * c; z += (27 + Math.sin(a) * 2.1 - z) * c; } }
    return o.set(x, 0, z);
  }
  // ---- corpo em peças
  var pele = ['#d9a179', '#8a5636', '#b97c53', '#5d3a25', '#e3b48e'], cab = ['#17100d', '#0e0b0a', '#2b1b12', '#120e0c', '#5b3a1e'], cap = function (r, h) { return new T.CapsuleGeometry(r, h, 3, 8); }, L = function (o) { return new T.MeshLambertMaterial(o || {}); };
  function camisa(tipo) { var c = document.createElement('canvas'); c.width = 256; c.height = 64; var x = c.getContext('2d'); if (tipo) { for (var q = 0; q < 11; q++) { x.fillStyle = q % 2 ? '#0c0c0e' : '#c52613'; x.fillRect(0, q * 64 / 11, 256, 6); } } else { var w = 0; ['#1387dc', '#fff', '#080c12', '#fff'].concat(['#1387dc', '#fff', '#080c12', '#fff'], ['#1387dc', '#fff', '#080c12', '#fff'], ['#1387dc', '#fff', '#080c12', '#fff']).forEach(function (k, i) { var l = i % 2 ? 4 : 28; x.fillStyle = k; x.fillRect(w, 0, l, 64); w += l; }); } var tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; return tx; }
  function im(geo, mat, n) { var m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; gr.add(m); return m; }
  var gr = new T.Group(); gr.visible = false; g.add(gr); var sol = new T.DirectionalLight(0xffffff, .75); sol.position.set(-30, 60, 25); g.add(sol); g.add(new T.HemisphereLight(0xdcecff, 0x3c6a44, .75));
  var tg = cap(.185, .34); tg.scale(1.12, 1, .78); var tgB = tg.clone(), pB = tgB.attributes.position, uB = tgB.attributes.uv; for (var q = 0; q < pB.count; q++) uB.setY(q, pB.getY(q) / .72 + .5);   // listras horizontais com a mesma altura no corpo todo
  var N = 23, PC = { torsoA: im(tg, L({ map: camisa(0) }), 11), torsoB: im(tgB, L({ map: camisa(1) }), 11), torsoC: im(tg, L(), 3), quadril: im(new T.BoxGeometry(.36, .25, .25), L(), N), cabeca: im(new T.SphereGeometry(.125, 14, 10), L(), N), cabelo: im(new T.SphereGeometry(.133, 12, 8, 0, 7, 0, 1.45), L(), N), coxa: im(cap(.078, .30), L(), N * 2), canela: im(cap(.058, .32), L(), N * 2), pe: im(new T.BoxGeometry(.10, .08, .27), L(), N * 2), braco: im(cap(.052, .20), L(), N * 2), ante: im(cap(.042, .22), L(), N * 2) };
  var an = document.createElement('canvas'); an.width = 1408; an.height = 128; (function () { var x = an.getContext('2d'); x.font = '800 118px "Roboto Condensed",Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.strokeStyle = '#0a0f16'; x.lineWidth = 10; for (var i = 0; i < 11; i++) { x.strokeText(i + 1, i * 128 + 64, 68); x.fillText(i + 1, i * 128 + 64, 68); } })();
  var ng = new T.PlaneGeometry(.25, .25); ng.rotateY(Math.PI); var no = new Float32Array(22); for (var k0 = 0; k0 < 22; k0++) no[k0] = k0 % 11; ng.setAttribute('n', new T.InstancedBufferAttribute(no, 1));
  PC.numero = im(ng, new T.ShaderMaterial({ uniforms: { m: { value: new T.CanvasTexture(an) } }, vertexShader: 'attribute float n;varying vec2 u;void main(){u=vec2((uv.x+n)/11.,uv.y);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D m;varying vec2 u;void main(){vec4 c=texture2D(m,u);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb*.95,1.);}' }), 22);
  var sombra = new T.InstancedMesh(new T.CircleGeometry(.48, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x03150a, transparent: true, opacity: .42, depthWrite: false }), N + 1); sombra.frustumCulled = false; gr.add(sombra);
  var C = function (h) { return new T.Color(h).convertSRGBToLinear(); };
  for (var i = 0; i < N; i++) { var gk = i === 0 || i === 11, pk = C(pele[(i * 7) % 5]), sh = C(i === 22 ? '#10151d' : i === 0 ? '#1f8a4c' : i === 11 ? '#e07a1c' : i < 11 ? '#0a0f16' : '#f2f4f6'), me = C(i === 22 ? '#10151d' : i === 0 ? '#1f8a4c' : i === 11 ? '#e07a1c' : i < 11 ? '#f4f7fa' : '#c52613'), mg = C(i === 22 ? '#e9d23a' : i === 0 ? '#1f8a4c' : i === 11 ? '#e07a1c' : i < 11 ? '#1387dc' : '#c52613'); PC.quadril.setColorAt(i, sh); PC.cabeca.setColorAt(i, pk); PC.cabelo.setColorAt(i, C(cab[(i * 3) % 5])); [0, 1].forEach(function (s) { var k = i * 2 + s; PC.coxa.setColorAt(k, gk ? sh : pk); PC.canela.setColorAt(k, me); PC.pe.setColorAt(k, C(i % 3 ? '#14181f' : '#f2f4f6')); PC.braco.setColorAt(k, mg); PC.ante.setColorAt(k, gk ? mg : pk); }); }
  [PC.torsoA, PC.torsoB].forEach(function (m, k) { for (var i = 0; i < 11; i++) m.setColorAt(i, C('#ffffff')); }); ['#1f8a4c', '#e07a1c', '#e9d23a'].forEach(function (c, i) { PC.torsoC.setColorAt(i, C(c)); }); var M00 = new T.Matrix4().makeScale(0, 0, 0); PC.torsoA.setMatrixAt(0, M00); PC.torsoB.setMatrixAt(0, M00);
  var cb = document.createElement('canvas'); cb.width = 128; cb.height = 64; (function () { var x = cb.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#11161d'; for (var i = 0; i < 9; i++) { x.beginPath(); x.arc(8 + i * 16, 14 + i % 3 * 18, 6, 0, 7); x.fill(); } })();
  var bl = new T.Mesh(new T.SphereGeometry(.125, 16, 12), L({ map: new T.CanvasTexture(cb), emissive: 0x333333 })); gr.add(bl);
  var M0 = new T.Matrix4(), M1 = new T.Matrix4(), M2 = new T.Matrix4(), M3 = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), um = V(1, 1, 1), p0 = V(0, 0, 0), p1 = V(0, 0, 0), bb = V(0, 0, 0), bant = V(0, 0, 0), rumo = [];
  function mt(o, x, y, z, rx, ry, rz) { Q.setFromEuler(E.set(rx || 0, ry || 0, rz || 0)); return o.compose(p1.set(x, y, z), Q, um); }
  function desenha(t) {
    t = ((t % DUR) + DUR) % DUR; bola(t, bb); bl.position.copy(bb); bl.rotation.set(bb.z * 4, 0, -bb.x * 4);
    for (var i = 0; i < N; i++) {
      lugar(i, t, p0); var x = p0.x, z = p0.z; lugar(i, Math.max(0, t - .12), p0); var vx = (x - p0.x) / .12, vz = (z - p0.z) / .12, v = t < .13 ? 0 : Math.min(8, Math.hypot(vx, vz)); lugar(i, t, p0);
      var a = v > 1.1 ? Math.atan2(vx, vz) : Math.atan2(bb.x - x, bb.z - z), cor = sv((v - .4) / 4), f = t * (4.5 + v * 1.05) + i * 1.7, s = Math.sin(f), fest = i < 11 && i ? sv((t - GOL - .3) / .8) : 0, y = .02 + Math.abs(Math.cos(f)) * .05 * cor, rx = cor * .16, rz = 0, kick = 0;
      if (rumo[i] === undefined) rumo[i] = a; var da = Math.atan2(Math.sin(a - rumo[i]), Math.cos(a - rumo[i])); rumo[i] += da * .22; a = rumo[i];
      if (i < 11) ev.forEach(function (e) { if (e.p === i) kick = Math.max(kick, 1 - Math.abs(t - e.t1) / .22); });
      if (fest) y += Math.abs(Math.sin(t * 6 + i)) * .28 * fest * sv((t - GOL - 2.8) / 1);
      if (i === 11 && t > chute.t1 + .02) { var d = sv((t - chute.t1) / .55); rz = 0; a = -Math.PI / 2; rumo[i] = a; rz = 1.42 * d; y = Math.sin(Math.min(1, d) * Math.PI) * .55 - .62 * d * (t > GOL + .25 ? 1 : .4) + .25 * d; }
      mt(M0, x, y, z, 0, a, 0); if (rz) { mt(M1, 0, .35, 0, 0, 0, rz); M0.multiply(M1); mt(M1, 0, -.35, 0); M0.multiply(M1); }
      mt(M1, 0, .93, 0, rx, 0, 0); M1.premultiply(M0); PC.quadril.setMatrixAt(i, mt(M2, 0, .02, 0).premultiply(M1)); mt(M2, 0, .38, 0).premultiply(M1); if (i % 11 === 0) PC.torsoC.setMatrixAt(i / 11, M2); else (i < 11 ? PC.torsoA : PC.torsoB).setMatrixAt(i % 11, M2); if (i < 22) PC.numero.setMatrixAt(i, mt(M3, 0, .04, -.158).premultiply(M2)); PC.cabeca.setMatrixAt(i, mt(M2, 0, .79, .02).premultiply(M1)); PC.cabelo.setMatrixAt(i, mt(M2, 0, .80, -.008, -.55).premultiply(M1));
      for (var l = 0; l < 2; l++) {
        var k = i * 2 + l, sn = l ? 1 : -1, q = s * sn, co = -q * .85 * cor - (l ? kick * 1.1 : -kick * .25), jo = .12 + cor * (.5 + .75 * Math.max(0, Math.cos(f) * sn)) * (l && kick ? .2 : 1);
        mt(M2, sn * .105, .90, 0, co).premultiply(M0); PC.coxa.setMatrixAt(k, mt(M3, 0, -.21, 0).premultiply(M2)); mt(M3, 0, -.43, 0, jo).premultiply(M2); PC.canela.setMatrixAt(k, mt(M2, 0, -.20, 0).premultiply(M3)); PC.pe.setMatrixAt(k, mt(M2, 0, -.42, .06).premultiply(M3));
        var br = q * .9 * cor, lad = .16 + fest * 2.35; if (i === 11 && rz) { br = 0; lad = .2 + 2.7 * sv((t - chute.t1) / .4); } mt(M2, sn * .245, .57, 0, br, 0, sn * lad).premultiply(M1); PC.braco.setMatrixAt(k, mt(M3, 0, -.14, 0).premultiply(M2)); mt(M3, 0, -.29, 0, -.35 - cor * 1.0 + fest * .8).premultiply(M2); PC.ante.setMatrixAt(k, mt(M2, 0, -.14, 0).premultiply(M3));
      }
      sombra.setMatrixAt(i, mt(M2, x, .03, z));
    }
    sombra.setMatrixAt(N, M2.makeScale(.3, 1, .3).setPosition(bb.x, .035, bb.z)); sombra.instanceMatrix.needsUpdate = true; for (var n in PC) PC[n].instanceMatrix.needsUpdate = true;
  }
  return { grupo: gr, desenha: desenha, GOL: GOL, DUR: DUR, bola: function (t) { return bola(((t % DUR) + DUR) % DUR, bb); } };
};
