// Pacients en 3D (low-poly amable) i el seu avatar 2D per a la cua. Cada pacient es descriu amb `look`:
// { skin, hair, hairStyle: 'ponytail'|'short'|'bun'|'long'|'bald'|'curly', shirt, glasses, beard, grey, mark: 'redEye'|'sunburn'|'earHand'|… }
import * as THREE from 'three';

const SKINS = { light: 0xf3d2b8, medium: 0xd9a77f, tan: 0xc08a5f, dark: 0x8a5a3c };
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, ...o });

export function buildCharacter(look) {
  const g = new THREE.Group();
  const skinC = SKINS[look.skin] || SKINS.light, skin = mat(skinC, { roughness: 0.6 });
  const hairC = look.grey ? 0xcfcac4 : look.hair, hair = mat(hairC, { roughness: 0.9 });
  const shirt = mat(look.shirt, { roughness: 0.85 });
  const add = (geo, m, x, y, z, parent = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };

  // tors (des de la cintura) i espatlles
  const torso = add(new THREE.CylinderGeometry(0.27, 0.3, 0.75, 28), shirt, 0, -0.35, 0);
  torso.scale.z = 0.62;
  add(new THREE.SphereGeometry(0.27, 24, 16), shirt, 0, 0.02, 0).scale.set(1.08, 0.42, 0.66);
  if (look.mark === 'sunburn') { // samarreta de tirants: espatlles i escot vermells
    const burn = mat(0xe8826a, { roughness: 0.55 });
    add(new THREE.SphereGeometry(0.075, 16, 12), burn, -0.25, 0.04, 0.01).scale.set(1, 0.7, 1);
    add(new THREE.SphereGeometry(0.075, 16, 12), burn, 0.25, 0.04, 0.01).scale.set(1, 0.7, 1);
    add(new THREE.CircleGeometry(0.07, 24), burn, 0, -0.04, 0.17).scale.set(1.2, 0.55, 1);
  }
  // braços recolzats al taulell
  for (const s of [-1, 1]) {
    const arm = add(new THREE.CapsuleGeometry(0.07, 0.42, 6, 12), shirt, s * 0.31, -0.25, 0.08);
    arm.rotation.x = -0.55; arm.rotation.z = s * 0.12;
    add(new THREE.SphereGeometry(0.07, 14, 10), skin, s * 0.3, -0.5, 0.3);
  }
  // coll i cap
  add(new THREE.CylinderGeometry(0.075, 0.085, 0.14, 16), skin, 0, 0.12, 0);
  const head = new THREE.Group(); head.position.set(0, 0.36, 0); g.add(head);
  const skull = add(new THREE.SphereGeometry(0.2, 32, 24), skin, 0, 0, 0, head); skull.scale.set(0.92, 1.08, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.045, 12, 10), skin, s * 0.185, 0, -0.01, head).scale.set(0.5, 1, 0.8);
  // ulls
  const white = mat(0xffffff, { roughness: 0.3 }), red = mat(0xff9a9a, { roughness: 0.3 }), iris = mat(0x3b2a20, { roughness: 0.3 });
  for (const s of [-1, 1]) {
    const isRed = look.mark === 'redEye' && s === -1; // ull dret del pacient = a l'esquerra de la pantalla
    add(new THREE.SphereGeometry(0.032, 16, 12), isRed ? red : white, s * 0.07, 0.03, 0.165, head).scale.set(1, 0.85, 0.5);
    add(new THREE.SphereGeometry(0.016, 12, 10), iris, s * 0.07, 0.028, 0.18, head);
    const brow = add(new THREE.BoxGeometry(0.06, 0.012, 0.01), hair, s * 0.07, 0.085, 0.17, head);
    brow.rotation.z = s * (look.worried ? -0.25 : 0.08);
    if (isRed) add(new THREE.TorusGeometry(0.036, 0.006, 6, 18), mat(0xd9534f), s * 0.07, 0.03, 0.17, head);
  }
  add(new THREE.ConeGeometry(0.028, 0.07, 10), skin, 0, -0.01, 0.2, head).rotation.x = Math.PI / 2;
  const mouth = add(new THREE.SphereGeometry(0.035, 16, 8), mat(0x8c3b3b, { roughness: 0.5 }), 0, -0.085, 0.17, head);
  mouth.scale.set(1, 0.25, 0.4);
  if (look.glasses) {
    const fm = mat(0x2b2b33, { metalness: 0.4, roughness: 0.3 });
    for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.042, 0.006, 8, 24), fm, s * 0.07, 0.03, 0.19, head);
    add(new THREE.BoxGeometry(0.04, 0.006, 0.006), fm, 0, 0.035, 0.195, head);
  }
  if (look.beard) {
    const b = add(new THREE.SphereGeometry(0.17, 24, 16, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), hair, 0, -0.01, 0.02, head);
    b.scale.set(0.95, 1.05, 1);
  }
  // cabell
  const hs = look.hairStyle;
  if (hs !== 'bald') {
    const cap = add(new THREE.SphereGeometry(0.212, 32, 16, 0, Math.PI * 2, 0, Math.PI * (hs === 'short' ? 0.42 : 0.5)), hair, 0, 0.015, -0.01, head);
    cap.scale.set(0.97, 1.08, 1.02); cap.rotation.x = -0.42;
    if (hs === 'curly') for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; add(new THREE.SphereGeometry(0.06, 10, 8), hair, Math.cos(a) * 0.18, 0.1 + Math.sin(i) * 0.04, Math.sin(a) * 0.15 - 0.03, head); }
    if (hs === 'long') { const back = add(new THREE.CylinderGeometry(0.2, 0.24, 0.46, 20, 1, true, Math.PI * 0.55, Math.PI * 0.9), hair, 0, -0.15, -0.03, head); back.material = hair.clone(); back.material.side = THREE.DoubleSide; }
    if (hs === 'ponytail') { add(new THREE.SphereGeometry(0.06, 12, 10), hair, 0, 0.08, -0.2, head); add(new THREE.CapsuleGeometry(0.05, 0.2, 6, 10), hair, 0, -0.06, -0.24, head).rotation.x = 0.3; }
    if (hs === 'bun') add(new THREE.SphereGeometry(0.085, 14, 12), hair, 0, 0.17, -0.12, head);
  } else {
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.09, 14, 10), hair, s * 0.15, 0.0, -0.06, head).scale.set(0.5, 0.7, 1);
  }
  if (look.mark === 'earHand') { // mà a l'orella esquerra (a la dreta de la pantalla)
    const hand = add(new THREE.SphereGeometry(0.065, 14, 10), skin, 0.2, 0.0, 0.02, head); hand.scale.set(0.7, 1.1, 0.9);
    const fore = add(new THREE.CapsuleGeometry(0.055, 0.32, 6, 10), shirt, 0.3, -0.22, 0.05); fore.rotation.z = -0.35;
  }
  if (look.mark === 'dizzy') head.rotation.z = 0.08;
  if (look.mark === 'bellyHand') { const h = add(new THREE.SphereGeometry(0.07, 14, 10), skin, -0.08, -0.55, 0.2); h.scale.set(1.3, 0.8, 0.7); }

  g.userData = { head, mouth };
  return g;
}

