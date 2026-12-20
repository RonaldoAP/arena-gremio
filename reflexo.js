/* Reflexo do piso da esplanada, só no computador: a fachada, a torcida, as bandeiras e as luzes são desenhadas espelhadas numa imagem menor e somadas ao piso.
   Fica mais forte à noite e de raspão, como concreto liso. Desliga sozinho com os outros efeitos (modo leve) e não existe no celular. */
window.CriarReflexo = function (T, AR, ren, cena, celular) {
  'use strict';
  if (celular) return { quadro: function () {} };
  var rt = new T.WebGLRenderTarget(4, 4), U = { rfx: { value: rt.texture }, tela: { value: new T.Vector2(1, 1) }, liga: { value: 0 } }, cr = new T.PerspectiveCamera(), E = new T.Matrix4(), tam = new T.Vector2(); cr.matrixAutoUpdate = false; cr.layers.set(1);
  (AR.partes.esplanada || []).forEach(function (o) { var m = o.material, antes = m.onBeforeCompile, chave = m.customProgramCacheKey; m.onBeforeCompile = function (s, r) { antes.call(m, s, r); Object.assign(s.uniforms, U);
    s.fragmentShader = 'uniform sampler2D rfx;uniform vec2 tela;uniform float liga;\n' + s.fragmentShader.replace(/}\s*$/, 'if(liga>0.){vec3 vv=normalize(olho-vec3(0.,7.,0.)-vLp);float ru=dn(vLp.xz*.55)*.6+dn(vLp.xz*2.7)*.4,mo=smoothstep(.30,.72,ru);float fz=.035+.75*pow(1.-clamp(vv.y,0.,1.),3.5);vec2 uu=gl_FragCoord.xy/tela,ds=(vec2(dn(vLp.xz*5.),dn(vLp.xz*5.+9.))-.5)*mix(.012,.004,mo);vec3 rr=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*2.4,d=sqrt((float(i)+.5)/8.)*mix(.016,.005,mo);rr+=texture2D(rfx,uu+ds+vec2(cos(a)*.5,sin(a)*1.7)*d).rgb;}rr/=8.;gl_FragColor.rgb+=rr*fz*mix(.55,1.15,mo)*liga;}}'); }; m.customProgramCacheKey = function () { return chave.call(m) + '-rfx'; }; m.needsUpdate = true; });
  var marcado = 0; function marca(l) { l.forEach(function (o) { if (o) o.traverse(function (c) { if (c.isMesh || c.isPoints || c.isLineSegments) c.layers.enable(1); }); }); }
  return { quadro: function (cam, on, leve, objetos) {
    U.liga.value = on && !leve ? 1 - .72 * window.ARENA_CLIMA.U.dia.value : 0; if (!U.liga.value) return; if (marcado-- <= 0) { marcado = 40; marca(objetos); }
    ren.getDrawingBufferSize(tam); U.tela.value.copy(tam); var W = tam.x >> 1, H = tam.y >> 1; if (rt.width !== W || rt.height !== H) rt.setSize(W, H); cam.updateMatrixWorld(); E.set(1, 0, 0, 0, 0, -1, 0, 14, 0, 0, 1, 0, 0, 0, 0, 1); cr.matrix.multiplyMatrices(E, cam.matrixWorld); cr.matrixWorldNeedsUpdate = true; cr.projectionMatrix.copy(cam.projectionMatrix); cr.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    var a = ren.getRenderTarget(), f = cena.background; cena.background = null; ren.setRenderTarget(rt); ren.clear(); ren.render(cena, cr); ren.setRenderTarget(a); cena.background = f;
  } };
};
