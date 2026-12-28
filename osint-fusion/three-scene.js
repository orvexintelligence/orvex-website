// The planet behind OSINT Fusion. Landmass outlines are hand-drawn here: no third-party map or texture is used.
// Orbits, satellites and drifting points are scenery; only the amber pins carry data, and only from verified records.
import * as THREE from "./vendor/three.module.js";

const LAND = [
  [-168,66,-162,70,-156,71,-141,70,-128,70,-115,68,-95,68,-94,72,-85,70,-82,67,-87,64,-94,61,-94,58,-88,56,-82,55,-80,51,-79,55,-77,57,-78,62,-72,61,-69,59,-65,60,-61,56,-56,53,-58,51,-66,50,-65,48,-61,46,-66,44,-70,43,-70,41.5,-74,40,-76,37,-76,35,-81,31,-80,26,-81,25,-83,29,-85,30,-90,29,-94,29.5,-97,27,-98,22,-96,19,-91,18.5,-90,21,-87,21,-88,16,-83,15,-83,10,-80,9,-78,8,-81,7.5,-85,10,-88,13,-94,16,-100,17,-105,20,-106,23,-109,26,-113,31,-114,31,-110,24,-112,26,-115,30,-117,33,-121,35,-124,40,-124,46,-123,49,-128,51,-131,55,-137,58.5,-146,61,-152,59,-158,56,-163,55,-158,58.5,-162,60,-166,62,-161,64],
  [-80,73,-70,71,-62,66,-65,62.5,-73,65,-73,68,-85,70,-89,73],[-117,73,-105,73,-102,69,-115,69],[-90,76,-78,76,-62,82,-75,83,-92,81],
  [-73,78,-60,82,-32,83.5,-18,80,-20,74,-25,70,-38,66,-43,60,-49,61,-53,66,-55,70,-60,76],
  [-77,8,-72,12,-62,10.5,-52,5,-50,0,-44,-2.5,-37,-5,-35,-8,-39,-13,-39,-18,-42,-23,-48,-26,-49,-29,-53,-33,-57,-35,-57,-38,-62,-39,-65,-42,-66,-46,-69,-50,-68,-53,-72,-54,-75,-50,-74,-44,-73,-38,-71,-30,-70,-19,-76,-14,-81,-6,-80,-2,-78,2],
  [-6,35.5,10,37,11,34,20,31,25,32,32,31,35,28,37,22,39,16,43,12,51,12,49,8,44,2,40,-3,39,-8,41,-14,35,-20,35,-24,32,-28,28,-33,20,-35,18,-32,15,-27,12,-18,14,-11,12,-5,9,-1,9,4,4,6.3,-4,5,-8,4.5,-13,9,-17,14,-16,20,-13,27,-9,32],
  [49,-12,50,-16,47,-25,44,-24,44,-17],
  [-9,43,-9,37,-5,36,0,39,3,42,7,43.5,9,44,12,42,16,38,18,40,13,44,13,45.5,16,43,19,41,21,37,23,38,24,40,27,41,27,37,31,36.5,36,36.5,35,33,34,31,35,28,39,21,43,13,52,16.5,60,22.5,56,24.5,51,25,48,30,51,28,57,27,62,25,67,24.5,70,21,73,18,75,12,77,8,80,13,81,16,87,21,91,22.5,94,17,97,16,99,9,103,1.5,104,2,101,12.5,105,9,109,12,106,19,110,21,117,23.5,122,30,119,35,122,37,118,39,122,40.5,125,39,126,35,129,35.5,128,39,132,43,140,49,141,53,136,55,143,59,155,59,156,51.5,162,56,163,60,171,60,180,64.5,180,69,160,70,140,73,128,72,113,74,104,78,87,75,80,73,72,72,68,68.5,60,69,54,68.5,44,68,44,66,40,64.5,33,67,41,67,31,70.5,25,71,18,69.5,13,65.5,5,62,5,59,8,58,11,59.5,13,55.5,16,56.5,19,60,17,61,22,65.5,25,65,21,62,23,60,29,60,23,59,22,57,21,55,14,54,10,54.5,10,57.5,8,57,8,54,4,52,1.5,50,-2,49,-5,48.5,-1,46,-2,43.5],
  [-5,50,1,51,1,53,-2,56,-3,58.5,-6,58,-3,54,-5,52],[-10,52,-6,52,-6,55,-9,54.5],[-24,65,-19,63.3,-14,65,-17,66.5,-22,66.3],
  [130,31.5,135,33.5,140,35,142,40,140,41,138,37,131,34],[140,42,145,43.5,142,45.5],[120,18,122,18,126,7,122,7,121,13],
  [109,1,117,7,119,5,116,-4,110,-3],[95,5.5,104,-2,106,-6,102,-4],[105,-6.5,114,-7.5,114,-8.5,106,-7.5],[119,-5,121,1,125,1.5,121,-1,122,-5],
  [131,-1,141,-2.7,147,-6,150,-10.5,143,-9,138,-8,133,-4],
  [114,-22,122,-18,130,-12,136,-12,136,-15,140,-17.5,142,-11,146,-19,153,-26,150,-37,144,-38.5,138,-35,131,-31.5,124,-33,115,-34.5],
  [173,-35,178,-38,175,-41.5],[173,-41,171,-44.5,167,-46],[-85,22,-74,20,-78,23],[80,6,82,7,80,9.5],
  [-180,-90,180,-90,180,-78,165,-78,165,-71,130,-66,90,-66,50,-67,10,-70,-20,-73,-60,-75,-62,-65,-68,-67,-75,-73,-110,-75,-160,-78,-180,-78]
];
const SEAS = [[28,42,28,45,31,46.5,37,46.5,41,42,35,42],[48,45,53,46,53,41,54,37,50,37.5,49,41]];
const inside = (p, x, y) => {
  let hit = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
    if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) hit = !hit;
  return hit;
};
const isLand = (x, y) => LAND.some(p => inside(p, x, y)) && !SEAS.some(p => inside(p, x, y));
const onSphere = (lat, lon, r = 1) => {
  const a = lat * Math.PI / 180, b = lon * Math.PI / 180;
  return [r * Math.cos(a) * Math.sin(b), r * Math.sin(a), r * Math.cos(a) * Math.cos(b)];
};

