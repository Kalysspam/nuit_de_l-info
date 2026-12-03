import * as THREE from 'three';
import { Capsule } from 'three/addons/math/Capsule.js';
import { mat } from './props.js';

// --- Entrées : e.code = touche physique, donc ZQSD (AZERTY) et WASD (QWERTY) marchent pareil.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.drag = { x: 0, y: 0 };
    this.wheel = 0;
    this.enabled = true;
    addEventListener('keydown', (e) => {
      if (e.target.closest && e.target.closest('input, textarea, select')) return;
      if (!this.keys.has(e.code)) this.pressed.add(e.code);
      this.keys.add(e.code);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    let down = null;
    canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => {
      if (!down) return;
      this.drag.x += e.clientX - down.x; this.drag.y += e.clientY - down.y;
      down = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('pointerup', () => (down = null));
    canvas.addEventListener('wheel', (e) => { this.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
  }
  down(...codes) { return this.enabled && codes.some((c) => this.keys.has(c)); }
  hit(code) { const h = this.pressed.has(code); this.pressed.delete(code); return h; }
  endFrame() { this.pressed.clear(); this.drag.x = this.drag.y = 0; this.wheel = 0; }
}

const GRAVITY = 30;
const RADIUS = 0.35;

export class Player {
  constructor(scene) {
    this.collider = new Capsule(new THREE.Vector3(0, RADIUS, 0), new THREE.Vector3(0, 1.45, 0), RADIUS);
    this.velocity = new THREE.Vector3();
    this.onFloor = false;
    this.moving = false;
    this.running = false;
    this.jumped = false;
    this.phase = 0;
    this.facing = Math.PI;
    this.rage = 0;
    this.root = new THREE.Group();
    this.body = this.buildBody();
    this.baguette = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.7, 10), mat('#d9a45b'));
    this.baguette.position.y = 0.85; this.baguette.rotation.z = 0.15; this.baguette.visible = false; this.baguette.castShadow = true;
    this.root.add(this.body, this.baguette);
    scene.add(this.root);
  }

  buildBody() {
    const g = new THREE.Group();
    const part = (geo, color, x, y, z) => { const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z); m.castShadow = true; return m; };
    const pivot = (x, y, child) => { const p = new THREE.Group(); p.position.set(x, y, 0); child.position.y = -child.geometry.parameters.height / 2; p.add(child); g.add(p); return p; };
    g.add(part(new THREE.CapsuleGeometry(0.26, 0.45, 4, 10), '#3d5a80', 0, 1.05, 0));
    g.add(part(new THREE.SphereGeometry(0.22, 14, 10), '#e0ac69', 0, 1.62, 0));
    g.add(part(new THREE.BoxGeometry(0.3, 0.08, 0.1), '#222', 0, 1.66, 0.18));
    this.legL = pivot(-0.12, 0.72, part(new THREE.BoxGeometry(0.16, 0.7, 0.18), '#293241', 0, 0, 0));
    this.legR = pivot(0.12, 0.72, part(new THREE.BoxGeometry(0.16, 0.7, 0.18), '#293241', 0, 0, 0));
    this.armL = pivot(-0.36, 1.35, part(new THREE.BoxGeometry(0.12, 0.6, 0.14), '#ee6c4d', 0, 0, 0));
    this.armR = pivot(0.36, 1.35, part(new THREE.BoxGeometry(0.12, 0.6, 0.14), '#ee6c4d', 0, 0, 0));
    return g;
  }

  setBaguette(on) { this.body.visible = !on; this.baguette.visible = on; }

  get position() { return this.collider.start.clone().setY(this.collider.start.y - RADIUS); }

  teleport(p) {
    this.collider.start.set(p.x, p.y + RADIUS, p.z);
    this.collider.end.set(p.x, p.y + 1.45, p.z);
    this.velocity.set(0, 0, 0);
  }

  collide(octree) {
    const r = octree.capsuleIntersect(this.collider);
    this.onFloor = false;
    if (!r) return;
    this.onFloor = r.normal.y > 0.3;
    if (!this.onFloor) this.velocity.addScaledVector(r.normal, -r.normal.dot(this.velocity));
    if (r.depth >= 1e-10) this.collider.translate(r.normal.multiplyScalar(r.depth));
  }

  update(dt, input, yaw, octree) {
    const fwd = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const wish = new THREE.Vector3();
    if (input.down('KeyW', 'ArrowUp')) wish.add(fwd);
    if (input.down('KeyS', 'ArrowDown')) wish.sub(fwd);
    if (input.down('KeyA', 'ArrowLeft')) wish.sub(right);
    if (input.down('KeyD', 'ArrowRight')) wish.add(right);
    this.moving = wish.lengthSq() > 0;
    this.running = this.moving && input.down('ShiftLeft', 'ShiftRight');
    this.jumped = false;
    if (this.moving) {
      wish.normalize();
      const target = Math.atan2(wish.x, wish.z);
      let diff = target - this.facing;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      this.facing += diff * Math.min(1, dt * 12);
    }
    const steps = 4, h = dt / steps;
    for (let s = 0; s < steps; s++) {
      const accel = (this.onFloor ? (this.running ? 54 : 32) : 8) * h;
      this.velocity.addScaledVector(wish, accel);
      if (this.onFloor && s === 0 && input.hit('Space')) { this.velocity.y = 9; this.jumped = true; }
      let damping = Math.exp(-6 * h) - 1;
      if (!this.onFloor) { this.velocity.y -= GRAVITY * h; damping *= 0.1; }
      this.velocity.x += this.velocity.x * damping;
      this.velocity.z += this.velocity.z * damping;
      this.collider.translate(this.velocity.clone().multiplyScalar(h));
      this.collide(octree);
    }
    if (this.collider.start.y < -10) this.teleport(new THREE.Vector3(0, 1, -4));
    this.animate(dt);
  }

  animate(dt) {
    const p = this.position;
    this.root.position.copy(p);
    this.root.rotation.y = this.facing;
    const speed = Math.hypot(this.velocity.x, this.velocity.z);
    this.phase += dt * speed * 2.2;
    const swing = Math.min(speed / 5, 1) * 0.8 * Math.sin(this.phase);
    this.legL.rotation.x = swing; this.legR.rotation.x = -swing;
    this.armL.rotation.x = -swing; this.armR.rotation.x = swing;
    if (this.rage > 0) {
      this.rage -= dt;
      this.armR.rotation.x = -2.6 + Math.sin(this.rage * 30) * 0.4;
      this.armL.rotation.x = -2.6 + Math.cos(this.rage * 30) * 0.4;
    }
    this.baguette.rotation.y += dt * (speed > 0.5 ? 6 : 1);
  }
}

