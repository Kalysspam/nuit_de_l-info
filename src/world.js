import * as THREE from 'three';
import { Octree } from 'three/addons/math/Octree.js';
import { ROOMS, CORRIDOR, WALL_HEIGHT } from './data/rooms.js';
import { buildProp, makeLabel, mat } from './props.js';

const T = 0.4; // épaisseur des murs

function box(w, h, d, color, x, y, z, parent, emissive = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, emissive));
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Mur transversal (le long de x) à la position z, avec éventuellement une ouverture centrale.
function crossWall(w, z, gap, color, parent) {
  if (!gap) return box(w, WALL_HEIGHT, T, color, 0, WALL_HEIGHT / 2, z, parent);
  const side = (w - CORRIDOR.width) / 2;
  box(side, WALL_HEIGHT, T, color, -(CORRIDOR.width + side) / 2, WALL_HEIGHT / 2, z, parent);
  box(side, WALL_HEIGHT, T, color, (CORRIDOR.width + side) / 2, WALL_HEIGHT / 2, z, parent);
  const lh = WALL_HEIGHT - CORRIDOR.doorHeight;
  box(CORRIDOR.width, lh, T, color, 0, CORRIDOR.doorHeight + lh / 2, z, parent);
}

const faceCenter = (x, z) => Math.atan2(-x, -z);
const faceSide = (x) => (Math.abs(x) < 1 ? 0 : x < 0 ? Math.PI / 2 : -Math.PI / 2);

