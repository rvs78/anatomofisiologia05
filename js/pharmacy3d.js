// Escena 3D de la farmàcia (spec REQ-20). La càmera és darrere el taulell, a l'alçada dels ulls del tècnic:
// es veu el taulell en primer pla, el pacient a l'altra banda i la zona pública (porta, expositors, creu verda).
// Sense WebGL → il·lustració fixa amb el retrat superposat (mateixa API).
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { reduced } from './fx.js';
import { buildCharacter, avatarURL } from './characters.js';

const BOX_COLORS = [0x2a5caa, 0x1f8a4c, 0xf2b42c, 0xc0392b, 0x0b7a83, 0x6b3fa0, 0xffffff, 0xe07fa0, 0x9c3d10, 0x8fce8a];

function webgl() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch { return false; }
}

export function createPharmacy(host) {
  if (!webgl() || /[?&]no3d/.test(location.search)) return fallback(host);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' }); } catch { return fallback(host); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.classList.add('three'); host.append(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf1e4cc);
  scene.fog = new THREE.Fog(0xf1e4cc, 14, 26);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 1.55, 2.6); const look = new THREE.Vector3(0, 1.42, -2);

  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xc9b9a0, 0.55));
  const sun = new THREE.DirectionalLight(0xfff1dc, 1.4); sun.position.set(-3, 5, 2); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -6; sun.shadow.camera.right = 6; sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
  scene.add(sun);

  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.02, ...o });
  const box = (w, h, d, m, x, y, z, parent = scene) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };

  // sala
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), mat(0xc9a77c, { roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  for (let i = -9; i <= 9; i += 1.2) box(0.02, 0.002, 20, mat(0xc9b591), i, 0.001, 0);
  box(14, 4, 0.2, mat(0xf6e7cc), 0, 2, -6.2);                    // paret del fons
  box(0.2, 4, 12, mat(0xe9d6b6), -6, 2, -1);                     // paret esquerra
  box(0.2, 4, 12, mat(0xe9d6b6), 6, 2, -1);                      // paret dreta
  box(14, 0.12, 12, mat(0xffffff, { roughness: 0.9 }), 0, 4, -1); // sostre
  // porta corredissa de vidre i aparador
  const glass = mat(0xbfe3ea, { transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1 });
  const doorL = box(1.1, 2.4, 0.05, glass, -2.6, 1.2, -6.05), doorR = box(1.1, 2.4, 0.05, glass, -1.5, 1.2, -6.05);
  box(2.4, 0.12, 0.12, mat(0x8a8f98, { metalness: 0.6, roughness: 0.3 }), -2.05, 2.44, -6.05);
  box(3.2, 2.0, 0.05, glass, 2.6, 1.6, -6.05);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(10, 3), new THREE.MeshBasicMaterial({ color: 0xa8d0e6 })); street.position.set(0, 1.6, -6.4); scene.add(street);
  // creu verda (lleds)
  const cross = new THREE.Group(); const led = new THREE.MeshStandardMaterial({ color: 0x1f8a4c, emissive: 0x1fbf5c, emissiveIntensity: 1.2 });
  box(0.5, 0.16, 0.06, led, 0, 0, 0, cross); box(0.16, 0.5, 0.06, led, 0, 0, 0, cross);
  cross.position.set(0.9, 3.1, -6.05); scene.add(cross);
  const crossLight = new THREE.PointLight(0x2fe07a, 0.6, 3); crossLight.position.set(0.9, 3.1, -5.7); scene.add(crossLight);
  // rètol i llums
  const signCanvas = document.createElement('canvas'); signCanvas.width = 1024; signCanvas.height = 160;
  const sc = signCanvas.getContext('2d'); sc.fillStyle = '#1f8a4c'; sc.fillRect(0, 0, 1024, 160);
  sc.fillStyle = '#ffffff'; sc.font = '900 96px "Big Shoulders Display", Arial Narrow, sans-serif'; sc.textAlign = 'center'; sc.textBaseline = 'middle'; sc.fillText('FARMÀCIA DE GUÀRDIA', 512, 86);
  const signTex = new THREE.CanvasTexture(signCanvas); signTex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), new THREE.MeshBasicMaterial({ map: signTex })); sign.position.set(-2.0, 3.25, -6.08); scene.add(sign);
  for (const x of [-3, 0, 3]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.4), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4dd, emissiveIntensity: 1 })); l.position.set(x, 3.93, -2.5); scene.add(l); }
  box(13.8, 1.1, 0.05, mat(0xe6f1ea), 0, 0.55, -6.08);           // sòcol verd clar
  // expositors amb capses
  const shelfMat = mat(0xffffff, { roughness: 0.4 }), rnd = (() => { let s = 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();
  const shelf = (x, z, ry) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    box(1.8, 2.2, 0.4, mat(0xe9e2d4), 0, 1.1, -0.15, g);
    for (let r = 0; r < 4; r++) {
      box(1.8, 0.04, 0.45, shelfMat, 0, 0.35 + r * 0.5, 0.05, g);
      let cx = -0.82;
      while (cx < 0.8) {
        const w = 0.12 + rnd() * 0.16, h = 0.18 + rnd() * 0.22;
        box(w, h, 0.18 + rnd() * 0.1, mat(BOX_COLORS[Math.floor(rnd() * BOX_COLORS.length)], { roughness: 0.5 }), cx + w / 2, 0.37 + r * 0.5 + h / 2, 0.05, g);
        cx += w + 0.02;
      }
    }
  };
  shelf(-4.9, -3.4, Math.PI / 2); shelf(-4.9, -1.4, Math.PI / 2); shelf(4.9, -3.4, -Math.PI / 2); shelf(4.9, -1.4, -Math.PI / 2); shelf(3.0, -5.8, 0);
  // planta
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 24), mat(0x9c3d10)); pot.position.set(-4.2, 0.2, -5.4); scene.add(pot);
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), mat(0x3f8f4f, { flatShading: true })); leaves.position.set(-4.2, 0.85, -5.4); scene.add(leaves);

  // taulell en primer pla (costat del tècnic)
  const wood = mat(0x9b6a43, { roughness: 0.55 }), top = mat(0x2f7d55, { roughness: 0.35 });
  box(4.4, 1.08, 0.7, wood, 0, 0.54, 0.7); box(4.6, 0.06, 0.82, top, 0, 1.11, 0.7); box(4.6, 0.02, 0.84, mat(0xf2b42c), 0, 1.08, 0.7);
  box(0.42, 0.3, 0.05, mat(0x222831, { roughness: 0.3, metalness: 0.4 }), 1.35, 1.32, 0.75).rotation.y = -0.35; // pantalla
  box(0.08, 0.2, 0.08, mat(0x8a8f98, { metalness: 0.6 }), 1.35, 1.18, 0.78);
  const basket = new THREE.Group(); basket.position.set(-1.25, 1.14, 0.62); scene.add(basket);
  for (let i = 0; i < 6; i++) box(0.1, 0.16, 0.06, mat(BOX_COLORS[i]), -0.16 + (i % 3) * 0.13, 0.08, (i > 2 ? 0.07 : -0.03), basket);

  // pacient: personatge 3D a l'altra banda del taulell (js/characters.js)
  const patient = new THREE.Group(); scene.add(patient);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.45, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -1.63, 0); patient.add(shadow);
  // cames i peus (es veuen quan entra per la porta)
  const legs = new THREE.Group(); patient.add(legs);
  const trousers = mat(0x34344a);
  for (const sx of [-1, 1]) { box(0.16, 0.9, 0.18, trousers, sx * 0.1, -1.15, 0, legs); box(0.16, 0.08, 0.26, mat(0x222222), sx * 0.1, -1.6, 0.04, legs); }
  let body = null;
  const HOME = new THREE.Vector3(0, 1.64, -0.5), OUT = new THREE.Vector3(-2.2, 1.64, -5.4);
  patient.position.copy(OUT); patient.visible = false;

  let anim = null, speaking = false, t0 = performance.now(), raf = 0, alive = true;
  const tween = (to, ms) => new Promise(res => {
    const from = patient.position.clone(), s = performance.now(), dur = reduced() ? 1 : ms;
    anim = { from, to, s, dur, res };
  });
  const resize = () => {
    const w = host.clientWidth || 600, h = host.clientHeight || 400;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < 1.1 ? 46 : 38; camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  const loop = now => {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    const t = (now - t0) / 1000;
    if (anim) {
      const k = Math.min(1, (now - anim.s) / anim.dur), e = 1 - Math.pow(1 - k, 3);
      patient.position.lerpVectors(anim.from, anim.to, e);
      patient.position.y = anim.to.y + Math.abs(Math.sin(k * Math.PI * 5)) * 0.05 * (1 - k);
      if (k >= 1) { const r = anim.res; anim = null; r(); }
    } else if (patient.visible && !reduced()) {
      patient.position.y = HOME.y + Math.sin(t * 1.6) * 0.008;
      patient.rotation.z = Math.sin(t * 0.9) * 0.008;
    }
    if (body) {
      const { mouth, head } = body.userData;
      mouth.scale.y = speaking ? 0.25 + Math.abs(Math.sin(t * 11)) * 0.55 : 0.25;
      if (!reduced()) { head.rotation.y = Math.sin(t * 0.6) * 0.12; head.rotation.x = speaking ? Math.sin(t * 2.2) * 0.04 : 0; }
    }
    if (!reduced()) { cross.rotation.y = Math.sin(t * 0.7) * 0.5; led.emissiveIntensity = 1 + Math.sin(t * 3) * 0.25; }
    camera.position.x = reduced() ? 0 : Math.sin(t * 0.25) * 0.05;
    camera.lookAt(look);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  return {
    three: true,
    async enter(look) {
      if (body) { patient.remove(body); body.traverse(o => { o.geometry?.dispose?.(); }); }
      body = buildCharacter(look); patient.add(body);
      legs.children.forEach(l => { if (l.material !== undefined && l.geometry.parameters.height === 0.9) l.material = trousers; });
      patient.visible = true; patient.position.copy(OUT);
      doorL.position.x = -3.2; doorR.position.x = -0.9;
      await tween(HOME, 1700);
      doorL.position.x = -2.6; doorR.position.x = -1.5;
    },
    async leave() { if (!patient.visible) return; await tween(OUT, 1200); patient.visible = false; },
    speaking(on) { speaking = on; },
    dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); pmrem.dispose(); host.classList.remove('three'); host.innerHTML = ''; },
  };
}

function fallback(host) {
  host.classList.add('flat');
  host.innerHTML = `<img class="bg" src="./assets/img/farmacia.webp" alt=""><img class="who" alt="">`;
  const who = host.querySelector('.who');
  return {
    three: false,
    async enter(look) { who.src = avatarURL(look); who.classList.add('in'); },
    async leave() { who.classList.remove('in'); },
    speaking(on) { who.classList.toggle('talk', on); },
    dispose() { host.innerHTML = ''; host.classList.remove('flat'); },
  };
}