// --- Caméra 3e personne : suit en douceur, ne traverse pas les murs.
export class CameraRig {
  constructor(camera) {
    this.camera = camera;
    this.yaw = 0; this.pitch = 0.35; this.dist = 6; this.current = 6;
    this.target = new THREE.Vector3();
    this.ray = new THREE.Ray();
  }
  snap(focus) { this.target.copy(focus); this.snapped = true; }
  update(dt, input, focus, octree) {
    this.yaw -= input.drag.x * 0.005;
    this.pitch = THREE.MathUtils.clamp(this.pitch + input.drag.y * 0.004, -0.1, 1.2);
    this.dist = THREE.MathUtils.clamp(this.dist + input.wheel * 0.6, 2.5, 12);
    if (!this.snapped) this.target.lerp(focus, 1 - Math.exp(-dt * 10));
    this.snapped = false;
    const dir = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch));
    let want = this.dist;
    this.ray.set(this.target, dir);
    const hit = octree.rayIntersect(this.ray);
    if (hit && hit.distance < want + 0.3) want = Math.max(0.8, hit.distance - 0.35);
    this.current += (want - this.current) * (want < this.current ? 1 : 1 - Math.exp(-dt * 4));
    this.camera.position.copy(this.target).addScaledVector(dir, this.current);
    this.camera.lookAt(this.target);
  }
}
