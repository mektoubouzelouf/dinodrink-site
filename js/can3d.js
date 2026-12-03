/* DinoDrink : canettes en vraie 3D (Three.js r170, fichiers locaux).
   - [data-can3d] : une canette qu'on fait tourner (section humeurs, recette, page produit)
   - [data-hero3d] : les trois canettes du hero, qui montent et tournent au survol
   L'image webp reste en repli tant que le modèle n'est pas prêt, ou sans WebGL. */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three/addons/libs/meshopt_decoder.module.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEG = Math.PI / 180, TAU = Math.PI * 2;
const ease = t => 1 - Math.pow(1 - t, 3);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

/* ---------- chargements partagés ---------- */
let gltfP;
const loadModel = () => gltfP ||= import('../assets/3d/canette.glb.js').then(({ default: b64 }) => {
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bin.buffer, '');
});
const texCache = new Map();
const loadTex = (h) => {
  if (!texCache.has(h)) texCache.set(h, new THREE.TextureLoader().loadAsync(`assets/3d/etiquette_${h}.webp`).then(t => {
    t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }));
  return texCache.get(h);
};

/* ---------- éclairage : bandes lumineuses, comme les area lights du rendu Blender ---------- */
function envScene(mode) {
  const sc = new THREE.Scene();
  const jour = mode === 'jour';
  const g = new THREE.SphereGeometry(20, 32, 16), cols = [];
  const top = new THREE.Color(jour ? 0x7fb3e6 : 0x2a2420), mid = new THREE.Color(jour ? 0xe6eef2 : 0x241f1a), bot = new THREE.Color(jour ? 0x4f8a2e : 0x1c1814);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 20; const c = y > 0 ? mid.clone().lerp(top, y) : mid.clone().lerp(bot, -y); cols.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const strip = (w, h, x, y, z, k, col = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
  };
  strip(0.5, 9, -3.2, 0.5, 6, jour ? 5 : 7);            // ligne spéculaire avant gauche
  strip(2.6, 8, -6, 1, 3.5, jour ? 2.6 : 2.2, 0xffdcb0);  // clé douce chaude
  strip(0.9, 9, -6.5, 0, -3, 5);                        // contre-jour gauche
  strip(0.9, 9, 6.5, 0, -3, 4.5, 0xffd2a0);             // contre-jour droit
  strip(2.2, 8, 6.5, 0, 3, jour ? 1 : 1.4, 0xcfe8d0);   // débouché vert
  strip(6, 3, 0, 8, 0, jour ? 3 : 2.2);                 // plafond (couvercle)
  return sc;
}
function lights(s, mode) {
  const jour = mode === 'jour';
  const key = new THREE.DirectionalLight(0xffe2bc, jour ? 2 : 1.7); key.position.set(-4, 3, 5); s.add(key);
  const fill = new THREE.DirectionalLight(jour ? 0xd8ecff : 0xbfe6c8, 0.6); fill.position.set(5, 1, 3); s.add(fill);
  const rimL = new THREE.DirectionalLight(0xffffff, 2.4); rimL.position.set(-5, 2, -4); s.add(rimL);
  const rimR = new THREE.DirectionalLight(0xffd7a8, 2.0); rimR.position.set(5, 3, -4); s.add(rimR);
  s.add(new THREE.HemisphereLight(jour ? 0xdcefff : 0xfff4e0, jour ? 0x3f6a24 : 0x3b2a1a, 0.25));
}
function makeRenderer(canvas, mode) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0;
  const s = new THREE.Scene();
  s.environment = new THREE.PMREMGenerator(r).fromScene(envScene(mode), 0.02).texture;
  s.environmentIntensity = 0.9;
  lights(s, mode);
  return [r, s];
}

/* ---------- gouttes d'eau : deux passes ----------
   1. assombrit et sature l'étiquette sous la goutte, surtout sur les bords (comme la réfraction Cycles)
   2. ajoute seulement les reflets (le studio et les lampes), en additif */
