/* Jogo: 22 jogadores, árbitro e bola. Tudo é função do tempo, então dá para pular direto para o gol. */
window.CriarJogo = function (T, g, GE, celular) {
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
  // ---- elenco: cada jogador é um modelo com ossos (gente.js), com duas resoluções
  var L = function (o) { return new T.MeshLambertMaterial(o || {}); }, CL = window.ARENA_CLIMA, gr = new T.Group(); gr.visible = false; g.add(gr); var sol = new T.DirectionalLight(0xffffff, .75); sol.position.set(-30, 60, 25); g.add(sol); g.add(new T.HemisphereLight(0xdcecff, 0x3c6a44, .75));
  var N = 23, pele = ['#e0aa80', '#8a5636', '#b97c53', '#5d3a25', '#e8b792', '#a86c45', '#6f452c'], cab = ['#17100d', '#0e0b0a', '#2b1b12', '#4a2e1a', '#8a5a2c', '#c49a5c'], hc = ['curto', 'raspado', 'topete', 'crespo', 'risca', 'curto', 'crespo', 'topete', 'raspado', 'risca', 'curto'], pes = ['#f2f4f6', '#15181e', '#ff6a1f', '#d8ff3a', '#2fb4ff'], time = [], gs = {};
  var sombraM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, stencilWrite: true, stencilRef: 2, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp, uniforms: CL.uni({ ossos: { value: null } }), vertexShader: 'uniform vec3 solD;uniform float dia;' + GE.osso + 'varying float a;void main(){vec3 p=(osso()*vec4(position/8192.,1.)).xyz;vec3 d=mix(normalize(vec3(-.42,.86,.30)),solD,dia);float h=max(0.,p.y);p.xz-=d.xz*(h/d.y);p.y=.030;a=mix(.34*(1.-.35*smoothstep(0.,1.8,h)),.46,dia);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.01,.05,.03,a);}' });
  for (var i = 0; i < N; i++) (function (i) {
    var casa = i < 11, n = i % 11, gk = i === 0 || i === 11, ju = i === 22, ca = hc[(i * 4 + (casa ? 0 : 3)) % 11], r = { s: 'h', alto: 7, pele: pele[(i * 5 + 2) % 7], cabelo: cab[(i * 5) % 6], sapato: pes[(i * 3) % 5], sola: i * 3 % 5 ? '#f3f3f0' : '#1b1e26', iris: i % 4 === 2 ? '#4e6b46' : '#3b2212', barba: i % 3 === 1 ? .8 : .25, num: ju ? -1 : n, esc: ju ? undefined : casa ? 0 : 1 };
    if (/^#(5d|6f|8a)/.test(r.pele) || ca === 'crespo') r.cabelo = cab[i % 2];
    Object.assign(r, ju ? { padrao: 4, c1: '#e9d23a', c2: '#14181f', calca: '#12161d', meia: '#12161d', meia2: '#e9d23a', num: -1 } : gk ? casa ? { padrao: 4, c1: '#1f8a4c', c2: '#0d3f24', calca: '#1f8a4c', meia: '#1f8a4c', meia2: '#f4f7fa' } : { padrao: 4, c1: '#e07a1c', c2: '#1b1e26', calca: '#e07a1c', meia: '#e07a1c', meia2: '#1b1e26' } : casa ? { padrao: 1, calca: '#0b0f15', meia: '#f4f7fa', meia2: '#1184d6' } : { padrao: 2, c1: '#b81d10', c2: '#f4f4f4', c3: '#0c0c0e', gola: 1, calca: '#f1f2f4', meia: '#b81d10', meia2: '#0c0c0e' });
    var p = ['cabeca', 'olho', 'sobr', 'bracos', 'camisa', 'pernas', 'calcao', 'meias', 'pes', ca]; if (i % 5 === 2) p.push('barba'); var k = p.join(); gs[k] = gs[k] || [0, 1].map(function (l) { return GE.geometria(GE.montar('h', p, l)); });
    var M = GE.ossos(), me = new T.Mesh(gs[k][1], GE.material(Object.assign(r, { ossos: M }))), so = new T.Mesh(gs[k][1], sombraM); so.onBeforeRender = function () { sombraM.uniforms.ossos.value = M; sombraM.uniformsNeedUpdate = true; }; so.renderOrder = -5; [me, so].forEach(function (o) { o.frustumCulled = false; gr.add(o); });
    time.push({ m: me, s: so, M: M, g: gs[k], e: .97 + (i * 7 % 10) * .008, v: 0, rumo: undefined });
  })(i);
  var mancha = document.createElement('canvas'); mancha.width = mancha.height = 64; (function () { var x = mancha.getContext('2d'), q = x.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(2,16,8,.75)'); q.addColorStop(1, 'rgba(2,16,8,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); })();
  var sombra = new T.InstancedMesh(new T.PlaneGeometry(1.15, 1.15).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(mancha), transparent: true, depthWrite: false }), N + 1); sombra.frustumCulled = false; sombra.renderOrder = -6; gr.add(sombra);
  // bola: gomos por projeção de um icosaedro
  var bl = new T.Mesh(new T.SphereGeometry(.125, 28, 20), new T.ShaderMaterial({ uniforms: CL.uni({}), vertexShader: 'varying vec3 o,n;void main(){o=normalize(position);n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float dia;varying vec3 o,n;void main(){float a=0.,b=0.,p=1.618034;vec3 q=abs(normalize(o));vec3 v=normalize(vec3(0.,1.,p));float d[3];d[0]=dot(q,v.xyz);d[1]=dot(q,v.yzx);d[2]=dot(q,v.zxy);a=max(d[0],max(d[1],d[2]));b=d[0]+d[1]+d[2]-a-min(d[0],min(d[1],d[2]));float w=fwidth(a);float pt=smoothstep(.925-w,.925+w,a);float co=(1.-smoothstep(.004,.012,a-b))*(1.-pt);vec3 c=mix(vec3(.95),vec3(.06,.08,.12),pt);c=mix(c,vec3(.55),co*.8);float l=.46+.42*max(0.,dot(n,normalize(vec3(-.4,.85,.3))))+.16*n.y;gl_FragColor=vec4(c*l*mix(1.05,1.15,dia),1.);}' })); gr.add(bl);
  var M0 = new T.Matrix4(), M1 = new T.Matrix4(), M2 = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), um = V(1, 1, 1), p0 = V(0, 0, 0), p1 = V(0, 0, 0), bb = V(0, 0, 0);
  function mt(o, x, y, z, rx, ry, rz) { Q.setFromEuler(E.set(rx || 0, ry || 0, rz || 0, 'YXZ')); return o.compose(p1.set(x, y, z), Q, um); }
  var mis = function (a, b, k) { return a + (b - a) * k; }, A = { raiz: M0, quad: [0, 0, 0], tro: [0, 0, 0], cab: [0, 0, 0], coxa: [[0, 0], [0, 0]], jo: [0, 0], pe: [0, 0], bra: [[0, 0, 0], [0, 0, 0]], cot: [0, 0], mao: [0, 0] };
  function desenha(t, cam) {
    t = ((t % DUR) + DUR) % DUR; bola(t, bb); bl.position.copy(bb); bl.rotation.set(bb.z * 5, 0, -bb.x * 5);
    for (var i = 0; i < N; i++) {
      var J_ = time[i]; lugar(i, t, p0); var x = p0.x, z = p0.z; lugar(i, Math.max(0, t - .12), p0); var vx = (x - p0.x) / .12, vz = (z - p0.z) / .12, v = t < .13 ? 0 : Math.min(8, Math.hypot(vx, vz)), an = Math.atan2(bb.x - x, bb.z - z);
      var a = v > 1.1 ? Math.atan2(vx, vz) : an, cor = sv((v - .4) / 4.6), and = sv((v - .15) / .9), fest = i < 11 && i ? sv((t - GOL - .3) / .8) : 0, kick = 0, rz = 0, sobe = 0;
      // a fase acompanha a distância percorrida, para o pé não patinar
      var f = t * (3.6 + v * 1.12) + i * 1.7, y = 0, par = 1 - and; if (J_.rumo === undefined) J_.rumo = a; var da = Math.atan2(Math.sin(a - J_.rumo), Math.cos(a - J_.rumo)); J_.rumo += da * .22; a = J_.rumo;
      if (i < 11) ev.forEach(function (e) { if (e.p === i) kick = Math.max(kick, 1 - Math.abs(t - e.t1) / .24); }); kick = sv(kick);
      if (fest) sobe = Math.abs(Math.sin(t * 6 + i)) * .28 * fest * sv((t - GOL - 2.8) / 1);
      var gol1 = i === 11 ? sv((t - chute.t1) / .55) : 0, esp = i === 0 || i === 11 ? par * (1 - gol1) : 0, resp = Math.sin(t * 1.8 + i);
      if (gol1) { a = J_.rumo = -Math.PI / 2; rz = 1.42 * gol1; sobe = Math.sin(Math.min(1, gol1) * Math.PI) * .55 - .62 * gol1 * (t > GOL + .25 ? 1 : .4) + .25 * gol1; }
      for (var l = 0; l < 2; l++) {
        var fp = f + (l ? Math.PI : 0), s = Math.sin(fp), c = Math.cos(fp), at = Math.max(0, c), k = l ? kick : 0;      // s>0: perna atrás
        A.coxa[l][0] = mis(-.04 - esp * .35, mis(.05, -.28, cor) + s * mis(.34, .78, cor), and) * (1 - k) - k * 1.0; A.coxa[l][1] = .07 + esp * .20 + par * .03; A.jo[l] = mis(.07 + esp * .62, mis(.22, .42, cor) + mis(.35, 1.15, cor) * Math.max(0, Math.sin(fp + 1.15 - Math.PI * .02)) * (s > -.2 ? 1 : .55), and) * (1 - k) + k * .15; A.pe[l] = mis(-.03 - esp * .27, .10 * cor + .38 * Math.max(0, s) * and, and) * (1 - k) + k * .5;
        var so = -s, fe = fest, bx = mis(-.06 + .03 * resp, so * mis(.30, .85, cor) - .08, and), ab = mis(.10, .20, cor) + esp * .42, co = mis(-.22, mis(-.40, -1.45, cor), and) - esp * .55;
        if (k === 0 && kick) { bx = mis(bx, -.5, kick); ab = mis(ab, .8, kick); } bx = mis(bx, -2.72 + .14 * Math.sin(t * 7 + i + l), fe); ab = mis(ab, .42, fe); co = mis(co, -.30, fe); if (gol1) { bx = mis(bx, -2.9, gol1); ab = mis(ab, .18, gol1); co = mis(co, -.1, gol1); }
        A.bra[l][0] = bx; A.bra[l][1] = ab; A.bra[l][2] = (1 - fe) * (.18 + .25 * cor + esp * .3); A.cot[l] = co;
      }
      var tw = Math.sin(f); A.quad[0] = esp * .18; A.quad[1] = -tw * .10 * and; A.quad[2] = Math.cos(f) * .035 * and; A.tro[0] = mis(.02 + .012 * resp, mis(.05, .20, cor), and) + esp * .22 - kick * .16 - fest * .12; A.tro[1] = tw * mis(.10, .26, cor) * and + kick * .35; A.tro[2] = -Math.cos(f) * .03 * and;
      var ol = Math.atan2(Math.sin(an - a), Math.cos(an - a)); J_.ol = mis(J_.ol === undefined ? ol : J_.ol, lim(ol, -1.0, 1.0), .12); A.cab[0] = -A.tro[0] * .8 - A.quad[0] - fest * .12 + (Math.hypot(bb.x - x, bb.z - z) < 3 ? .28 : .03); A.cab[1] = J_.ol * (1 - fest * .6) - A.tro[1]; A.cab[2] = 0;
      // o pé mais baixo toca o chão
      var pb = 9; for (l = 0; l < 2; l++) { var q0 = A.coxa[l][0] + A.quad[0], q1 = q0 + A.jo[l], q2 = q1 + A.pe[l]; pb = Math.min(pb, .90 - .405 * Math.cos(q0) - .41 * Math.cos(q1) - .085 * Math.cos(q2) - Math.max(0, Math.sin(q2)) * .16 + Math.min(0, Math.sin(q2)) * .06); } y = -pb + Math.abs(Math.cos(f)) * .055 * cor * and;
      if (gol1) y *= 1 - gol1; mt(M0, x, y + sobe + .02, z, 0, a, 0); if (rz) { mt(M1, 0, .35, 0, 0, 0, rz); M0.multiply(M1); mt(M1, 0, -.35, 0); M0.multiply(M1); } M0.multiply(M1.makeScale(J_.e, J_.e, J_.e)); GE.pose(J_.M, 'h', A); J_.m.material.uniforms.boca.value = fest > .4 || (cor > .7 && i % 2) ? 1 : 0;
      if (cam) { var d = Math.hypot(cam.position.x - x, cam.position.y - 7 - 1, cam.position.z - z) * cam.fov / 46, fino = d < (celular ? 11 : 24), ge = J_.g[fino ? 0 : 1]; if (J_.m.geometry !== ge) J_.m.geometry = ge; J_.s.visible = d < 90; }
      sombra.setMatrixAt(i, mt(M2, x, .026, z));
    }
    sombra.setMatrixAt(N, M2.makeScale(.34, 1, .34).setPosition(bb.x, .027, bb.z)); sombra.instanceMatrix.needsUpdate = true;
  }
  return { grupo: gr, desenha: desenha, GOL: GOL, DUR: DUR, bola: function (t) { return bola(((t % DUR) + DUR) % DUR, bb); } };
};
