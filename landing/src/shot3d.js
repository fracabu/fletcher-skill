// The shot, in 3D: the arrow is sharpened (sparks off the head), takes aim (the reticle closes on the
// target), flies toward the viewer and into the centre, and the target answers with light and colour.
// Plays once on load. Reduced motion: the finished shot, still. No WebGL: the SVG shot stays.
// Built with esbuild into assets/shot/shot3d.js (three.js r187, MIT, assets/shot/THREE-LICENSE.txt).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, CylinderGeometry, ConeGeometry, CircleGeometry,
  TorusGeometry, RingGeometry, PlaneGeometry, Shape, ShapeGeometry, MeshStandardMaterial, MeshBasicMaterial,
  Vector3, Quaternion, AmbientLight, HemisphereLight, DirectionalLight, PointLight, BufferGeometry,
  BufferAttribute, Points, ShaderMaterial, AdditiveBlending, CanvasTexture, Sprite,
  SpriteMaterial, DoubleSide, NeutralToneMapping, NormalBlending, SRGBColorSpace, PMREMGenerator, Line,
  LineDashedMaterial, RepeatWrapping, TubeGeometry, CatmullRomCurve3, SphereGeometry, Object3D
} from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';

// the host: a stage of its own under the headline (.shot-stage), or the hero window around a piece (.hero__window)
const host = document.querySelector('.shot-stage') || document.querySelector('.hero__window');
const piece = host && host.querySelector('.ly-piece');
if (host && !((window.__tpGl || 0) >= (window.__tpGlMax || 4))) init();