const dropShade = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying vec3 vV;
    void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vV;
    void main(){ float f = 1. - clamp(abs(dot(normalize(vN), normalize(vV))), 0., 1.);
      float rim = pow(f, 1.6);
      float under = smoothstep(.1, -.6, normalize(vN).y) * .25;
      vec3 c = mix(vec3(1.0), vec3(.5, .44, .44), clamp(pow(rim, 1.4) + under, 0., 1.));
      gl_FragColor = vec4(c, 1.); }`,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  depthWrite: false, transparent: true
});
const dropSpec = new THREE.MeshPhysicalMaterial({
  color: 0x000000, metalness: 0, roughness: 0.03, ior: 1.33, specularIntensity: 1, envMapIntensity: 3.2,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
  blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  depthWrite: false, transparent: true
});
const alu = new THREE.MeshStandardMaterial({ color: 0xd4d6da, metalness: 1, roughness: 0.2 });

/* habille un clone du modèle ; renvoie le matériau d'étiquette (pour changer d'humeur) */
function dress(gltf, tex) {
  const can = gltf.scene.clone(true);
  const label = new THREE.MeshPhysicalMaterial({ map: tex, metalness: 0.3, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.05 });
  const extra = [];
  can.traverse(o => {
    if (!o.isMesh) return;
    const n = o.material.name;
    if (n === 'Etiquette') o.material = label;
    else if (n === 'Alu') o.material = alu;
    else if (n === 'Eau') {
      o.material = dropShade; o.renderOrder = 2;
      const sp = new THREE.Mesh(o.geometry, dropSpec); sp.renderOrder = 3;
      sp.position.copy(o.position); sp.quaternion.copy(o.quaternion); sp.scale.copy(o.scale);
      extra.push([o.parent, sp]);
    }
  });
  extra.forEach(([p, m]) => p.add(m));
  return { can, label };
}

/* =================== une canette qu'on fait tourner =================== */
class CanViewer {
  constructor(el) {
    this.el = el;
    this.h = el.dataset.h || 'colere';
    this.tilt = (+el.dataset.tilt || 0) * DEG;
    this.yaw = (+el.dataset.yaw || 0) * DEG;
    this.elev = (+el.dataset.elev || 6) * DEG;
    this.auto = el.dataset.auto !== 'off' && !reduce;
    this.vel = 0; this.drag = null; this.spd = 0; this.spin = null; this.visible = false; this.last = 0;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    el.appendChild(canvas);
    [this.renderer, this.scene] = makeRenderer(canvas, el.dataset.env || 'studio');
    this.cam = new THREE.PerspectiveCamera(20, 1, 0.1, 100);
    this.pivot = new THREE.Group(); this.spinner = new THREE.Group();
    this.pivot.add(this.spinner); this.scene.add(this.pivot);
    this.pivot.rotation.z = -this.tilt;
    this.bind(canvas);
    new ResizeObserver(() => this.resize()).observe(el);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.loop(); }, { rootMargin: '120px' }).observe(el);
  }
  async init() {
    const [gltf, tex] = await Promise.all([loadModel(), loadTex(this.h)]);
    const { can, label } = dress(gltf, tex);
    this.label = label; this.spinner.add(can);
    this.resize(); this.el.classList.add('is-3d'); this.loop();
  }
  bind(c) {
    c.addEventListener('pointerdown', e => { this.drag = { x: e.clientX, t: performance.now() }; c.setPointerCapture(e.pointerId); this.vel = 0; this.spin = null; this.el.classList.add('grab'); });
    c.addEventListener('pointermove', e => {
      if (!this.drag) return;
      const dx = e.clientX - this.drag.x, now = performance.now(), dt = Math.max(1, now - this.drag.t);
      this.yaw += dx * 0.012; this.vel = dx * 0.012 / dt * 16;
      this.drag = { x: e.clientX, t: now }; this.spd = 0; this.loop();
    });
    const end = () => { this.drag = null; this.el.classList.remove('grab'); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  }
  resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.cam.aspect = w / h;
    const H = 3.75 * Math.cos(this.tilt) + 1.6 * Math.abs(Math.sin(this.tilt)) + 0.5;
    const W = 1.6 * Math.cos(this.tilt) + 3.75 * Math.abs(Math.sin(this.tilt)) + 0.4;
    const fov = this.cam.fov * DEG;
    const d = Math.max(H / 2 / Math.tan(fov / 2), W / 2 / Math.tan(fov / 2) / this.cam.aspect);
    this.cam.position.set(0, Math.sin(this.elev) * d, Math.cos(this.elev) * d);
    this.cam.lookAt(0, 0, 0); this.cam.updateProjectionMatrix(); this.loop();
  }
  /* full : un tour complet qui finit pile sur yawDeg (0 = la face de la canette) */
  turnTo(yawDeg, tiltDeg, full) {
    const from = this.yaw, base = yawDeg * DEG;
    let to;
    if (full) { to = base + Math.ceil((from - base) / TAU) * TAU; if (to - from < TAU * 0.75) to += TAU; }
    else to = base + Math.round((from - base) / TAU) * TAU;
    const fromTilt = this.pivot.rotation.z, toTilt = tiltDeg == null ? fromTilt : -tiltDeg * DEG;
    if (reduce) { this.yaw = to; this.pivot.rotation.z = toTilt; return this.loop(); }
    this.spin = { from, to, fromTilt, toTilt, t0: performance.now(), dur: full ? 1000 : 650, full };
    this.vel = 0; this.loop();
  }
  async setHumeur(h, spin = true) {
    if (h === this.h && this.label) return; this.h = h;
    const t = await loadTex(h);
    if (this.h !== h || !this.label) return;
    if (spin && !reduce) { this.turnTo(0, null, true); setTimeout(() => { if (this.h === h) { this.label.map = t; this.label.needsUpdate = true; } }, 300); }
    else { this.label.map = t; this.label.needsUpdate = true; this.loop(); }
  }
  loop() { if (this.raf || !this.visible) return; this.raf = requestAnimationFrame(t => { this.raf = 0; this.frame(t); }); }
  frame(t) {
    const dt = Math.min(0.05, (t - (this.last || t)) / 1000); this.last = t;
    const AUTO = 0.21; // rad/s, rotation automatique
    let moving = false;
    if (this.spin) {
      /* tour complet : ease-out qui se termine à la vitesse de la rotation auto, pour enchaîner sans arrêt */
      const S = this.spin, k = Math.min(1, (performance.now() - S.t0) / S.dur);
      const span = S.to - S.from, v1 = this.auto && S.full ? Math.min(1, AUTO * S.dur / 1000 / span) : 0;
      const e = (1 - v1) * ease(k) + v1 * k;
      this.yaw = S.from + span * e;
      this.pivot.rotation.z = S.fromTilt + (S.toTilt - S.fromTilt) * ease(k);
      if (k >= 1) { this.spin = null; this.spd = S.full && this.auto ? AUTO : 0; }
      moving = true;
    } else if (!this.drag) {
      if (Math.abs(this.vel) > 0.0004) { this.yaw += this.vel; this.vel *= 0.93; moving = true; }
      if (this.auto) { this.spd = damp(this.spd, AUTO, 1.2, dt); this.yaw += this.spd * dt; moving = true; }
    }
    this.spinner.rotation.y = this.yaw;
    this.renderer.render(this.scene, this.cam);
    if (moving || this.drag || this.auto) this.loop();
  }
}

/* =================== plusieurs canettes dans une scène =================== 
   mode 'hero'  : survol = la canette monte, grossit et tourne (fiche produit gérée par app.js)
   mode 'line'  : la rangée des avis, chaque canette tourne avec le scroll, survol = elle grossit */
class MultiCans {
  constructor(el, mode) {
    this.el = el; this.mode = mode; this.visible = true; this.last = 0; this.scrollYaw = 0; this.scrollTarget = 0;
    this.slots = [...el.querySelectorAll('[data-hero-can],[data-line-can]')].map(a => ({
      a, h: a.dataset.h, tilt: (+a.dataset.tilt || 0) * DEG, yaw0: (+a.dataset.yaw || 0) * DEG,
      hover: 0, target: 0, yaw: (+a.dataset.yaw || 0) * DEG, z: +a.dataset.z || 0
    }));
    const canvas = this.canvas = document.createElement('canvas');
    canvas.className = mode === 'hero' ? 'hero-3d' : 'line-3d'; canvas.setAttribute('aria-hidden', 'true');
    el.appendChild(canvas);
    [this.renderer, this.scene] = makeRenderer(canvas, mode === 'hero' ? 'jour' : 'studio');
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -3000, 3000);
    this.cam.position.set(0, 0, 1000);
    if (mode === 'hero') {
      document.addEventListener('dd:herohover', e => {
        for (const s of this.slots) if (s.h === e.detail.h) s.target = e.detail.on ? 1 : 0;
        this.loop();
      });
    } else {
      for (const s of this.slots) {
        const on = () => { s.target = 1; this.loop(); }, off = () => { s.target = 0; this.loop(); };
        s.a.addEventListener('pointerenter', on); s.a.addEventListener('pointerleave', off);
        s.a.addEventListener('focus', on); s.a.addEventListener('blur', off);
      }
      const onScroll = () => {
        const r = el.getBoundingClientRect();
        this.scrollTarget = (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight * TAU * 0.85;
        this.loop();
      };
      addEventListener('scroll', onScroll, { passive: true }); onScroll(); this.scrollYaw = this.scrollTarget;
    }
    new ResizeObserver(() => this.layout()).observe(el);
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.loop(); }).observe(canvas);
  }
  async init() {
    const gltf = await loadModel();
    await Promise.all(this.slots.map(async s => {
      const { can } = dress(gltf, await loadTex(s.h));
      s.spin = new THREE.Group(); s.spin.add(can);
      s.tiltG = new THREE.Group(); s.tiltG.add(s.spin); s.tiltG.rotation.set((this.mode === 'hero' ? 9 : 6) * DEG, 0, -s.tilt);
      s.root = new THREE.Group(); s.root.add(s.tiltG); this.scene.add(s.root);
    }));
    this.layout(); this.el.classList.add('is-3d'); this.loop();
  }
  layout() {
    const box = this.canvas.getBoundingClientRect(), W = box.width, H = box.height; if (!W || !H) return;
    this.renderer.setSize(W, H, false);
    Object.assign(this.cam, { left: -W / 2, right: W / 2, top: H / 2, bottom: -H / 2 }); this.cam.updateProjectionMatrix();
    for (const s of this.slots) {
      const r = s.a.getBoundingClientRect();
      s.x = r.left + r.width / 2 - box.left - W / 2;
      s.y = H / 2 - (r.top + r.height / 2 - box.top);
      s.k = r.height / 3.75;
    }
    this.loop();
  }
  loop() { if (this.raf || !this.visible) return; this.raf = requestAnimationFrame(t => { this.raf = 0; this.frame(t); }); }
  frame(t) {
    const dt = Math.min(0.05, (t - (this.last || t)) / 1000); this.last = t;
    let moving = false;
    if (this.mode === 'line') {
      this.scrollYaw = reduce ? this.scrollTarget : damp(this.scrollYaw, this.scrollTarget, 7, dt);
      if (Math.abs(this.scrollYaw - this.scrollTarget) > 0.0005) moving = true;
    }
    for (const s of this.slots) {
      if (!s.root) continue;
      s.hover = reduce ? s.target : damp(s.hover, s.target, 9, dt);
      if (Math.abs(s.hover - s.target) > 0.002) moving = true;
      if (this.mode === 'hero') {
        if (s.target && !reduce) { s.yaw += dt * 2.2; moving = true; }
        else {
          const home = s.yaw0 + Math.round((s.yaw - s.yaw0) / TAU) * TAU;
          const ny = damp(s.yaw, home, 6, dt);
          if (Math.abs(ny - home) > 0.001) moving = true;
          s.yaw = ny;
        }
        s.root.position.set(s.x, s.y + s.k * 0.32 * s.hover, s.z + 400 * s.hover);
        s.root.scale.setScalar(s.k * (1 + 0.08 * s.hover));
        s.tiltG.rotation.z = -s.tilt * (1 - 0.6 * s.hover);
      } else {
        s.yaw = s.yaw0 + this.scrollYaw;
        s.root.position.set(s.x, s.y + s.k * 0.12 * s.hover, 500 * s.hover);
        s.root.scale.setScalar(s.k * (0.9 + 0.14 * s.hover));
      }
      s.spin.rotation.y = s.yaw;
    }
    this.renderer.render(this.scene, this.cam);
    if (moving) this.loop(); else this.last = 0;
  }
}

/* ---------- branchement ---------- */
const ok = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
const viewers = new Map();
if (ok) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || viewers.has(e.target)) return;
    const t = e.target, v = t.hasAttribute('data-hero3d') ? new MultiCans(t, 'hero') : t.hasAttribute('data-line3d') ? new MultiCans(t, 'line') : new CanViewer(t);
    viewers.set(e.target, v);
    v.init().catch(err => { console.warn('3D indisponible', err); e.target.classList.remove('is-3d'); });
  }), { rootMargin: '400px' });
  document.querySelectorAll('[data-can3d],[data-hero3d],[data-line3d]').forEach(el => io.observe(el));
}
const get = (sel) => { const el = document.querySelector(sel); return el && viewers.get(el); };
document.addEventListener('dd:humeur', e => { const { h, target, spin } = e.detail; const v = get(target); if (v) v.setHumeur(h, spin !== false); });
document.addEventListener('dd:vue', e => { const { yaw, tilt, target } = e.detail; const v = get(target); if (v) v.turnTo(yaw, tilt); });
