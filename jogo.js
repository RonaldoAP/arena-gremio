/* Jogo: 22 jogadores, árbitro e bola. As posições são função do tempo, então dá para pular direto para o gol; os movimentos são capturas reais (movimento.js). */
window.CriarJogo = function (T, g, GE, celular) {
  'use strict';
  var DUR = 52, GOL = 38.2, V = function (x, y, z) { return new T.Vector3(x, y, z); }, lim = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, sv = function (v) { v = lim(v, 0, 1); return v * v * (3 - 2 * v); };
  // jogadas: passes = [jogador, x, z, altura do passe que chega, tempo com a bola, 1 = cabeceio]; alvo = [x, y, z] do fim do chute
  var JOGADAS = [
    { n: 'Tabela pela esquerda', tipo: 'gol', dur: 52, gol: 38.2, alvo: [52.6, 1.9, 2.75], J: [[0, -47, 1, 0, 1.2], [3, -34, -13, .2, .8], [2, -33, 12, .3, .9], [5, -18, 3, .1, .8], [6, -8, -15, .2, .8], [1, -14, -27, .2, .9], [8, 8, -22, 3.5, 1.2], [5, -2, -4, .3, .7], [7, 10, 13, .6, .9], [4, 16, 28, .4, 1.0], [10, 33, 27, .5, 1.5], [7, 24, 12, .2, .6], [8, 30, -10, .6, .7], [9, 41.6, -2.6, .15, .55]] },
    { n: 'Cruzamento e cabeceio', tipo: 'gol', dur: 33, alvo: [52.6, 1.05, -2.7], J: [[2, -22, 14, 0, 1.0], [5, -10, 2, .2, .7], [6, 2, -14, .3, .8], [8, 16, -27, 2.6, 1.0], [1, 30, -30, .4, .9], [8, 44.5, -25, .3, .8], [9, 46.4, -.6, 5.2, .04, 1]] },
    { n: 'Bomba de fora da área', tipo: 'gol', dur: 31, alvo: [52.6, 2.16, -3.15], J: [[3, -26, -10, 0, .9], [6, -12, -18, .2, .8], [8, 6, -20, .5, .9], [7, 18, 4, .4, .8], [10, 30, 20, .5, 1.0], [5, 24.5, 3.5, .2, .9]] },
    { n: 'Defesa do goleiro', tipo: 'defesa', dur: 29, alvo: [51.15, 1.5, 2.75], J: [[2, -20, 11, 0, .9], [7, -2, 9, .3, .8], [4, 14, 27, .6, .9], [10, 30, 24, .5, 1.1], [7, 30, 7, .2, .6], [9, 37.5, -3.5, .2, .6]] },
    { n: 'Na trave', tipo: 'trave', dur: 29, alvo: [52.42, 1.35, 3.62], J: [[6, -16, -12, 0, .9], [8, 2, -19, .4, .9], [5, 10, -3, .2, .7], [8, 27, -17, .7, .9], [10, 39, 6.5, .9, .7]] }
  ].map(function (d) {
    var ev = [], t = d.gol ? .8 : 1.6; d.J.forEach(function (j, i) { if (i) t += Math.hypot(j[1] - d.J[i - 1][1], j[2] - d.J[i - 1][2]) / (j[3] > 2 ? 19 : 17) + .12; ev.push({ t0: t, t1: t + j[4], p: j[0], x: j[1], z: j[2], h: j[3], cab: j[5] }); t += j[4]; });
    var c = ev[ev.length - 1]; if (d.gol) { var k = (d.gol - .62) / c.t1; ev.forEach(function (e) { e.t0 *= k; e.t1 *= k; }); } else d.gol = c.t1 + Math.hypot(d.alvo[0] - c.x, d.alvo[2] - c.z) / (c.cab ? 17 : 30); d.ev = ev; d.chute = c; return d;
  });
  var ENTRADA = { n: 'Entrada em campo', tipo: 'entrada', dur: 36, gol: 1e9, ev: [], chute: { t1: 1e9, x: 0, z: 0, p: -1 } }, cur, ev, chute, aX, aY, aZ;
  function jogada(i) { cur = i < 0 ? ENTRADA : JOGADAS[i]; ev = cur.ev; chute = cur.chute; GOL = cur.gol; DUR = cur.dur; if (cur.alvo) { aX = cur.alvo[0]; aY = cur.alvo[1]; aZ = cur.alvo[2]; } TB = null; if (typeof time !== 'undefined' && time) time.forEach(function (j) { j.rumo = j.ol = j.ult = undefined; }); }
  var time = null, suor = 0, MV = GE.MV, P = MV.P, AR_LUZ = (GE.U && GE.U.luz) || { value: 1 }; jogada(0);
  function bola(t, o) {
    if (cur === ENTRADA) return o.set(0, .12, 0);
    if (t >= chute.t1) {
      var q = (t - chute.t1) / (GOL - chute.t1), y0 = chute.cab ? 1.98 : .15, sg = Math.sign(aZ); if (q < 1) return o.set(chute.x + .5 + (aX - chute.x - .5) * q, y0 + (aY - y0) * Math.sin(q * 1.9) / Math.sin(1.9) + (chute.cab ? .25 * Math.sin(q * 3.14) : 0), chute.z + (aZ - chute.z) * q); var d = t - GOL, e;
      if (cur.tipo === 'defesa') { e = 1 - Math.exp(-d * .9); return o.set(aX + 3.4 * e, Math.max(.12, aY + 2.6 * d - 4.9 * d * d), aZ + sg * 9.5 * e); }
      if (cur.tipo === 'trave') { e = 1 - Math.exp(-d * 1.1); return o.set(aX - 8.5 * e, Math.max(.12 + .5 * Math.abs(Math.sin(d * 4.2)) * Math.exp(-d * 1.4), aY + 1.2 * d - 4.9 * d * d), aZ + sg * 3.2 * e); }
      return o.set(aX + 1.25 * sv(d * 4) - .4 * sv(d - .3), Math.max(.12, aY - 3.2 * d * d), aZ - sg * .5 * sv(d));
    }
    for (var i = 0; i < ev.length; i++) { var e = ev[i]; if (t < e.t0) { if (!i) return o.set(e.x + .5, .12, e.z); var p = ev[i - 1], f = (t - p.t1) / (e.t0 - p.t1); return o.set(p.x + .5 + (e.x - p.x) * f, .12 + 4 * e.h * f * (1 - f) + (e.cab ? 1.86 * f : 0), p.z + (e.z - p.z) * f); } if (t <= e.t1) return o.set(e.x + .5 + .12 * Math.sin(t * 9), e.cab ? 1.98 : .12, e.z); } return o.set(0, .12, 0);
  }
  // entrada: duas filas saem do túnel, do lado oeste, e se alinham de frente para ele
  var CAM = 2.4; function fila(i, t, o) { var k = i === 22 ? -1 : 10 - i % 11, sd = i === 22 ? 0 : i < 11 ? -1 : 1, s = Math.max(0, (t - 1.2 - (i === 22 ? 0 : 1 + i % 11) * .62) * CAM), L1 = 35.5, x1 = sd * (1.6 + k * 1.15), L2 = Math.abs(x1 - sd * .75); if (s < L1) return o.set(sd * .75, 0, -44 + s); return o.set(sd * .75 + (x1 - sd * .75) * Math.min(1, (s - L1) / Math.max(.1, L2)), 0, -44 + L1); }
  var GX = 51.3, F = [[-49, 0], [-22, -25], [-27, 8], [-27, -8], [-22, 25], [-12, 0], [-3, -12], [-3, 12], [14, -22], [18, 0], [14, 22]], b1 = V(0, 0, 0), b2 = V(0, 0, 0);
  // centro do jogo: posição da bola bem suavizada (o bloco do time não acompanha cada passe)
  var TB; function tabela() { TB = []; if (cur === ENTRADA) return; var n = Math.ceil(DUR * 10) + 2, R_ = [], i, j; for (i = 0; i < n; i++) { bola(i / 10, b2); R_.push([lim(b2.x, -50, 50), b2.z]); } for (var k = 0; k < 2; k++) { var O = []; for (i = 0; i < n; i++) { var x = 0, z = 0, w = 0; for (j = -14; j <= 14; j++) { var q = R_[lim(i + j, 0, n - 1)], g_ = Math.exp(-j * j / 60); x += q[0] * g_; z += q[1] * g_; w += g_; } O.push([x / w, z / w]); } R_ = O; } TB = R_; }
  function suave(t) { if (!TB) tabela(); if (!TB.length) return b1.set(0, 0, 0); var f = lim(t * 10, 0, TB.length - 1.001), i = f | 0, k = f - i; return b1.set(TB[i][0] * (1 - k) + TB[i + 1][0] * k, 0, TB[i][1] * (1 - k) + TB[i + 1][1] * k); }
  // média curta no tempo: tira os trancos de mudança de direção
  var b3 = V(0, 0, 0); function lugar(i, t, o) { var x = 0, z = 0; for (var k = -2; k < 3; k++) { var w = [.30, .22, .13][Math.abs(k)]; lugar0(i, Math.max(0, t + k * .11), b3); x += b3.x * w; z += b3.z * w; } return o.set(x, 0, z); }
  function lugar0(i, t, o) {
    if (cur === ENTRADA) return fila(i, t, o); var casa = i < 11, n = casa ? i : i - 11, s = casa ? 1 : -1, b = suave(t), f = F[n], x, z, w = Math.sin(t * .42 + i * 2.1) * 2.4, w2 = Math.cos(t * .37 + i * 1.3) * 2.4;
    if (i === 22) return o.set(lim(b.x * .72 - 5, -44, 40) + w * .5, 0, b.z * .45 + 8 + w2 * .5);
    if (n === 0) { x = s * -(49.5 - 4 * sv((b.x * s + 10) / 60)); z = b.z * .07; } else { x = f[0] * s + b.x * (casa ? .58 : .56) + (casa ? 4 : 5); z = f[1] * s * .92 + b.z * .28; x += w; z += w2; if (!casa) x = Math.min(x, 49); x = lim(x, -50, 50.5); z = lim(z, -33, 33); }
    if (casa) ev.forEach(function (e) { if (e.p === n) { var d = Math.hypot(e.x - x, e.z - z), q = sv(1 - Math.max(0, e.t0 - t) / Math.max(1.6, d * .25)) * sv(1 - Math.max(0, t - e.t1) / Math.max(1.8, d * .30)); x += (e.x - x) * q; z += (e.z - z) * q; } });
    if (n === 0 && !casa) x += (GX - x) * sv((t - chute.t1 + 3) / 2.3);
    if (cur.tipo === 'gol' && casa && n && t > GOL + .35) { var a = n * .63, dx = 43 + Math.cos(a) * 1.7 - x, dz = 27 + Math.sin(a) * 1.7 - z, l = Math.hypot(dx, dz), u = t - GOL - .35 - (n % 3) * .12, an = u < 0 ? 0 : 6.4 * (u - 1.1 * (1 - Math.exp(-u / 1.1))), m_ = an / l, c = m_ < .8 ? m_ : .8 + .2 * (1 - Math.exp(-(an / l - .8) / .2)); x += dx * c; z += dz * c; }      // corrida até o canto, sem passar de 6,4 m/s
    return o.set(x, 0, z);
  }
  // ---- elenco: cada jogador é um modelo com ossos (gente.js), com duas resoluções
  var L = function (o) { return new T.MeshLambertMaterial(o || {}); }, CL = window.ARENA_CLIMA, gr = new T.Group(); gr.visible = false; g.add(gr); var sol = new T.DirectionalLight(0xffffff, .75); sol.position.set(-30, 60, 25); g.add(sol); g.add(new T.HemisphereLight(0xdcecff, 0x3c6a44, .75));
  var N = 23, pele = ['#e0aa80', '#8a5636', '#b97c53', '#5d3a25', '#e8b792', '#a86c45', '#6f452c'], cab = ['#17100d', '#0e0b0a', '#2b1b12', '#4a2e1a', '#8a5a2c', '#c49a5c'], hc = ['curto', 'raspado', 'topete', 'crespo', 'risca', 'curto', 'crespo', 'topete', 'raspado', 'risca', 'curto'], pes = ['#f2f4f6', '#15181e', '#ff6a1f', '#d8ff3a', '#2fb4ff'], gs = {}; time = [];
  var sombraM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, stencilWrite: true, stencilRef: 2, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp, uniforms: CL.uni({ ossos: { value: null } }), vertexShader: 'uniform vec3 solD;uniform float dia;' + GE.osso + 'varying float a;void main(){vec3 p=(osso()*vec4(position/8192.,1.)).xyz;vec3 d=mix(normalize(vec3(-.42,.86,.30)),solD,dia);float h=max(0.,p.y);p.xz-=d.xz*(h/d.y);p.y=.030;a=mix(.34*(1.-.35*smoothstep(0.,1.8,h)),.46,dia);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.01,.05,.03,a);}' });
  for (var i = 0; i < N; i++) (function (i) {
    var casa = i < 11, n = i % 11, gk = i === 0 || i === 11, ju = i === 22, ca = hc[(i * 4 + (casa ? 0 : 3)) % 11], r = { s: 'h', alto: 7, luz: AR_LUZ, nome: ju ? -1 : i, pele: pele[(i * 5 + 2) % 7], cabelo: cab[(i * 5) % 6], sapato: pes[(i * 3) % 5], sola: i * 3 % 5 ? '#f3f3f0' : '#1b1e26', iris: i % 4 === 2 ? '#4e6b46' : '#3b2212', barba: i % 3 === 1 ? .8 : .25, num: ju ? -1 : n, esc: ju ? undefined : casa ? 0 : 1 };
    if (/^#(5d|6f|8a)/.test(r.pele) || ca === 'crespo') r.cabelo = cab[i % 2];
    Object.assign(r, ju ? { padrao: 4, c1: '#e9d23a', c2: '#14181f', calca: '#12161d', meia: '#12161d', meia2: '#e9d23a', num: -1 } : gk ? casa ? { padrao: 4, c1: '#1f8a4c', c2: '#0d3f24', calca: '#1f8a4c', meia: '#1f8a4c', meia2: '#f4f7fa' } : { padrao: 4, c1: '#e07a1c', c2: '#1b1e26', calca: '#e07a1c', meia: '#e07a1c', meia2: '#1b1e26' } : casa ? { padrao: 1, calca: '#0b0f15', meia: '#f4f7fa', meia2: '#1184d6' } : { padrao: 2, c1: '#b81d10', c2: '#f4f4f4', c3: '#0c0c0e', gola: 1, calca: '#f1f2f4', meia: '#b81d10', meia2: '#0c0c0e' });
    var p = ['cabeca', 'olho', 'sobr', 'bracos', 'camisa', 'pernas', 'calcao', 'meias', 'pes', ca]; if (i % 5 === 2) p.push('barba'); var k = p.join(); gs[k] = gs[k] || [0, 1].map(function (l) { return GE.geometria(GE.montar('h', p, l)); });
    var M = GE.ossos(), me = new T.Mesh(gs[k][1], GE.material(Object.assign(r, { ossos: M }))), so = new T.Mesh(gs[k][1], sombraM); so.onBeforeRender = function () { sombraM.uniforms.ossos.value = M; sombraM.uniformsNeedUpdate = true; }; so.renderOrder = -5; [me, so].forEach(function (o) { o.frustumCulled = false; gr.add(o); });
    time.push({ m: me, s: so, M: M, g: gs[k], e: .97 + (i * 7 % 10) * .008, v: 0, rumo: undefined, r: r, sx: 'h' });
  })(i);
  // jogadores realistas (modelos/povo.js): 6 corpos de linha e 2 goleiros, trocados quando o arquivo chega
  function adota() {
    if (!GE.PV || !GE.povo('j0')) return Promise.resolve(false);
    return GE.texPovo('j').then(function (tx) { if (!tx) return false;
      time.forEach(function (J_, i) { var gk = i === 0 || i === 11, b = gk ? (i ? 'j7' : 'j6') : i === 22 ? 'j1' : 'j' + (i < 11 ? (i - 1) % 6 : (i + 2) % 6), c = GE.povo(b), ge = GE.geometria(c.at), m0 = J_.m.material;
        J_.m.material = GE.material(Object.assign({}, J_.r, { s: b, pel: tx, escala: c.esc, luva: gk ? c.pulso - .02 : 0, manga: gk ? c.pulso - .05 : J_.r.manga, ossos: J_.M })); m0.dispose();
        J_.g = [ge, ge]; J_.m.geometry = ge; J_.s.geometry = ge; J_.e = 1; J_.sx = b; });
      return true; }); }
  var mancha = document.createElement('canvas'); mancha.width = mancha.height = 64; (function () { var x = mancha.getContext('2d'), q = x.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(2,16,8,.75)'); q.addColorStop(1, 'rgba(2,16,8,0)'); x.fillStyle = q; x.fillRect(0, 0, 64, 64); })();
  var sombra = new T.InstancedMesh(new T.PlaneGeometry(1.15, 1.15).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(mancha), transparent: true, depthWrite: false }), N + 1); sombra.frustumCulled = false; sombra.renderOrder = -6; gr.add(sombra);
  // túnel inflável da entrada
  var tunel = new T.Group(); tunel.visible = false; gr.add(tunel); (function () { var c = document.createElement('canvas'); c.width = 512; c.height = 64; var x = c.getContext('2d'); ['#0d7cc4', '#f2f6fa', '#0b0f15', '#f2f6fa'].forEach(function (k, i) { x.fillStyle = k; x.fillRect(0, [0, 26, 32, 58][i], 512, [26, 6, 26, 6][i]); }); var tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(1, 3);
    var m = new T.Mesh(new T.CylinderGeometry(2.1, 2.1, 6, 36, 12, true, Math.PI / 2, Math.PI), L({ map: tx, side: T.DoubleSide, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .28 })), p = m.geometry.attributes.position; for (var i = 0; i < p.count; i++) { var k = 1 + .045 * Math.abs(Math.sin(p.getY(i) * 3.14)); p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } m.geometry.computeVertexNormals(); m.geometry.rotateX(Math.PI / 2); m.geometry.computeBoundingBox(); var b = m.geometry.boundingBox; if (b.max.y < .5) m.geometry.rotateZ(Math.PI); m.scale.y = 1.35; m.position.set(0, 0, -39.2); tunel.add(m); var f = new T.Mesh(new T.PlaneGeometry(4.4, 2.9), new T.MeshBasicMaterial({ color: 0x04080f })); f.position.set(0, 1.4, -42.1); tunel.add(f); })();
  // bola: gomos por projeção de um icosaedro
  var bl = new T.Mesh(new T.SphereGeometry(.125, 28, 20), new T.ShaderMaterial({ uniforms: CL.uni({}), vertexShader: 'varying vec3 o,n;void main(){o=normalize(position);n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float dia;varying vec3 o,n;void main(){float a=0.,b=0.,p=1.618034;vec3 q=abs(normalize(o));vec3 v=normalize(vec3(0.,1.,p));float d[3];d[0]=dot(q,v.xyz);d[1]=dot(q,v.yzx);d[2]=dot(q,v.zxy);a=max(d[0],max(d[1],d[2]));b=d[0]+d[1]+d[2]-a-min(d[0],min(d[1],d[2]));float w=fwidth(a);float pt=smoothstep(.925-w,.925+w,a);float co=(1.-smoothstep(.004,.012,a-b))*(1.-pt);vec3 c=mix(vec3(.95),vec3(.06,.08,.12),pt);c=mix(c,vec3(.55),co*.8);float l=.46+.42*max(0.,dot(n,normalize(vec3(-.4,.85,.3))))+.16*n.y;gl_FragColor=vec4(c*l*mix(1.05,1.15,dia),1.);}' })); gr.add(bl);
  var M0 = new T.Matrix4(), M1 = new T.Matrix4(), M2 = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), um = V(1, 1, 1), p0 = V(0, 0, 0), p1 = V(0, 0, 0), bb = V(0, 0, 0);
  function mt(o, x, y, z, rx, ry, rz) { Q.setFromEuler(E.set(rx || 0, ry || 0, rz || 0, 'YXZ')); return o.compose(p1.set(x, y, z), Q, um); }
  // ---- movimento: cada jogador soma a distância que andou (passada), mistura parado, andar, trotar e correr e, perto da bola, entra no chute captado
  var p_ = MV.nova(), a1 = MV.nova(), a2 = MV.nova(), CHU = ['chute1', 'chute2', 'chute3'], PAR = ['parado1', 'parado2', 'parado3'], HX = 0, HY = 0;
  var angd = function (a, b) { return Math.atan2(Math.sin(a - b), Math.cos(a - b)); };
  (function () { var m = GE.ossos(), v = V(0, 0, 0); MV.junta(a1, P.voo, P.voo, 0); MV.aplica(m, 'h', a1, null, 1); for (var k = 0; k < 2; k++) { MV.ponto(m, 'h', 13 + k, v); HX += v.x / 2 * 1.04; HY += v.y / 2; } HY -= 1; })();      // alcance das mãos no voo
  // salto do goleiro em função do tempo: carga, impulso, voo com queda livre, chão e volta. +x do boneco = +z do campo
  function salto(p, t, z0) {
    var sg = Math.sign(aZ || 1), T0 = chute.t1 - .04, u = t - T0, em = Math.max(.34, GOL - T0), ca = Math.min(.16, em * .34), e = function (n) { return sg < 0 ? MV.espelha(a2, P[n]) : P[n]; }, def = cur.tipo === 'defesa', zt = def ? aZ : aZ * .80, yt = def ? aY : Math.min(aY, 1.5) * .85;
    if (u <= 0) return false; if (u < ca) { MV.junta(p, p, e('carga'), sv(u / ca)); p.x = .16 * sg * sv(u / ca); p.z = 0; return true; }
    var w = u - ca, tv = em - ca, al = .86, vx = lim((zt - z0 - sg * Math.abs(HX) - .16 * sg) / tv, -5.2, 5.2), va = lim((Math.max(.2, yt - HY) - al) / tv + 4.9 * tv, -2, 3.4); if (vx * sg < .5) vx = .5 * sg; var wl = (va + Math.sqrt(va * va + 19.6 * (al - .235))) / 9.81, mw = Math.min(w, wl), x = .16 * sg + vx * Math.min(mw, tv) + (mw > tv ? sg * .42 * (1 - Math.exp(-Math.abs(vx) * (mw - tv) / .42)) : 0), h;
    if (w < .10) { MV.junta(a1, e('carga'), P.base, 0); MV.junta(p, a1, e('impulso'), sv(w / .10)); } else { MV.junta(a1, e('impulso'), P.base, 0); MV.junta(p, a1, e('voo'), sv((w - .10) / Math.max(.1, tv - .06))); }
    if (w < wl) h = al + va * w - 4.905 * w * w; else { var q = w - wl; x += sg * .16 * (1 - Math.exp(-5.5 * q)); h = .235 - .05 * sv(q / .2); MV.junta(a1, p, p, 0); MV.junta(p, a1, e('chao'), sv(q / .3)); var lev = sv((q - (def ? .9 : 2.4)) / .9); if (lev > 0) { MV.junta(a1, p, P.joelho, sv(lev / .45)); MV.junta(p, a1, P.alto, sv((lev - .35) / .65)); h = lev > .42 ? undefined : h + (.50 - h) * sv(lev / .42); } }
    p.x = x; p.z = 0; p.h = 0; p.altura = h; return true;
  }
  function desenha(t, cam) {
    t = ((t % DUR) + DUR) % DUR; var ent = cur === ENTRADA, ehGol = cur.tipo === 'gol'; bola(t, bb); bl.position.copy(bb); tunel.visible = ent; bl.rotation.set(bb.z * 5, 0, -bb.x * 5);
    for (var i = 0; i < N; i++) {
      var J_ = time[i], k, e, j; lugar(i, t, p0); var x = p0.x, z = p0.z, x0_ = x, z0_ = z; if (i > 10 && !ent) for (j = 1; j < 11; j++) { e = time[j]; var ex = x - e.x, ez = z - e.z, ed = Math.hypot(ex, ez); if (ed < 1.15) { if (ed < .01) { ex = .7; ez = .7; ed = 1; } ed = (1.15 - ed) / ed * .9; x += ex * ed; z += ez * ed; } } J_.x = x; J_.z = z;      // ninguém atravessa ninguém
      lugar(i, Math.max(0, t - .12), p0); var vx = (x0_ - p0.x) / .12, vz = (z0_ - p0.z) / .12, vr = t < .13 ? 0 : Math.hypot(vx, vz), dt = J_.ult === undefined ? 0 : t - J_.ult; if (dt < 0 || dt > .4) { J_.ult = undefined; dt = 0; }
      if (J_.ult === undefined) { J_.v = vr; J_.fase = i * .37; J_.rumo = J_.ol = undefined; } J_.ult = t; J_.v += (vr - J_.v) * (1 - Math.exp(-dt * 9)); var v = J_.v, aBola = ent && v < .3 ? Math.PI : Math.atan2(bb.x - x, bb.z - z), a = vr > .9 ? Math.atan2(vx, vz) : aBola;
      // chute ou passe: vira para o destino e encaixa o pé na bola
      var kw = 0, kt = 0, alvoA = 0, bx = 0, bz = 0; if (i < 11) for (j = 0; j < ev.length; j++) { e = ev[j]; if (e.p !== i || e.cab) continue; var u = t - e.t1; if (u < -.62 || u > .62) continue; var pr = ev[j + 1], w = u < 0 ? sv((u + .62) / .34) : 1 - sv((u - .22) / .40); if (w > kw) { kw = w; kt = u; bx = e.x + .5; bz = e.z; alvoA = pr ? Math.atan2(pr.x + .5 - bx, pr.z - bz) : Math.atan2(aX - bx, aZ - bz); } }
      var gk = i === 0 || i === 11, noGol = i === 11 && t > chute.t1 - .9 && !ent; if (kw > .05) a = alvoA; else if (gk && !ent) a = vr > 2.2 ? a : i ? -Math.PI / 2 : Math.PI / 2; if (noGol) a = -Math.PI / 2;
      if (J_.rumo === undefined) J_.rumo = a; J_.rumo += angd(a, J_.rumo) * (1 - Math.exp(-dt * (kw ? 14 : 7))); a = J_.rumo;
      J_.fase += v * dt / MV.passada(v); var and = gk && !ent ? sv((v - .9) / 1.2) : sv((v - .12) / .7), cor = sv((v - .6) / 4.4), fest = ehGol && i < 11 && i ? sv((t - GOL - .3) / .8) : 0, fim = t - GOL, h = 0, alt;
      MV.pega(a1, PAR[i % 3], t + i * 1.9, true); MV.junta(a1, a1, P.neutro, .7, MV.APRUMO); a1.x *= .4; a1.z *= .4; if (gk && !ent) { MV.junta(a2, P.base, P.alto, .62 + .38 * Math.sin(t * 5 + i)); MV.junta(a1, a1, a2, noGol ? 1 : .8); } if (and > 0) { MV.locomove(a2, J_.fase, v); MV.junta(p_, a1, a2, and); } else MV.junta(p_, a1, a1, 0);
      var ol = kw > .2 ? 0 : lim(angd(aBola, a), -1.05, 1.05); J_.ol = J_.ol === undefined ? ol : J_.ol + (ol - J_.ol) * (1 - Math.exp(-dt * 6)); MV.olha(p_, J_.ol * (1 - fest * .6));
      if (kw) { MV.pega(a1, CHU[i % 3], 2.4 + kt, false); var s_ = Math.sin(a), c_ = Math.cos(a), dx = bx - x, dz = bz - z; a1.x += dx * c_ - dz * s_; a1.z += dx * s_ + dz * c_; MV.junta(p_, p_, a1, kw); }
      var cab = chute.cab && chute.p === i ? t - chute.t0 : 9; if (Math.abs(cab) < .55) { k = sv((.55 - Math.abs(cab)) / .25); MV.junta(a1, P.arco, P.golpe, sv((cab + .08) / .16)); MV.junta(p_, p_, a1, k); h = .55 * Math.max(0, 1 - Math.pow(cab / .36, 2)); p_.h *= 1 - k; }
      if (fest) { if (v < 1.6) { MV.pega(a1, i % 2 ? 'pula' : 'feliz', t * (i % 2 ? .9 : 1.1) + i * .17, true); MV.junta(p_, p_, a1, sv((1.6 - v) / 1.2)); } MV.junta(p_, p_, i % 3 === 1 && v > 2 ? P.abre : P.viva, .85 * fest, MV.BRACOS); }
      var lam = !ehGol && !ent && i < 11 && i ? sv((fim - .12) / .5) * (i === chute.p ? 1 : .55) * (1 - sv((fim - 4.2) / 1.5)) : 0; if (lam && (i === chute.p || i % 3 === 0)) MV.junta(p_, p_, P.cabeca, lam * .95, MV.TRONCO);
      p_.altura = undefined; var pulou = noGol && salto(p_, t, z); alt = pulou ? p_.altura : undefined; p_.h += h;
      var un = J_.m.material.uniforms; un.mov.value = cor; un.fase.value = J_.fase * 6.2832; un.suor.value = suor; un.boca.value = fest > .4 || (cor > .7 && i % 2) ? 1 : 0; mt(M0, x, .02, z, 0, a, 0); M0.multiply(M1.makeScale(J_.e, J_.e, J_.e)); MV.aplica(J_.M, J_.sx, p_, M0, alt); MV.ponto(J_.M, J_.sx, 0, p0);
      if (cam) { var d = Math.hypot(cam.position.x - x, cam.position.y - 7 - 1, cam.position.z - z) * cam.fov / 46, fino = d < (celular ? 11 : 24), ge = J_.g[fino ? 0 : 1]; if (J_.m.geometry !== ge) J_.m.geometry = ge; J_.s.visible = d < 90; }
      sombra.setMatrixAt(i, mt(M2, p0.x, .026, p0.z));
    }
    sombra.setMatrixAt(N, M2.makeScale(.34, 1, .34).setPosition(bb.x, .027, bb.z)); sombra.instanceMatrix.needsUpdate = true;
  }
  return { adota: adota, grupo: gr, desenha: desenha, lugar: lugar, jogada: jogada, JOGADAS: JOGADAS, suar: function (v) { suor = v; }, get GOL() { return GOL; }, get DUR() { return DUR; }, get tipo() { return cur.tipo; }, get alvo() { return cur.alvo; }, bola: function (t) { return bola(((t % DUR) + DUR) % DUR, bb); } };
};