function init() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'shot3d';
  canvas.setAttribute('aria-hidden', 'true');
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { return; }
  if (!renderer.getContext()) return;
  window.__tpGl = (window.__tpGl || 0) + 1;
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = SRGBColorSpace;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  host.appendChild(canvas);
  host.classList.add('shot3d-on');

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const camera = new PerspectiveCamera(30, 1, 10, 5000);

  // light: a warm key from the upper left, a mint rim from behind on the right, a coral fill from below
  scene.add(new AmbientLight(0xffffff, 0.25));
  scene.add(new HemisphereLight(0xfff1d6, 0x24372f, 0.9));
  const key = new DirectionalLight(0xffe0b0, 2.4); key.position.set(-0.6, 0.9, 1); scene.add(key);
  const rim = new DirectionalLight(0x8ff0cf, 2.2); rim.position.set(1, 0.4, -0.8); scene.add(rim);
  const fill = new DirectionalLight(0xff8a66, 0.8); fill.position.set(0.2, -1, 0.6); scene.add(fill);
  const flash = new PointLight(0xffd08a, 0, 0, 0); scene.add(flash);

  const C = { gold: 0xf7b52a, coral: 0xe8452a, mint: 0x52cfa3, bone: 0xf6efdf, ink: 0x1b211f, hot: 0xfff3c4, ember: 0xff8a2a };

  // ---- the target: a straw boss with stepped painted rings, a dark rim
  const target = new Group(); scene.add(target);
  const T = 0.3;
  const straw = strawTexture();
  const side = new Mesh(new CylinderGeometry(1, 1, T, 96, 1, true), new MeshStandardMaterial({ color: 0xdcc596, map: straw, roughness: 0.95 }));
  side.rotation.x = Math.PI / 2; target.add(side);
  const back = new Mesh(new CircleGeometry(1, 96), new MeshStandardMaterial({ color: 0x3a3226, roughness: 1 }));
  back.position.z = -T / 2; back.rotation.y = Math.PI; target.add(back);
  const rings = [[1, C.bone], [0.8, C.ink], [0.6, C.mint], [0.4, C.coral], [0.2, C.gold]];
  let faceZ = T / 2;
  rings.forEach(([r, c], i) => {
    const h = 0.02 + i * 0.02;
    const m = new Mesh(new CylinderGeometry(r, r, h, 96), new MeshStandardMaterial({ color: c, roughness: i === 1 ? 0.35 : 0.5, metalness: i === 4 ? 0.35 : 0 }));
    m.rotation.x = Math.PI / 2; m.position.z = T / 2 + h / 2; target.add(m);
    faceZ = T / 2 + h;
  });
  const rimRing = new Mesh(new TorusGeometry(1, 0.04, 16, 128), new MeshStandardMaterial({ color: C.ink, roughness: 0.35, metalness: 0.3 }));
  rimRing.position.z = T / 2; target.add(rimRing);

  // the reticle that closes on the centre while the arrow aims
  const reticle = new Group(); target.add(reticle);
  const retMat = new MeshBasicMaterial({ color: C.mint, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  reticle.add(new Mesh(new RingGeometry(0.94, 1, 96), retMat));
  for (let i = 0; i < 4; i++) {
    const t = new Mesh(new PlaneGeometry(0.05, 0.32), retMat);
    const a = i * Math.PI / 2; t.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0); t.rotation.z = a + Math.PI / 2;
    reticle.add(t);
  }
  reticle.position.z = faceZ + 0.01;

  // the shock rings at the hit
  const shock = [C.gold, C.mint].map(c => {
    const m = new Mesh(new RingGeometry(0.9, 1, 128), new MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }));
    m.position.z = faceZ + 0.015; target.add(m); return m;
  });

  // ---- the arrow: a carbon shaft, a four-edged steel head, a gold wrap, three vanes (one coral cock vane)
  const arrow = new Group(); scene.add(arrow);
  const headMat = new MeshStandardMaterial({ color: 0xeef1ee, roughness: 0.16, metalness: 1, emissive: 0xff6a1a, emissiveIntensity: 0 });
  addAlongX(arrow, new Mesh(new CylinderGeometry(0.0135, 0.0135, 0.86, 16), new MeshStandardMaterial({ color: 0x22302a, roughness: 0.3, metalness: 0.6 })), 0.43);
  addAlongX(arrow, new Mesh(new ConeGeometry(0.046, 0.16, 4), headMat), 0.92);
  addAlongX(arrow, new Mesh(new CylinderGeometry(0.02, 0.015, 0.045, 16), new MeshStandardMaterial({ color: 0xd7a948, metalness: 1, roughness: 0.28 })), 0.835);
  addAlongX(arrow, new Mesh(new CylinderGeometry(0.0165, 0.0165, 0.05, 16), new MeshStandardMaterial({ color: C.gold, roughness: 0.45 })), 0.27);
  addAlongX(arrow, new Mesh(new CylinderGeometry(0.019, 0.016, 0.035, 16), new MeshStandardMaterial({ color: C.coral, roughness: 0.4 })), 0.0175);
  const vs = new Shape(); vs.moveTo(0, 0); vs.lineTo(0.018, 0.07); vs.quadraticCurveTo(0.13, 0.09, 0.21, 0); vs.lineTo(0, 0);
  const vaneGeo = new ShapeGeometry(vs, 16);
  [C.coral, C.mint, C.mint].forEach((c, i) => {
    const holder = new Group(); holder.rotation.x = i * 2 * Math.PI / 3 + 0.4;
    const v = new Mesh(vaneGeo, new MeshStandardMaterial({ color: c, roughness: 0.55, side: DoubleSide }));
    v.position.set(0.035, 0.012, 0); holder.add(v); arrow.add(holder);
  });

  // ---- the bow (stage only): a recurve in its own frame, the riser at the origin, the arrow's axis along +x,
  // the limbs bending back toward -x; each limb turns on a pivot at the riser's end as the string is drawn
  const hasBow = !piece;
  const bow = new Group(); scene.add(bow); bow.visible = false;
  const limbMat = new MeshStandardMaterial({ color: 0x2b3d35, roughness: 0.32, metalness: 0.35 });
  const goldMat = new MeshStandardMaterial({ color: C.gold, roughness: 0.28, metalness: 0.85 });
  bow.add(new Mesh(new CylinderGeometry(0.034, 0.03, 0.34, 20), new MeshStandardMaterial({ color: C.coral, roughness: 0.45 })));
  [0.17, -0.17].forEach(y => { const b = new Mesh(new CylinderGeometry(0.04, 0.04, 0.03, 20), goldMat); b.position.y = y; bow.add(b); });
  const limbGeo = new TubeGeometry(new CatmullRomCurve3([
    new Vector3(0, 0.15, 0), new Vector3(-0.04, 0.4, 0), new Vector3(-0.14, 0.66, 0), new Vector3(-0.17, 0.8, 0), new Vector3(-0.12, 0.88, 0)
  ]), 40, 0.024, 10, false);
  const limbs = [1, -1].map(s => {
    const pivot = new Group(); pivot.position.y = 0.15 * s; bow.add(pivot);
    const m = new Mesh(limbGeo, limbMat); m.position.y = -0.15 * s; m.scale.y = s; pivot.add(m);
    const tip = new Object3D(); tip.position.set(-0.12, 0.88, 0); m.add(tip);
    const cap = new Mesh(new SphereGeometry(0.032, 14, 10), goldMat); cap.position.copy(tip.position); m.add(cap);
    return { pivot, tip };
  });
  const stringMat = new MeshStandardMaterial({ color: C.bone, roughness: 0.6, emissive: 0x3a3a30 });
  const strings = [0, 1].map(() => { const m = new Mesh(new CylinderGeometry(1, 1, 1, 6), stringMat); m.visible = false; scene.add(m); return m; });
  const DRAW = 0.62, NOCK_X = -0.12, ARROW_Y = 0.02, ARROW_Z = 0.04;
  const Y = new Vector3(0, 1, 0);
  function setSeg(m, a, b, r) {
    const d = tmpV.copy(b).sub(a), len = d.length();
    m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(Y, d.normalize());
    m.scale.set(r, len, r);
  }
  // a point in the bow's frame (bow units), in the world, for a bow at `origin` aiming along `aimDir`
  function bowPoint(x, y, z, aimDir, out = new Vector3()) {
    return out.set(x, y, z).multiplyScalar(L).applyQuaternion(new Quaternion().setFromUnitVectors(X, aimDir)).add(origin);
  }
  // pose the bow: `draw` is how far the string is pulled back (bow units), returns the nock in the world
  const nockW = new Vector3(), tipA = new Vector3(), tipB = new Vector3();
  function poseBow(aimDir, draw, scale) {
    bow.visible = scale > 0.001;
    bow.position.copy(origin);
    bow.quaternion.setFromUnitVectors(X, aimDir);
    bow.scale.setScalar(L * Math.max(0.001, scale));
    const bend = 0.17 * Math.max(0, draw) / DRAW;
    limbs[0].pivot.rotation.z = bend; limbs[1].pivot.rotation.z = -bend;
    bow.updateMatrixWorld(true);
    limbs[0].tip.getWorldPosition(tipA); limbs[1].tip.getWorldPosition(tipB);
    nockW.set(NOCK_X - draw, ARROW_Y, ARROW_Z);
    bow.localToWorld(nockW);
    const r = Math.max(0.9, L * 0.006) * scale;
    strings.forEach(m => { m.visible = bow.visible; });
    setSeg(strings[0], tipA, nockW, r); setSeg(strings[1], nockW, tipB, r);
    return nockW;
  }

  // ---- light: one soft dot texture for sparks, burst and glow
  const dot = dotTexture();
  const glow = new Sprite(new SpriteMaterial({ map: dot, color: 0xffd58a, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  scene.add(glow);
  const tipGlow = new Sprite(new SpriteMaterial({ map: dot, color: 0xff9a3a, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false }));
  scene.add(tipGlow);

  // particles: sparks while sharpening, the burst at the hit
  const MAXP = 700;
  const pGeo = new BufferGeometry();
  const pPos = new Float32Array(MAXP * 3), pCol = new Float32Array(MAXP * 3), pSize = new Float32Array(MAXP), pAlpha = new Float32Array(MAXP);
  pGeo.setAttribute('position', new BufferAttribute(pPos, 3));
  pGeo.setAttribute('pcolor', new BufferAttribute(pCol, 3));
  pGeo.setAttribute('psize', new BufferAttribute(pSize, 1));
  pGeo.setAttribute('palpha', new BufferAttribute(pAlpha, 1));
  const pMat = new ShaderMaterial({
    uniforms: { map: { value: dot }, scale: { value: 1 } },
    vertexShader: 'attribute vec3 pcolor; attribute float psize; attribute float palpha; uniform float scale; varying vec3 vC; varying float vA;' +
      'void main(){ vC = pcolor; vA = palpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = psize * scale / -mv.z; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vA;' +
      'void main(){ float d = length(gl_PointCoord - vec2(0.5)); float a = (1.0 - smoothstep(0.3, 0.5, d)) * vA + texture2D(map, gl_PointCoord).a * 0.0; gl_FragColor = vec4(vC, a); }',
    transparent: true, depthWrite: false, blending: NormalBlending
  });
  const points = new Points(pGeo, pMat); points.frustumCulled = false; scene.add(points);
  const parts = [];

  // the trail: a ribbon behind the tail, gold at the arrow, mint further back
  const TN = 16;
  const trail = { pts: [], geo: new BufferGeometry() };
  const tPos = new Float32Array(TN * 2 * 3), tCol = new Float32Array(TN * 2 * 3), tA = new Float32Array(TN * 2);
  const tIdx = [];
  for (let i = 0; i < TN - 1; i++) { const a = i * 2; tIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  trail.geo.setIndex(tIdx);
  trail.geo.setAttribute('position', new BufferAttribute(tPos, 3));
  trail.geo.setAttribute('tcolor', new BufferAttribute(tCol, 3));
  trail.geo.setAttribute('talpha', new BufferAttribute(tA, 1));
  const trailMesh = new Mesh(trail.geo, new ShaderMaterial({
    vertexShader: 'attribute vec3 tcolor; attribute float talpha; varying vec3 vC; varying float vA; void main(){ vC = tcolor; vA = talpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vC; varying float vA; void main(){ gl_FragColor = vec4(vC * vA, vA); }',
    transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide
  }));
  trailMesh.frustumCulled = false; scene.add(trailMesh);

  // the aim line from the head to the centre
  const aimGeo = new BufferGeometry(); aimGeo.setAttribute('position', new BufferAttribute(new Float32Array(6), 3));
  const aimMat = new LineDashedMaterial({ color: C.mint, dashSize: 7, gapSize: 7, transparent: true, opacity: 0, depthWrite: false });
  const aimLine = new Line(aimGeo, aimMat); aimLine.frustumCulled = false; scene.add(aimLine);

  // ---- layout: where the bow side and the target stand, from the window in the frame
  let W = 1, H = 1, D = 1, L = 150, R = 90, mode = 'wide';
  const origin = new Vector3(), tCentre = new Vector3();
  function layout() {
    const hr = host.getBoundingClientRect();
    W = Math.max(1, hr.width); H = Math.max(1, hr.height);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    D = Math.max(W * 0.95, H * 2.2, 600); camera.fov = 2 * Math.atan((H / 2) / D) * 180 / Math.PI;
    camera.position.set(0, 0, D); camera.near = 10; camera.far = D + 4000; camera.updateProjectionMatrix();
    pMat.uniforms.scale.value = D * dpr;
    const w = (x, y, z = 0) => new Vector3(x - W / 2, H / 2 - y, z);
    if (!piece) {
      mode = 'wide';
      const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
      const words = getComputedStyle(host).position === 'absolute' && host.closest('section')
        ? [...host.closest('section').querySelectorAll('h1, .hero__lead, .btn-row')] : [];
      if (words.length) {
        // the whole hero: the bow in the left margin, the target in the right one, both at the headline's
        // height, so the arrow crosses the headline
        const h1r = words[0].getBoundingClientRect();
        const m = Math.min(...words.map(e => e.getBoundingClientRect().left)) - hr.left;
        L = clampN(m * 0.6, 80, 190);
        R = clampN(m * 0.32, 46, 120);
        const yc = h1r.top - hr.top + h1r.height / 2;
        origin.copy(w(Math.max(m * 0.42, L * 0.9), yc, 0));
        tCentre.copy(w(W - Math.max(m * 0.45, R * 1.3), yc));
      } else {
        // the stage under the words: the bow on the left, the target on the right
        L = Math.min(W * 0.24, H * 0.5, 200);
        R = Math.min(W * 0.13, H * 0.32, 130);
        origin.copy(w(Math.max(W * 0.2, L * 0.85), H * 0.5, 0));
        tCentre.copy(w(W * 0.82, H * 0.5));
      }
      target.scale.setScalar(R); arrow.scale.setScalar(L); tipGlow.scale.setScalar(L * 0.35);
      return;
    }
    const pr = piece.getBoundingClientRect();
    const mL = pr.left - hr.left, mR = hr.right - pr.right, top = pr.top - hr.top;
    if (mR >= 170 && mL >= 170) {
      mode = 'wide';
      R = Math.min(mR * 0.36, H * 0.3, 118);
      L = Math.min(mL * 0.8, 200);
      tCentre.copy(w(pr.right - hr.left + mR * 0.48, Math.min(H * 0.44, top + 180)));
      origin.copy(w(mL / 2, Math.min(H * 0.5, top + 210), 40));
    } else {
      mode = 'compact';
      R = Math.max(28, Math.min(W * 0.045, 40));
      L = R * 2.4;
      tCentre.copy(w(Math.max(pr.left - hr.left + R * 0.2, R + 4), Math.max(top + 4, R + 4)));
      origin.copy(w(W + L * 1.2, H + L * 0.6, 120));
    }
    target.scale.setScalar(R);
    arrow.scale.setScalar(L);
    tipGlow.scale.setScalar(L * 0.35);
  }

  // ---- the timeline (seconds)
  const TL = { wide: { pop: 0, show: 0.15, sharp: [0.55, 1.75], aim: [1.75, 2.45], fly: [2.45, 3.0], end: 4.8 },
               compact: { pop: 0, show: 0.9, sharp: null, aim: [0.3, 1.05], fly: [1.05, 1.5], end: 3.3 } };
  const faceRot = () => mode === 'wide' ? { y: -1.12, x: 0.22 } : { y: 0.75, x: 0.2 };
  const X = new Vector3(1, 0, 0);
  const q = new Quaternion(), qr = new Quaternion(), tmpV = new Vector3(), tmpV2 = new Vector3();

  function poseArrow(tip, dir, roll) {
    q.setFromUnitVectors(X, dir); qr.setFromAxisAngle(X, roll); q.multiply(qr);
    arrow.quaternion.copy(q);
    arrow.position.copy(tip).addScaledVector(dir, -L);
  }
  function tipOf(out) { return out.set(L, 0, 0).applyQuaternion(arrow.quaternion).add(arrow.position); }

  function hitFrame() {
    // the hit, in the target's frame: a hair off centre, the head buried a little
    target.rotation.set(faceRot().x, faceRot().y, 0); target.position.copy(tCentre); target.updateMatrixWorld(true);
    const hit = new Vector3(0.03, 0.02, faceZ).applyMatrix4(target.matrixWorld);
    const normal = new Vector3(0, 0, 1).applyQuaternion(target.quaternion);
    return { hit, normal };
  }
  function flightPath() {
    // the aim leaves upward and toward the viewer, so the arrow arcs out of the frame's plane and grows as it flies
    const { hit, normal } = hitFrame();
    const wide = mode === 'wide';
    const aim = hit.clone().sub(origin).add(new Vector3(0, hasBow ? Math.min(150, H * 0.25) : wide ? 90 : 30, D * (hasBow ? 0.28 : wide ? 0.42 : 0.2))).normalize();
    // with the bow, the flight starts where the drawn arrow's head sits: the nock at full draw plus the arrow
    const p0 = hasBow ? bowPoint(NOCK_X - DRAW, ARROW_Y, ARROW_Z, aim).addScaledVector(aim, L)
                      : origin.clone().addScaledVector(aim, L * 0.5 - (wide ? 26 : 0));
    const p3 = hit.clone();
    const dist = p3.distanceTo(p0);
    const p1 = p0.clone().addScaledVector(aim, dist * 0.4);
    const p2 = p3.clone().addScaledVector(p0.clone().sub(p3), 0.2).add(new Vector3(0, wide ? 26 : 10, D * (wide ? 0.13 : 0.07)));
    return { p0, p1, p2, p3, normal, aim };
  }
  function bez(o, a, b, c, d, t) {
    const u = 1 - t;
    return o.set(0, 0, 0).addScaledVector(a, u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t);
  }
  function sharpDir(t) {
    const a = 0.9 - t * 0.7;
    return new Vector3(Math.sin(a) * 0.55, 0.82, Math.cos(a) * 0.45).normalize();
  }
  let flightPathCache = null;

  // ---- particles
  function emit(n, at, fn) {
    for (let i = 0; i < n && parts.length < MAXP; i++) parts.push(Object.assign({ x: at.x, y: at.y, z: at.z, age: 0 }, fn(i)));
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rgb = h => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  function randUnit() { const u = rnd(-1, 1), a = rnd(0, Math.PI * 2), s = Math.sqrt(1 - u * u); return new Vector3(s * Math.cos(a), s * Math.sin(a), u); }
  function stepParticles(dt) {
    let n = 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.age += dt;
      if (p.age >= p.life) { parts.splice(i, 1); continue; }
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vy = p.vy * k - p.grav * dt; p.vz *= k;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    }
    for (const p of parts) {
      const f = 1 - p.age / p.life;
      pPos[n * 3] = p.x; pPos[n * 3 + 1] = p.y; pPos[n * 3 + 2] = p.z;
      pCol[n * 3] = p.c[0]; pCol[n * 3 + 1] = p.c[1]; pCol[n * 3 + 2] = p.c[2];
      pSize[n] = p.size * (0.4 + 0.6 * f); pAlpha[n] = Math.min(1, f * 1.6);
      n++;
    }
    pGeo.setDrawRange(0, n);
    pGeo.attributes.position.needsUpdate = pGeo.attributes.pcolor.needsUpdate = pGeo.attributes.psize.needsUpdate = pGeo.attributes.palpha.needsUpdate = true;
  }
  function sparks(tip, dir) {
    const side = new Vector3().crossVectors(dir, new Vector3(0, 0, 1)).normalize();
    const cols = [rgb(0xffb347), rgb(0xffd27a), rgb(C.ember), rgb(C.hot)];
    emit(12, tip, () => {
      const v = side.clone().multiplyScalar(Math.random() < 0.5 ? -1 : 1).addScaledVector(dir, rnd(-0.6, 0.2)).add(randUnit().multiplyScalar(0.5)).normalize().multiplyScalar(rnd(180, 520));
      return { vx: v.x, vy: v.y + 90, vz: v.z, life: rnd(0.25, 0.6), size: rnd(4, 9), drag: 2.6, grav: 900, c: cols[(Math.random() * cols.length) | 0] };
    });
  }
  function burst(at, normal) {
    const cols = [rgb(C.gold), rgb(C.coral), rgb(C.mint), rgb(C.bone), rgb(C.hot), rgb(0x6fe3ff)];
    const big = mode === 'wide' ? 1 : 0.6;
    emit(240, at, () => {
      const v = normal.clone().multiplyScalar(rnd(0.15, 1.1)).add(randUnit()).normalize().multiplyScalar(rnd(140, 640) * big);
      return { vx: v.x, vy: v.y + 60, vz: v.z, life: rnd(0.6, 1.35), size: rnd(6, 15) * (0.6 + 0.4 * big), drag: 2.0, grav: 640, c: cols[(Math.random() * cols.length) | 0] };
    });
    emit(60, at, () => {
      const v = randUnit().multiplyScalar(rnd(40, 160) * big);
      return { vx: v.x, vy: v.y, vz: v.z, life: rnd(1.0, 1.8), size: rnd(2, 4), drag: 1.2, grav: 60, c: rgb(C.hot) };
    });
  }

  // ---- the trail ribbon
  function drawTrail(alphaAll) {
    const n = trail.pts.length;
    const camPos = camera.position;
    const g = rgb(C.gold), m = rgb(C.mint);
    for (let i = 0; i < TN; i++) {
      const p = trail.pts[Math.min(i, n - 1)] || new Vector3();
      const pn = trail.pts[Math.min(i + 1, n - 1)] || p;
      const pp = trail.pts[Math.max(i - 1, 0)] || p;
      const dir = tmpV.copy(pp).sub(pn); if (dir.lengthSq() < 1e-6) dir.set(1, 0, 0);
      const perp = tmpV2.crossVectors(dir, new Vector3().copy(camPos).sub(p)).normalize();
      const f = i / (TN - 1);
      const wdt = (mode === "wide" ? 6 : 3.5) * (1 - f) * (i < n ? 1 : 0);
      for (let s = 0; s < 2; s++) {
        const k = (i * 2 + s) * 3, sg = s ? 1 : -1;
        tPos[k] = p.x + perp.x * wdt * sg; tPos[k + 1] = p.y + perp.y * wdt * sg; tPos[k + 2] = p.z + perp.z * wdt * sg;
        tCol[k] = g[0] + (m[0] - g[0]) * f; tCol[k + 1] = g[1] + (m[1] - g[1]) * f; tCol[k + 2] = g[2] + (m[2] - g[2]) * f;
        tA[i * 2 + s] = (i < n ? Math.pow(1 - f, 1.2) * 0.9 : 0) * alphaAll;
      }
    }
    trail.geo.attributes.position.needsUpdate = trail.geo.attributes.tcolor.needsUpdate = trail.geo.attributes.talpha.needsUpdate = true;
  }

  // ---- easing
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const seg = (t, a, b) => clamp01((t - a) / (b - a));
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const backOut = t => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

  // ---- the frame at time t
  let hitDone = false, hitLocalTip = null, hitLocalDir = null, lastSpark = 0, shakeT = -1;
  function frame(t, dt) {
    const tl = TL[mode];
    const fr = faceRot();
    // target: pops in, then answers the hit with a push and a sway
    const pop = backOut(seg(t, tl.pop, tl.pop + 0.6));
    target.position.copy(tCentre);
    target.rotation.set(fr.x, fr.y + (1 - pop) * 0.9, 0);
    target.scale.setScalar(R * Math.max(0.001, pop));
    const th = t - tl.fly[1];
    if (th > 0) {
      const sway = Math.exp(-3.6 * th);
      target.rotation.y += 0.24 * sway * Math.cos(th * 15);
      target.rotation.x += 0.05 * sway * Math.sin(th * 13);
      target.position.z -= 22 * Math.exp(-5 * th) * Math.cos(th * 14);
    }
    target.updateMatrixWorld(true);

    // reticle: closes on the centre while aiming, gone at the hit
    const ra = seg(t, tl.aim[0], tl.aim[1]);
    const rs = 1.7 - easeInOut(ra) * 1.5;
    reticle.scale.setScalar(rs); reticle.rotation.z = ra * 1.6;
    retMat.opacity = t < tl.aim[0] ? 0 : t < tl.fly[1] ? Math.min(1, ra * 3) * 0.95 : Math.max(0, 0.95 - (t - tl.fly[1]) * 6);

    // the arrow
    const fp = flightPathCache || (flightPathCache = flightPath());
    arrow.visible = t >= tl.show;
    let tip = new Vector3(), dir = new Vector3(), roll = 0;
    headMat.emissiveIntensity = 0; tipGlow.material.opacity = 0; aimMat.opacity = 0;
    // after the release the string snaps forward and shivers out
    if (hasBow && t >= tl.fly[0]) { const r = t - tl.fly[0]; poseBow(fp.aim, -0.06 * Math.exp(-r * 8) * Math.cos(r * 55), pop); }
    if (t < tl.fly[0]) {
      const show = easeOut(seg(t, tl.show, tl.show + 0.45));
      arrow.scale.setScalar(L * Math.max(0.001, show));
      if (tl.sharp) {
        const s = seg(t, tl.sharp[0], tl.sharp[1]);
        const a = seg(t, tl.aim[0], tl.aim[1]);
        const d0 = sharpDir(s);
        if (hasBow) {
          // sharpened in front of the bow, then laid on the string (first half of the aim) and drawn (second half)
          const k = easeInOut(clamp01(a / 0.45));
          const dr = DRAW * easeInOut(clamp01((a - 0.45) / 0.55));
          const nock = poseBow(fp.aim, dr, pop);
          const sharpTip = bowPoint(0.32, 0.42, 0.3, fp.aim).addScaledVector(d0, L * 0.5);
          sharpTip.y += Math.sin(t * 2.2) * 4 * (1 - k);
          dir.copy(d0).lerp(fp.aim, k).normalize();
          tip.copy(sharpTip).lerp(tmpV2.copy(nock).addScaledVector(fp.aim, L), k);
          if (a > 0.8) tip.y += Math.sin(t * 70) * 2.2 * (a - 0.8);
          roll = t * 1.2 * (1 - k);
        } else {
          dir.copy(d0).lerp(fp.aim, easeInOut(a)).normalize();
          roll = t * 1.2;
          // the draw: pulled back along the aim, a small tremble at full draw
          const pull = easeInOut(a) * 26;
          tip.copy(origin).addScaledVector(dir, L * 0.5 - pull);
          if (a > 0.6) tip.y += Math.sin(t * 70) * 0.7 * (a - 0.6);
          tip.y += Math.sin(t * 2.2) * 4 * (1 - a);
        }
        // the strokes on the stone: three bursts of sparks, the head glowing hot
        const strokes = [[0.62, 0.9], [1.0, 1.28], [1.38, 1.66]];
        const on = strokes.some(([x, y]) => t >= x && t <= y);
        if (on && t - lastSpark > 0.016) { sparks(tip, dir); lastSpark = t; }
        const heat = strokes.reduce((m, [x, y]) => Math.max(m, t >= x ? Math.min(1, (t - x) * 8) * (t > y ? Math.exp(-(t - y) * 5) : 1) : 0), 0);
        headMat.emissiveIntensity = heat * 1.6;
        tipGlow.material.opacity = heat * 0.9;
        aimMat.opacity = Math.min(1, a * 2.5) * 0.4;
      } else {
        dir.copy(fp.aim);
        tip.copy(fp.p0);
      }
      poseArrow(tip, dir, roll);
      tipOf(tmpV); tipGlow.position.copy(tmpV);
      const ap = aimGeo.attributes.position.array;
      ap[0] = tmpV.x; ap[1] = tmpV.y; ap[2] = tmpV.z;
      const ctr = new Vector3(0, 0, faceZ).applyMatrix4(target.matrixWorld);
      ap[3] = ctr.x; ap[4] = ctr.y; ap[5] = ctr.z;
      aimGeo.attributes.position.needsUpdate = true; aimLine.computeLineDistances();
      trail.pts.length = 0;
    } else if (t < tl.fly[1]) {
      arrow.scale.setScalar(L);
      const f = Math.pow(seg(t, tl.fly[0], tl.fly[1]), 1.12);
      bez(tip, fp.p0, fp.p1, fp.p2, fp.p3, f);
      const tip2 = bez(new Vector3(), fp.p0, fp.p1, fp.p2, fp.p3, Math.min(1, f + 0.01));
      dir.copy(tip2).sub(tip); if (dir.lengthSq() < 1e-6) dir.copy(fp.p3).sub(fp.p2); dir.normalize();
      roll = f * Math.PI * 4;
      poseArrow(tip, dir, roll);
      trail.pts.unshift(arrow.position.clone());
      if (trail.pts.length > TN) trail.pts.length = TN;
      aimMat.opacity = Math.max(0, 0.55 - f * 4);
    } else {
      arrow.scale.setScalar(L);
      if (!hitDone) {
        hitDone = true;
        const lastDir = fp.p3.clone().sub(fp.p2).normalize();
        const tipW = fp.p3.clone().addScaledVector(lastDir, L * 0.08);
        const inv = target.matrixWorld.clone().invert();
        // the target has already started to sway this frame: store the arrow in the target's resting frame
        target.rotation.set(fr.x, fr.y, 0); target.position.copy(tCentre); target.scale.setScalar(R); target.updateMatrixWorld(true);
        inv.copy(target.matrixWorld).invert();
        hitLocalTip = tipW.clone().applyMatrix4(inv);
        hitLocalDir = lastDir.clone().applyQuaternion(target.quaternion.clone().invert());
        frame(t, 0); // redo this frame with the arrow stored
        burst(fp.p3, fp.normal);
        shakeT = t;
        return;
      }
      // stuck in the target, moving with it, the tail shaking out
      tip.copy(hitLocalTip).applyMatrix4(target.matrixWorld);
      dir.copy(hitLocalDir).applyQuaternion(target.quaternion);
      const w = Math.exp(-5.5 * th) * Math.sin(th * 2 * Math.PI * 8.5) * 0.1;
      const ax = tmpV2.crossVectors(dir, new Vector3(0, 0, 1)).normalize();
      dir.applyAxisAngle(ax, w).normalize();
      poseArrow(tip, dir, Math.PI * 4);
      // the trail fades out where it stopped
      drawTrailFade = Math.max(0, 1 - th * 3);
    }
    if (t < tl.fly[1]) drawTrailFade = 1;
    drawTrail(t >= tl.fly[0] ? drawTrailFade : 0);

    // the light of the hit
    if (th > 0) {
      glow.position.copy(fp.p3).addScaledVector(fp.normal, 4);
      const g = Math.exp(-6 * th);
      glow.material.opacity = g;
      glow.scale.setScalar(R * (0.8 + th * 5) * (mode === 'wide' ? 1.4 : 1.1));
      flash.position.copy(fp.p3).addScaledVector(fp.normal, R * 0.8);
      flash.intensity = 6 * g;
      shock.forEach((m, i) => {
        const k = seg(th, i * 0.09, i * 0.09 + 0.75);
        m.scale.setScalar(0.25 + easeOut(k) * (2.1 + i * 0.5));
        m.material.opacity = k > 0 && k < 1 ? (1 - k) * 0.95 : 0;
      });
    } else { glow.material.opacity = 0; flash.intensity = 0; shock.forEach(m => { m.material.opacity = 0; }); }

    // the camera feels the hit
    if (shakeT >= 0 && t - shakeT < 0.45) {
      const s = (1 - (t - shakeT) / 0.45) * (mode === 'wide' ? 5 : 3);
      camera.position.set((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, D);
    } else camera.position.set(0, 0, D);

    stepParticles(dt);
  }
  let drawTrailFade = 1;

  // the finished shot, for reduced motion and after the play
  function rest() {
    const tl = TL[mode];
    flightPathCache = flightPath();
    const t = tl.fly[1] + 3;
    hitDone = false; parts.length = 0; trail.pts.length = 0; shakeT = -1;
    frame(tl.fly[1] + 0.0001, 0);
    frame(t, 0);
    parts.length = 0; stepParticles(0);
    glow.material.opacity = 0; flash.intensity = 0;
    camera.position.set(0, 0, D);
    renderer.render(scene, camera);
  }

  function reset() { flightPathCache = null; hitDone = false; parts.length = 0; trail.pts.length = 0; shakeT = -1; lastSpark = 0; }

  layout();
  window.__shotDbg = () => ({ W, H, R, L, mode, D });
  let phase = 'wait', held = false, t0 = 0, last = 0;
  const relayout = () => {
    layout(); flightPathCache = null;
    if (phase === 'done') rest();
    else if (phase === 'wait') { frame(0, 0); renderer.render(scene, camera); }
  };
  const ro = new ResizeObserver(relayout);
  ro.observe(host);
  // the margins come from the headline's width: measure again once the web font has replaced the fallback
  // (the stage keeps its size when the font swaps, so the observer above would not notice)
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(relayout);

  if (reduce) { phase = 'done'; rest(); return; }

  // before the play: nothing drawn (the target pops in with the hero)
  frame(0, 0); renderer.render(scene, camera);
  const start = () => {
    if (held || phase !== 'wait') return;
    reset(); phase = 'play'; t0 = performance.now(); last = t0;
    requestAnimationFrame(tick);
  };
  function tick(now) {
    if (phase !== 'play') return;
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    frame(t, dt);
    renderer.render(scene, camera);
    if (t < TL[mode].end || parts.length) requestAnimationFrame(tick);
    else { phase = 'done'; rest(); }
  }
  // a test can hold the clock: window.__shotAt(seconds) draws that moment
  window.__shotAt = s => {
    held = true; phase = 'held'; reset();
    let t = 0; const dt = 1 / 60;
    while (t < s) { frame(t, dt); t += dt; }
    camera.position.set(0, 0, D);
    renderer.render(scene, camera);
  };
  const begin = () => setTimeout(start, Math.max(0, 650 - performance.now()));
  if (document.visibilityState === 'visible') begin();
  else document.addEventListener('visibilitychange', function v() { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', v); begin(); } });
}

function addAlongX(group, mesh, x) { mesh.rotation.z = -Math.PI / 2; mesh.position.x = x; group.add(mesh); }

function strawTexture() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 128;
  const g = c.getContext('2d');
  for (let y = 0; y < 128; y += 2) {
    const v = 190 + Math.round(Math.sin(y * 0.9) * 18 + (Math.random() - 0.5) * 30);
    g.fillStyle = `rgb(${v},${Math.round(v * 0.86)},${Math.round(v * 0.58)})`; g.fillRect(0, y, 8, 2);
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1, 1);
  return t;
}
function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.85)'); r.addColorStop(0.6, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}