export function createGlobe(canvas, { phone = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  const saveData = Boolean(navigator.connection?.saveData);
  let pixelRatio = Math.min(devicePixelRatio, saveData ? 1.1 : phone ? 2 : 1.75);
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 80);
  camera.position.z = 10;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let still = reduced.matches || saveData;

  const sun = new THREE.Vector3(-0.62, 0.62, 0.5).normalize();
  const shared = { uSun: { value: sun }, uTime: { value: 0 }, uScan: { value: 0 }, uDim: { value: 1 }, uPx: { value: 1 } };

  scene.add(new THREE.AmbientLight(0x4a78b8, 0.9));
  const key = new THREE.DirectionalLight(0xe6faff, 4.2); key.position.copy(sun).multiplyScalar(8); scene.add(key);
  const fill = new THREE.DirectionalLight(0x2a6cff, 2.2); fill.position.set(5, -3, 3); scene.add(fill);

  // Deep field
  const starCount = phone ? 420 : 1100, star = new Float32Array(starCount * 3), starSeed = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    star.set([(Math.random() - .5) * 34, (Math.random() - .5) * 22, -6 - Math.random() * 22], i * 3); starSeed[i] = Math.random();
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(star, 3)); starGeo.setAttribute("seed", new THREE.BufferAttribute(starSeed, 1));
  const stars = new THREE.Points(starGeo, new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float seed; uniform float uTime,uPx; varying float a;
      void main(){ vec4 m=modelViewMatrix*vec4(position,1.); a=.22+.6*pow(seed,6.)+.12*sin(uTime*.7+seed*40.);
      gl_PointSize=uPx*(1.+2.2*pow(seed,12.)); gl_Position=projectionMatrix*m; }`,
    fragmentShader: `varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(.68,.86,1.,a*smoothstep(.5,.1,d)); }`
  }));
  scene.add(stars);

  const rig = new THREE.Group(); scene.add(rig);      // position and size of the planet
  const earth = new THREE.Group(); rig.add(earth);    // rotation

  // Solid silhouette for occluding satellites and orbits behind the planet
  const mask = new THREE.Mesh(new THREE.SphereGeometry(0.995, 64, 48), new THREE.MeshBasicMaterial({ colorWrite: false }));
  mask.renderOrder = -2; rig.add(mask);

  const bodyVertex = `varying vec3 n; varying vec3 v; varying vec3 p;
    void main(){ p=position; vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }`;
  const ocean = new THREE.Mesh(new THREE.SphereGeometry(0.998, 96, 64), new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, vertexShader: bodyVertex,
    fragmentShader: `uniform vec3 uSun; uniform float uDim; varying vec3 n; varying vec3 v; varying vec3 p;
      float line(float c){ float w=fwidth(c); float d=abs(fract(c-.5)-.5); return 1.-smoothstep(0.,w*1.1,d); }
      void main(){ float l=dot(n,uSun), day=smoothstep(-.35,1.,l), rim=pow(1.-max(dot(n,v),0.),2.6);
        vec3 c=mix(vec3(.006,.018,.045),vec3(.018,.15,.30),day);
        c+=vec3(.05,.42,.62)*pow(max(dot(reflect(-uSun,n),v),0.),9.)*.75;
        float lat=asin(clamp(p.y,-1.,1.))*57.2958/15., lon=atan(p.x,p.z)*57.2958/15.;
        float g=max(line(lat),abs(p.y)>.965?0.:line(lon)); c+=vec3(.10,.42,.66)*g*.16*(.35+day);
        c+=mix(vec3(.03,.16,.52),vec3(.25,.92,1.),smoothstep(-.3,.65,l))*rim*(.45+1.25*smoothstep(-.4,.8,l));
        gl_FragColor=vec4(c*uDim,.97); }`
  }));
  ocean.renderOrder = -1; earth.add(ocean);

  const air = new THREE.Mesh(new THREE.SphereGeometry(1.26, 96, 64), new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: bodyVertex,
    fragmentShader: `uniform vec3 uSun; uniform float uDim; varying vec3 n; varying vec3 v;
      void main(){ float e=max(-dot(n,v),0.); float l=smoothstep(-.75,.85,dot(normalize(n),uSun)); float a=pow(e,3.2)*2.1;
      gl_FragColor=vec4(mix(vec3(.02,.12,.55),vec3(.12,.78,1.),l)*a*(.18+l)*uDim,1.); }`
  }));
  air.renderOrder = -3; rig.add(air);

  // Land as points. A few leave the surface and float away: the weightless signature of the proposal.
  const pts = [], seeds = [], step = phone ? 1.75 : 1.35;
  for (let lat = -84; lat <= 84; lat += step) {
    const n = Math.max(6, Math.round(360 * Math.cos(lat * Math.PI / 180) / step));
    for (let i = 0; i < n; i++) {
      const lon = -180 + (i + (Math.round(lat / step) % 2) * .5) * 360 / n;
      if (isLand(lon, lat)) { pts.push(...onSphere(lat, lon)); seeds.push(Math.random()); }
    }
  }
  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); landGeo.setAttribute("seed", new THREE.Float32BufferAttribute(seeds, 1));
  const land = new THREE.Points(landGeo, new THREE.ShaderMaterial({
    uniforms: { ...shared, uSize: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float seed; uniform vec3 uSun; uniform float uTime,uScan,uPx,uSize; varying vec4 c;
      void main(){ vec3 n=normalize(normalMatrix*position); float l=dot(n,uSun), day=smoothstep(-.45,.75,l);
        float flies=step(.93,seed), t=fract(uTime*.045*(1.+uScan*2.)+seed*37.);
        float band=uScan*(1.-smoothstep(0.,.11,abs(position.y-sin(uTime*1.5)*.98)));
        float lift=1.004+flies*t*t*.62+band*.045;
        vec4 m=modelViewMatrix*vec4(position*lift,1.); float facing=dot(n,normalize(-m.xyz));
        float front=smoothstep(-.05,.28,facing);
        vec3 k=mix(vec3(.05,.22,.62),vec3(.50,.96,1.),day); k=mix(k,vec3(.9,1.,1.),band);
        float fade=flies>.5?smoothstep(0.,.06,t)*(1.-t):1.;
        c=vec4(k,(front*(.34+.72*day)+(1.-front)*.05*(1.-flies)+flies*.25*day)*fade+band*front*.6);
        gl_PointSize=uPx*uSize*(1.+band*.7+flies*.35)/-m.z*10.; gl_Position=projectionMatrix*m; }`,
    fragmentShader: `uniform float uDim; varying vec4 c; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(c.rgb*uDim,c.a*smoothstep(.5,.28,d)); }`
  }));
  earth.add(land);

  // Orbits with a trail that fades behind each satellite
  const cellCanvas = document.createElement("canvas"); cellCanvas.width = 256; cellCanvas.height = 96;
  const ink = cellCanvas.getContext("2d");
  const wash = ink.createLinearGradient(0, 0, 256, 96); wash.addColorStop(0, "#2c77d8"); wash.addColorStop(.5, "#0f3b8c"); wash.addColorStop(1, "#1e60c0");
  ink.fillStyle = wash; ink.fillRect(0, 0, 256, 96); ink.strokeStyle = "#9fd4ff"; ink.lineWidth = 1.4;
  for (let x = 0; x <= 256; x += 21.33) { ink.beginPath(); ink.moveTo(x, 0); ink.lineTo(x, 96); ink.stroke(); }
  for (let y = 0; y <= 96; y += 24) { ink.beginPath(); ink.moveTo(0, y); ink.lineTo(256, y); ink.stroke(); }
  const cells = new THREE.CanvasTexture(cellCanvas); cells.colorSpace = THREE.SRGBColorSpace; cells.anisotropy = 4;
  const hull = new THREE.MeshStandardMaterial({ color: 0xdfe9f2, metalness: .55, roughness: .34 });
  const foil = new THREE.MeshStandardMaterial({ color: 0xd9a95a, metalness: .85, roughness: .38 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x16243a, metalness: .6, roughness: .4 });
  const wing = new THREE.MeshStandardMaterial({ map: cells, emissive: 0x0a2c6a, emissiveIntensity: .7, metalness: .45, roughness: .28 });
  const beaconInk = new THREE.MeshBasicMaterial({ color: 0x8ff6ff });
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
  const rod = (r, l, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 10), m); o.position.set(x, y, z); return o; };
  function satellite() {
    const s = new THREE.Group();
    s.add(box(.34, .42, .34, foil), box(.36, .07, .36, hull, 0, .2), box(.36, .07, .36, hull, 0, -.2), box(.2, .2, .03, dark, 0, 0, .18));
    for (const k of [-1, 1]) {
      const arm = rod(.018, .2, hull, k * .26); arm.rotation.z = Math.PI / 2; s.add(arm);
      for (let i = 0; i < 3; i++) { s.add(box(.36, .42, .014, wing, k * (.55 + i * .385))); s.add(box(.372, .012, .022, hull, k * (.55 + i * .385), .212)); s.add(box(.372, .012, .022, hull, k * (.55 + i * .385), -.212)); }
    }
    const dish = new THREE.Mesh(new THREE.SphereGeometry(.2, 28, 12, 0, Math.PI * 2, 0, 1.05), new THREE.MeshStandardMaterial({ color: 0xeaf4fb, metalness: .25, roughness: .4, side: THREE.DoubleSide }));
    dish.position.set(0, -.5, 0); dish.rotation.x = 0; s.add(dish, rod(.01, .22, hull, 0, -.34), rod(.008, .34, hull, .1, .4, .1));
    const light = new THREE.Mesh(new THREE.SphereGeometry(.026, 10, 8), beaconInk); light.position.set(.1, .58, .1); s.add(light);
    s.userData.light = light; return s;
  }
  const orbits = [
    { r: 1.34, tilt: [1.18, .2, .42], speed: .16, at: .4, size: .17 },
    { r: 1.56, tilt: [1.36, -.3, -.5], speed: -.115, at: 2.6, size: .21 },
    { r: 1.82, tilt: [1.46, .1, .16], speed: .082, at: 4.35, size: .27 }
  ].map(o => {
    const plane = new THREE.Group(); plane.rotation.set(...o.tilt); rig.add(plane);
    const N = 260, pos = [], ang = [];
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; pos.push(Math.cos(a) * o.r, Math.sin(a) * o.r, 0); ang.push(a); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("ang", new THREE.Float32BufferAttribute(ang, 1));
    const head = { value: o.at };
    plane.add(new THREE.Line(g, new THREE.ShaderMaterial({
      uniforms: { ...shared, uHead: head, uDir: { value: Math.sign(o.speed) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float ang; varying float a; void main(){ a=ang; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float uHead,uDir,uDim; varying float a; void main(){ float b=mod((uHead-a)*uDir,6.28318)/6.28318; gl_FragColor=vec4(mix(vec3(.16,.42,1.),vec3(.6,1.,1.),pow(1.-b,5.)),(.10+.85*pow(1.-b,6.))*uDim); }`
    })));
    const craft = satellite(); craft.scale.setScalar(o.size); plane.add(craft);
    return { ...o, plane, craft, head, a: o.at };
  });

  // Infrastructure pins: only records that already passed the evidence model (verified IP, source and date).
  const pins = new THREE.Group(), pinShape = new THREE.SphereGeometry(.024, 14, 10), pinInk = new THREE.MeshBasicMaterial({ color: 0xffcf7d });
  earth.add(pins);
  let faced = null;
  function refreshPins() {
    pins.clear();
    for (const record of canvas.fusionMarkers?.records || []) {
      const pin = new THREE.Mesh(pinShape, pinInk);
      pin.position.set(...onSphere(record.lat, record.lon, 1.012)); pin.userData.record = record; pins.add(pin);
    }
    const first = canvas.fusionMarkers?.records?.[0];
    faced = first ? -first.lon * Math.PI / 180 - .55 : null;
    schedule();
  }
  const ray = new THREE.Raycaster();
  function pick(e) {
    if (!pins.children.length || e.target.closest?.("a,button,input,select,label,dialog,.glass")) return null;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera({ x: 2 * (e.clientX - r.left) / r.width - 1, y: 1 - 2 * (e.clientY - r.top) / r.height }, camera);
    return ray.intersectObjects([mask, ...pins.children], false)[0]?.object.userData.record || null;
  }

  // Poses are fractions of the viewport: centre x, centre y, radius over height.
  const pose = { x: .66, y: .5, r: .33, dim: 1, spin: .05, scan: 0 }, goal = { ...pose };
  let stopped = false, W = 1, H = 1, world = 1, turn = -.75, px = 0, py = 0, tx = 0, ty = 0, frame = 0, last = 0, onFrame = null;
  function showStill() {
    stopped = true;
    canvas.dispatchEvent(new Event("globeerror"));
  }
  renderer.debug.onShaderError = showStill;
  function size() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight;
    // Bound the framebuffer on large displays; quality can still step down under load.
    const cap = Math.sqrt((phone ? 1500000 : 3600000) / (W * H));
    renderer.setDrawingBufferSize(W, H, Math.min(pixelRatio, cap));
    camera.aspect = W / H; camera.updateProjectionMatrix();
    world = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360);
    shared.uPx.value = renderer.getPixelRatio();
  }
  // A device that stays under 25 frames a second steps down in sharpness instead of stuttering.
  let lastFrame = 0, averageGap = 16, measured = 0;
  function keepSmooth(now) {
    const gap = now - lastFrame; lastFrame = now;
    if (still || pixelRatio <= 1 || !(gap > 0 && gap < 500)) return;
    averageGap += (gap - averageGap) * .08; measured += 1;
    if (measured < 45 || averageGap < 40) return;
    pixelRatio = Math.max(1, pixelRatio - .45); size();
    measured = 0; averageGap = 16;
  }
  let lost = false;
  function draw(now = 0) {
    frame = 0; if (document.hidden || stopped || lost) return;
    keepSmooth(now);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const k = still ? 1 : 1 - Math.exp(-dt * 2.6);
    for (const n in pose) pose[n] += (goal[n] - pose[n]) * k;
    px += (tx - px) * .05; py += (ty - py) * .05;
    if (!still) shared.uTime.value += dt;
    shared.uScan.value = pose.scan; shared.uDim.value = pose.dim;
    rig.position.set((pose.x - .5) * world * camera.aspect + px * .10, (.5 - pose.y) * world - py * .08, 0);
    rig.scale.setScalar(pose.r * world);
    land.material.uniforms.uSize.value = Math.max(1.5, pose.r * H / (phone ? 100 : 108));
    if (faced === null) turn += dt * (pose.spin + pose.scan * .5);
    else turn += Math.atan2(Math.sin(faced - turn), Math.cos(faced - turn)) * k; earth.rotation.set(.32 + py * .06, turn + px * .12, 0);
    stars.position.set(px * .5, -py * .35, 0);
    for (const o of orbits) {
      if (!still) o.a += dt * o.speed * (1 + pose.scan * 2.4);
      o.head.value = ((o.a % 6.28318) + 6.28318) % 6.28318;
      o.craft.position.set(Math.cos(o.a) * o.r, Math.sin(o.a) * o.r, 0);
      o.craft.rotation.set(1.15, .35 + shared.uTime.value * .05, o.a + .5);
      o.craft.userData.light.visible = Math.sin(shared.uTime.value * 3 + o.r * 9) > .2;
    }
    try { renderer.render(scene, camera); }
    catch { showStill(); return; }
    if (stopped) return;
    if (renderer.getContext().isContextLost()) return;
    onFrame?.({ x: pose.x * W + px * .10 / world * H, y: pose.y * H + py * .08 / world * H, r: pose.r * H, px, py, t: shared.uTime.value });
    if (!still) schedule();
  }
  const schedule = () => { if (!frame && !stopped && !lost && !document.hidden) frame = requestAnimationFrame(draw); };
  // Rotation and browser controls can change the canvas after window.resize.
  function syncSize() {
    if (stopped || lost || !canvas.clientWidth || !canvas.clientHeight) return;
    if (W !== canvas.clientWidth || H !== canvas.clientHeight) { size(); schedule(); }
  }
  const canvasObserver = window.ResizeObserver && new ResizeObserver(syncSize);
  canvasObserver?.observe(canvas);
  addEventListener("resize", syncSize);
  addEventListener("orientationchange", syncSize);
  window.screen.orientation?.addEventListener?.("change", syncSize);
  window.visualViewport?.addEventListener("resize", syncSize);
  addEventListener("pageshow", () => { syncSize(); schedule(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
    else { last = lastFrame = 0; syncSize(); schedule(); }
  });
  reduced.addEventListener("change", () => { still = reduced.matches || saveData; schedule(); });
  addEventListener("pointermove", e => {
    if (!phone && !still && e.pointerType === "mouse") { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }
    if (!pins.children.length) return;
    const record = pick(e);
    document.documentElement.style.cursor = record ? "pointer" : "";
    document.documentElement.title = record ? record.label + " · " + record.source + " · " + record.date : "";
  });
  addEventListener("click", e => { const record = pick(e); if (record) canvas.fusionMarkers.focus(record); });
  canvas.addEventListener("fusion-markers", refreshPins);
  canvas.addEventListener("webglcontextlost", () => {
    lost = true;
    cancelAnimationFrame(frame); frame = 0;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    if (stopped) return;
    lost = false; last = lastFrame = 0;
    size(); schedule();
  });
  addEventListener("pagehide", e => { if (!e.persisted) { stopped = true; renderer.dispose(); } });
  size(); refreshPins(); schedule();
  return {
    go(p, now) { Object.assign(goal, p); if (now || still) Object.assign(pose, goal); schedule(); },
    each(fn) { onFrame = fn; }
  };
}
