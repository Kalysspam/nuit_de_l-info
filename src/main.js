import './style.css';
import * as THREE from 'three';
import { ROOMS } from './data/rooms.js';
import { buildWorld } from './world.js';
import { Input, Player, CameraRig } from './player.js';
import { Guide, PathLights } from './guide.js';
import { ui } from './ui.js';
import { settings } from './settings.js';
import { audio } from './audio.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0c0c14');
scene.fog = new THREE.Fog('#0c0c14', 30, 70);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 150);

scene.add(new THREE.HemisphereLight('#ffffff', '#3a3a4a', 1.2));
const sun = new THREE.DirectionalLight('#fff4e0', 1.6);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 40 });
scene.add(sun, sun.target);

const world = buildWorld(scene);
const input = new Input(canvas);
const player = new Player(scene);
const rig = new CameraRig(camera);
const guide = new Guide(scene, world, ui);
const path = new PathLights(scene);
guide.load();
function teleport(v) { player.teleport(v); rig.snap(v.clone().setY(v.y + 1.5)); }
teleport(new THREE.Vector3(0, 0, -4));

const TOTAL = world.rooms.filter((r) => r.fragment).length;
const game = { fragments: new Set(), rages: 0, certificate: false, seen: new Set(), room: 0 };
if (import.meta.env.DEV) window.__mv = { world, player, rig, guide, game, THREE, teleport, collect: (i) => collect(i) };

function objective() {
  for (const r of world.rooms) {
    if (game.fragments.has(r.index)) continue;
    if (r.terminals && game.rages < 3) return { text: ROOMS[r.index].objective, target: r.terminals.find((t) => !t.raged).pos };
    if (r.fragment && !game.fragments.has(r.index)) return { text: ROOMS[r.index].objective, target: r.fragment.pos };
  }
  const shop = world.rooms[world.rooms.length - 1];
  if (!game.certificate) return { text: ROOMS[shop.index].objective, target: shop.toWorld(ROOMS[shop.index].counter.pos) };
  return { text: 'Revisiter librement le musée', target: null };
}

// --- Interactions
let near = null;
function findNear(p) {
  let best = null, bd = Infinity;
  for (const it of world.interactables) {
    if (it.passive || (it.kind === 'fragment' && !it.active)) continue;
    const d = Math.hypot(it.pos.x - p.x, it.pos.z - p.z);
    const r = it.kind === 'exhibit' || it.kind === 'jukebox' || it.kind === 'counter' ? 2.8 : 2.2;
    if (d < r && d < bd) { best = it; bd = d; }
  }
  return best;
}

function interact(it) {
  if (it.kind === 'exhibit') { game.seen.add(it.data.id); ui.showPanel(it.data, it.room); }
  else if (it.kind === 'jukebox') ui.showInfo('♪ ' + it.data.title, it.data.lines);
  else if (it.kind === 'fragment') collect(it.room);
  else if (it.kind === 'wizz') {
    audio.sfx('wizz'); ui.effect('shake'); ui.toast('WIZZ !', 900);
  } else if (it.kind === 'npc') {
    ui.say(it.data.text, it.data.lines[it.step++ % it.data.lines.length], { pitch: 0.9 });
  }
}

// Easter eggs passifs (on marche dessus / on s'approche).
function passiveEggs(p) {
  let dancing = false;
  for (const it of world.interactables) {
    if (!it.passive) continue;
    const d = Math.hypot(it.pos.x - p.x, it.pos.z - p.z);
    if (it.kind === 'dance' && d < it.radius) dancing = true;
    if (it.kind === 'pq' && !it.fallen && d < it.radius) {
      it.fallen = true;
      for (const r of it.rolls) r.userData.v.set((Math.random() - 0.5) * 4, 2 + Math.random() * 3, (Math.random() - 0.5) * 4 - 1);
      audio.sfx('pq');
      ui.toast('La réserve stratégique de 2020 s’effondre !');
    }
  }
  if (dancing !== game.dancing) {
    game.dancing = dancing;
    guide.dance(dancing && guide.enabled);
    if (dancing) ui.say('PIXEL', 'La Tecktonik ! Je connais tous les pas. Enfin, presque.');
  }
}

function collect(roomIdx) {
  const f = world.rooms[roomIdx].fragment;
  if (!f || !f.active || game.fragments.has(roomIdx)) return;
  game.fragments.add(roomIdx);
  f.active = f.mesh.visible = f.light.visible = false;
  memory.value = memory.target();
  audio.sfx('fragment');
  ui.toast(`Fragment de mémoire retrouvé ! (${game.fragments.size}/${TOTAL})`);
  if (world.openDoor(roomIdx)) setTimeout(() => { audio.sfx('door'); ui.toast('Une porte s’ouvre…'); }, 1500);
}

// --- Souvenirs qui s'effacent : grayscale CSS sur le canvas uniquement.
const memory = {
  value: 0.1,
  applied: '',
  target: () => 0.1 + 0.9 * (game.fragments.size / TOTAL),
  update(dt) {
    const t = this.target();
    this.value = settings.colorLoss ? Math.max(Math.max(0.05, t - 0.15), this.value - dt * 0.002) : t;
    const g = (1 - this.value).toFixed(3);
    if (g !== this.applied) { canvas.style.filter = `grayscale(${g})`; this.applied = g; }
  },
};

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const timer = new THREE.Timer();
let time = 0, routeT = 0, stepT = 0;
for (const ev of ['keydown', 'pointerdown']) addEventListener(ev, () => audio.init(), { once: true });
renderer.setAnimationLoop((now) => {
  timer.update(now);
  const dt = Math.min(timer.getDelta(), 0.05);
  time += dt;

  input.enabled = !ui.panelOpen;
  if (input.hit('KeyE')) {
    if (ui.panelOpen) ui.closePanel();
    else if (near) interact(near);
  }
  if (input.hit('KeyG')) guide.toggle();
  if (input.hit('Tab')) ui.notebookOpen = !ui.notebookOpen;

  player.update(dt, input, rig.yaw, world.octree);
  const p = player.position;
  rig.update(dt, input, p.clone().setY(p.y + 1.5), world.octree);
  sun.position.set(p.x + 6, p.y + 14, p.z + 4);
  sun.target.position.copy(p);
  const room = world.roomIndexAt(p.z);
  if (room !== game.room) { game.room = room; audio.setStyle(ROOMS[room].music); }
  if (player.jumped) audio.sfx('jump');
  stepT -= dt;
  if (player.onFloor && player.moving && stepT <= 0) { audio.sfx('step'); stepT = player.running ? 0.28 : 0.4; }
  passiveEggs(p);
  guide.update(dt, p, game);
  world.update(time, dt);

  near = ui.panelOpen ? null : findNear(p);
  ui.hint(near && near.label);
  memory.update(dt);

  const obj = objective();
  routeT -= dt;
  if (routeT <= 0) { routeT = 0.3; path.setRoute(obj.target ? world.route(p, obj.target) : []); }
  path.update(time);
  ui.hud({ room: game.room, objective: obj.text, fragments: game.fragments.size, total: TOTAL, seen: game.seen });

  renderer.render(scene, camera);
  input.endFrame();
});
