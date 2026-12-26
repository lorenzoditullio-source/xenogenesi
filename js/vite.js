// Le barre di vita sopra truppe e ragni feriti: un disegno solo per tutte

const BARRE = 90, barre = (() => {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  for (const [n, k] of [['dove', 4], ['come', 2]]) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(BARRE * k), k).setUsage(T.DynamicDrawUsage)); g.instanceCount = 0;
  /* dove: punto nel mondo e parte di vita rimasta   come: larghezza in metri, 1 se è un ragno */
  const m = new T.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'attribute vec4 dove;attribute vec2 come;varying vec2 q;varying vec3 d;void main(){q=uv;d=vec3(dove.w,come);vec4 p=viewMatrix*vec4(dove.xyz,1.);p.xy+=position.xy*vec2(come.x,.2);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec2 q;varying vec3 d;void main(){vec2 b=vec2(.045/d.y,.2);bool o=q.x<b.x||q.x>1.-b.x||q.y<b.y||q.y>1.-b.y;float k=(q.x-b.x)/(1.-2.*b.x);vec3 c=d.z>.5?vec3(1.,.13,.06):mix(vec3(1.,.36,.05),vec3(.1,.85,.4),smoothstep(.25,.6,d.x));gl_FragColor=vec4(o||k>d.x?vec3(.012,.03,.035):c,o?.75:.9);}',
  }), o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 20; land.add(o); return { g, dove: g.attributes.dove, come: g.attributes.come };
})();
function stepBarre() {
  let n = 0; const { g, dove, come } = barre, segna = (a, y, k, l, r) => { if (n == BARRE) return; dove.setXYZW(n, a.x, (a.y || 0) + y, a.z, Math.max(0, k)); come.setXY(n++, l, r); };
  for (const u of crew) { const k = u.hp / vitaMax(u); if (k < .99) segna(u, u.big ? 4 : 2.5, k, u.big ? 2 : 1.2, 0); }
  for (const c of COVI) if (c.vivo && c.hp < c.vita * .99) segna({ x: c.x, y: 0, z: c.z }, 5.4, c.hp / c.vita, 4.4, 1);
  for (const f of foes) if (f.hp < f.vita * .99 && !coperto(f.x, f.z)) segna(f, f.h * 1.5 + .7, f.hp / f.vita, Math.max(.8, 1.1 * f.S), 1);
  g.instanceCount = n; if (n) dove.needsUpdate = come.needsUpdate = true;
}