/** Avatar pla (SVG) per a la cua de pacients i l'informe. */
export function avatarSVG(look) {
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  const sk = hex(SKINS[look.skin] || SKINS.light), hr = hex(look.grey ? 0xcfcac4 : look.hair), sh = hex(look.shirt);
  const hairPath = look.hairStyle === 'bald' ? '' : `<path d="M14 30 Q 14 10 32 10 Q 50 10 50 30 Q 46 20 32 19 Q 18 20 14 30Z" fill="${hr}"/>`;
  return `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#fffdf8"/>
    <path d="M8 64 Q 10 44 32 44 Q 54 44 56 64Z" fill="${sh}"/><circle cx="32" cy="30" r="16" fill="${sk}"/>${hairPath}
    <circle cx="26" cy="31" r="2" fill="${look.mark === 'redEye' ? '#d9534f' : '#3b2a20'}"/><circle cx="38" cy="31" r="2" fill="#3b2a20"/>
    ${look.glasses ? '<circle cx="26" cy="31" r="5" fill="none" stroke="#2b2b33" stroke-width="1.5"/><circle cx="38" cy="31" r="5" fill="none" stroke="#2b2b33" stroke-width="1.5"/>' : ''}
    <path d="M27 39 Q 32 42 37 39" stroke="#8c3b3b" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}
export const avatarURL = look => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(avatarSVG(look))}`;