export function buildWorld(scene) {
  const collision = new THREE.Group();
  const decor = new THREE.Group();
  scene.add(collision, decor);
  const rooms = [], doors = [], interactables = [], updaters = [];
  let z = 0;

  ROOMS.forEach((data, i) => {
    const [w, d] = data.size;
    const pal = data.palette;
    const room = { data, index: i, w, d, z0: z, z1: z - d, center: new THREE.Vector3(0, 0, z - d / 2) };
    room.toWorld = (p, y = 0) => new THREE.Vector3(p[0], y, room.center.z + p[1]);
    rooms.push(room);

    box(w, 0.2, d, pal.floor, 0, -0.1, room.center.z, collision).receiveShadow = true;
    box(T, WALL_HEIGHT, d, pal.wall, -w / 2, WALL_HEIGHT / 2, room.center.z, collision);
    box(T, WALL_HEIGHT, d, pal.wall, w / 2, WALL_HEIGHT / 2, room.center.z, collision);
    crossWall(w, room.z0, i > 0, pal.wall, collision);
    crossWall(w, room.z1, i < ROOMS.length - 1, pal.wall, collision);
    box(w - 0.6, 0.12, 0.1, pal.accent, 0, 0.06, room.z1 + 0.3, decor, 0.6);

    const bright = new THREE.Color(pal.floor).getHSL({}).l > 0.5;
    const light = new THREE.PointLight(pal.light, bright ? 35 : 90, 0, 1.6);
    light.position.set(0, 5.5, room.center.z);
    decor.add(light);

    if (i > 0) {
      const sign = makeLabel(`${data.years}`, { w: 4, h: 0.9, title: data.name, accent: pal.accent, bg: '#0d0d14' });
      sign.position.set(0, CORRIDOR.doorHeight + 0.9, room.z0 + T / 2 + 0.02 + CORRIDOR.length);
      decor.add(sign);
      if (data.fiction) {
        const f = makeLabel('🔮 Souvenir du futur (fiction)', { w: 3, h: 0.4, accent: '#b388ff' });
        f.position.set(0, CORRIDOR.doorHeight + 0.2, room.z0 + T / 2 + 0.03 + CORRIDOR.length);
        decor.add(f);
      }
    }
    if (data.banner) {
      const b = makeLabel(data.banner, { w: 9, h: 1, accent: pal.accent, bg: '#1a1a22' });
      b.position.set(0, 5.35, room.z1 + T / 2 + 0.02);
      decor.add(b);
    }

    for (const ex of data.exhibits) {
      const p = room.toWorld(ex.pos);
      const g = new THREE.Group(); g.position.copy(p); g.rotation.y = faceSide(ex.pos[0]);
      box(1.2, 1, 1.2, pal.accent, 0, 0.5, 0, g);
      box(1.3, 0.08, 1.3, '#222222', 0, 1.04, 0, g);
      const prop = buildProp(ex.model); prop.position.y = 1.08; g.add(prop);
      if (prop.userData.update) updaters.push(prop.userData.update);
      const plaque = makeLabel(ex.title, { w: 1.15, h: 0.5, title: ex.year + (data.fiction ? ' 🔮' : ''), accent: pal.accent });
      plaque.position.set(0, 0.62, 0.61); g.add(plaque);
      collision.add(g);
      const stand = p.clone().add(new THREE.Vector3(0, 0, 1.9).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y));
      interactables.push({ kind: 'exhibit', pos: p, stand, room: i, data: ex, label: 'Examiner : ' + ex.title });
    }

    if (data.jukebox) {
      const jb = data.jukebox, p = room.toWorld(jb.pos);
      const g = new THREE.Group(); g.position.copy(p); g.rotation.y = faceCenter(jb.pos[0], jb.pos[1]);
      box(1.8, 2.2, 0.8, '#3a1f12', 0, 1.1, 0, g);
      box(1.8, 0.3, 0.82, pal.accent, 0, 2.3, 0, g, 0.8);
      const lab = makeLabel(jb.lines.join('\n'), { w: 1.6, h: 1.6, title: '♪ ' + jb.title, accent: pal.accent });
      lab.position.set(0, 1.2, 0.41); g.add(lab);
      collision.add(g);
      interactables.push({ kind: 'jukebox', pos: p, room: i, data: jb, label: 'Écouter le juke-box' });
    }

    if (data.fragment) {
      const p = room.toWorld(data.fragment.pos, 1.2);
      const frag = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), mat('#ffe066', 1.6));
      frag.position.copy(p); frag.visible = !data.fragment.hidden; decor.add(frag);
      const glow = new THREE.PointLight('#ffe066', 6, 6, 2); glow.position.copy(p); glow.visible = frag.visible; decor.add(glow);
      const it = { kind: 'fragment', pos: p, room: i, mesh: frag, light: glow, label: 'Ramasser le Fragment de mémoire', active: frag.visible };
      interactables.push(it); room.fragment = it;
      updaters.push((t) => { frag.rotation.y = t * 2; frag.position.y = 1.2 + Math.sin(t * 2.5) * 0.15; });
    }

    if (data.terminals) {
      room.terminals = data.terminals.map((tp, k) => {
        const p = room.toWorld(tp);
        const g = new THREE.Group(); g.position.copy(p); g.rotation.y = faceCenter(tp[0], tp[1]);
        box(1, 1.6, 0.6, '#5f6368', 0, 0.8, 0, g);
        const screen = makeLabel('Tout va bien.\nVeuillez sourire.', { w: 0.9, h: 0.6, title: 'M.A.R.I.A.N.N.E.', accent: '#9e9e9e', fg: '#cfd8dc' });
        screen.position.set(0, 1.25, 0.31); g.add(screen);
        collision.add(g);
        const it = { kind: 'terminal', pos: p, room: i, index: k, screen, raged: false, label: 'Râler devant le terminal (R)' };
        interactables.push(it);
        return it;
      });
    }

    if (data.counter) {
      const p = room.toWorld(data.counter.pos);
      box(4, 1.1, 1, '#6d4c41', p.x, 0.55, p.z, collision);
      const lab = makeLabel('Certificats d’Humanité\nici ↓', { w: 2.4, h: 0.8, title: 'Comptoir', accent: pal.accent });
      lab.position.set(p.x, 2.1, p.z); decor.add(lab);
      interactables.push({ kind: 'counter', pos: p, room: i, label: 'Recevoir le Certificat d’Humanité' });
    }

    for (const egg of data.eggs || []) {
      const p = room.toWorld(egg.pos);
      const rot = faceCenter(egg.pos[0], egg.pos[1]);
      if (egg.type === 'sign') {
        const g = new THREE.Group(); g.position.copy(p); g.rotation.y = rot;
        box(0.12, 1.4, 0.12, '#444', 0, 0.7, 0, g);
        const lab = makeLabel(egg.text, { w: 2, h: 1, accent: pal.accent }); lab.position.y = 1.9; g.add(lab);
        collision.add(g);
      } else if (egg.type === 'wizz') {
        box(0.8, 0.9, 0.8, '#ddd', p.x, 0.45, p.z, collision);
        const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.15, 16), mat('#e74c3c', 0.5));
        btn.position.set(p.x, 0.97, p.z); decor.add(btn);
        const lab = makeLabel(egg.text, { w: 1.2, h: 0.5, accent: '#e74c3c' }); lab.position.set(p.x, 1.6, p.z); lab.rotation.y = rot; decor.add(lab);
        interactables.push({ kind: 'wizz', pos: p, room: i, label: 'Envoyer un WIZZ' });
      } else if (egg.type === 'dance') {
        const floor = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.04, 24), mat(pal.accent, 0.5));
        floor.position.set(p.x, 0.02, p.z); floor.receiveShadow = true; decor.add(floor);
        updaters.push((t) => { floor.material.emissiveIntensity = 0.3 + 0.3 * Math.abs(Math.sin(t * 2)); });
        interactables.push({ kind: 'dance', pos: p, room: i, radius: 2, passive: true });
      } else if (egg.type === 'pq') {
        const rolls = [];
        const geo = new THREE.CylinderGeometry(0.18, 0.18, 0.3, 10);
        let k = 0;
        for (let row = 0; row < 4; row++) for (let c = 0; c < 4 - row; c++) {
          const r = new THREE.Mesh(geo, mat('#fafafa'));
          r.position.set(p.x + (c - (3 - row) / 2) * 0.38, 0.15 + row * 0.31, p.z); r.castShadow = true;
          r.userData.v = new THREE.Vector3(); decor.add(r); rolls.push(r); k++;
        }
        const lab = makeLabel(egg.text, { w: 1.6, h: 0.6, accent: pal.accent }); lab.position.set(p.x, 2, p.z); lab.rotation.y = rot; decor.add(lab);
        const it = { kind: 'pq', pos: p, room: i, rolls, fallen: false, radius: 1.6, passive: true };
        interactables.push(it);
        updaters.push((t, dt) => {
          if (!it.fallen) return;
          for (const r of rolls) {
            if (r.position.y <= 0.18 && r.userData.v.y <= 0) { r.position.y = 0.18; r.userData.v.multiplyScalar(0.9); continue; }
            r.userData.v.y -= 9.8 * dt; r.position.addScaledVector(r.userData.v, dt); r.rotation.x += dt * 3;
          }
        });
      } else if (egg.type === 'npc') {
        const g = new THREE.Group(); g.position.copy(p); g.rotation.y = rot;
        box(0.5, 0.9, 0.3, '#ff9f1c', 0, 1.0, 0, g);
        box(0.18, 0.55, 0.2, '#2b2d42', -0.12, 0.28, 0, g); box(0.18, 0.55, 0.2, '#2b2d42', 0.12, 0.28, 0, g);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), mat('#e0ac69')); head.position.y = 1.7; g.add(head);
        box(0.12, 0.25, 0.04, '#111', 0.2, 1.2, 0.2, g, 0.3);
        collision.add(g);
        interactables.push({ kind: 'npc', pos: p, room: i, data: egg, step: 0, label: 'Parler au visiteur' });
      }
    }

    if (data.ceilingTrain) {
      const tgv = buildProp('tgv'); tgv.scale.setScalar(1.6); decor.add(tgv);
      const rx = w / 2 - 2, rz = d / 2 - 2;
      updaters.push((t) => {
        const a = t * 0.9;
        tgv.position.set(Math.cos(a) * rx, 5.2, room.center.z + Math.sin(a) * rz);
        tgv.lookAt(Math.cos(a + 0.05) * rx, 5.2, room.center.z + Math.sin(a + 0.05) * rz);
        tgv.rotateY(-Math.PI / 2);
      });
    }

    if (data.confetti) {
      const n = 400, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
      const colors = ['#ff5e5b', '#ffe066', '#4fd1c5', '#7e57c2', '#ffffff'].map((c) => new THREE.Color(c));
      for (let k = 0; k < n; k++) {
        pos[k * 3] = (Math.random() - 0.5) * w; pos[k * 3 + 1] = Math.random() * WALL_HEIGHT; pos[k * 3 + 2] = room.center.z + (Math.random() - 0.5) * d;
        colors[k % colors.length].toArray(col, k * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.12, vertexColors: true }));
      decor.add(pts); room.confetti = pts;
      updaters.push((t, dt) => {
        for (let k = 0; k < n; k++) {
          pos[k * 3 + 1] -= dt * (0.6 + (k % 7) * 0.1);
          pos[k * 3] += Math.sin(t + k) * dt * 0.3;
          if (pos[k * 3 + 1] < 0) pos[k * 3 + 1] = WALL_HEIGHT;
        }
        geo.attributes.position.needsUpdate = true;
      });
    }

    z -= d;
    if (i < ROOMS.length - 1) {
      const zc = z - CORRIDOR.length / 2;
      const cw = CORRIDOR.width;
      box(cw + 2 * T, 0.2, CORRIDOR.length, '#2b2b33', 0, -0.1, zc, collision);
      box(T, WALL_HEIGHT, CORRIDOR.length, '#22222a', -(cw + T) / 2, WALL_HEIGHT / 2, zc, collision);
      box(T, WALL_HEIGHT, CORRIDOR.length, '#22222a', (cw + T) / 2, WALL_HEIGHT / 2, zc, collision);
      box(cw + 2 * T, 0.3, CORRIDOR.length, '#22222a', 0, CORRIDOR.doorHeight + 0.15, zc, collision);
      const next = ROOMS[i + 1].palette.accent;
      box(cw + 0.2, 0.15, 0.15, next, 0, CORRIDOR.doorHeight - 0.08, zc, decor, 1.5);
      box(0.15, CORRIDOR.doorHeight, 0.15, next, -cw / 2 - 0.05, CORRIDOR.doorHeight / 2, zc, decor, 1.5);
      box(0.15, CORRIDOR.doorHeight, 0.15, next, cw / 2 + 0.05, CORRIDOR.doorHeight / 2, zc, decor, 1.5);
      const doorMesh = box(cw, CORRIDOR.doorHeight, 0.25, '#14141c', 0, CORRIDOR.doorHeight / 2, zc, collision, 0);
      const door = { index: i, z: zc, mesh: doorMesh, locked: i > 0, anim: 0 };
      if (!door.locked) { collision.remove(doorMesh); doorMesh.visible = false; }
      doors.push(door);
      z -= CORRIDOR.length;
    }
  });

  const world = {
    rooms, doors, interactables, collision, octree: null,
    rebuild() { collision.updateMatrixWorld(true); world.octree = new Octree().fromGraphNode(collision); },
    openDoor(i) {
      const door = doors[i]; if (!door || !door.locked) return false;
      door.locked = false; collision.remove(door.mesh); decor.add(door.mesh); door.anim = 1;
      world.rebuild();
      return true;
    },
    showFragment(roomIdx) {
      const f = rooms[roomIdx].fragment; if (!f) return;
      f.mesh.visible = f.light.visible = f.active = true;
    },
    roomIndexAt(zPos) {
      for (const r of rooms) if (zPos <= r.z0 + 0.01 && zPos >= r.z1 - CORRIDOR.length) return r.index;
      return zPos > 0 ? 0 : rooms.length - 1;
    },
    // Itinéraire en ligne brisée qui passe par le centre des portes.
    route(from, to) {
      const a = world.roomIndexAt(from.z), b = world.roomIndexAt(to.z);
      const pts = [from.clone()];
      if (a < b) for (let k = a; k < b; k++) { pts.push(new THREE.Vector3(0, 0, rooms[k].z1 + 1)); pts.push(new THREE.Vector3(0, 0, rooms[k + 1].z0 - 1)); }
      if (a > b) for (let k = a; k > b; k--) { pts.push(new THREE.Vector3(0, 0, rooms[k].z0 - 1)); pts.push(new THREE.Vector3(0, 0, rooms[k - 1].z1 + 1)); }
      pts.push(to.clone());
      pts.forEach((p) => (p.y = 0));
      return pts;
    },
    update(t, dt) {
      for (const u of updaters) u(t, dt);
      for (const d of doors) if (d.anim > 0) { d.anim = Math.max(0, d.anim - dt * 0.7); d.mesh.position.y = CORRIDOR.doorHeight / 2 - (1 - d.anim) * (CORRIDOR.doorHeight + 0.1); if (!d.anim) d.mesh.visible = false; }
    },
  };
  world.rebuild();
  return world;
}
