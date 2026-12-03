import './style.css';
import * as THREE from 'three';
import { ROOMS } from './data/rooms.js';
import { buildWorld } from './world.js';
import { Input, Player, CameraRig } from './player.js';
import { Guide, PathLights } from './guide.js';
import { ui } from './ui.js';
import { settings } from './settings.js';
import { audio } from './audio.js';
import { makeLabel } from './props.js';
import { RANTS } from './data/rooms.js';
import { showIntro, showShop } from './screens.js';
import { openMenu } from './a11y.js';
import { onSetting } from './settings.js';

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
const game = { fragments: new Set(), rages: 0, certificate: false, seen: new Set(), room: 0, conformity: 100, pseudo: '', prompt: '' };
let state = 'intro';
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
    if (it.passive || (it.kind === 'fragment' && !it.active) || (it.kind === 'terminal' && it.raged)) continue;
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
  else if (it.kind === 'terminal') rage(it);
  else if (it.kind === 'counter') openShop();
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

// --- R : râler. Une mécanique à part entière.
const MARIANNE = { pitch: 0.4, rate: 0.85 };
function rage(target = near) {
  player.rage = 0.8;
  audio.sfx('rage');
  const terminal = target && target.kind === 'terminal' && !target.raged ? target : null;
  if (terminal) {
    terminal.raged = true;
    game.rages++;
    terminal.screen.material = makeLabel('RÂLE NON RECONNU\nVeuillez reformuler\nvotre mécontentement.', { w: 0.9, h: 0.6, title: 'ERREUR ' + (400 + game.rages), accent: '#e74c3c', fg: '#ffcdd2' }).material;
    audio.sfx('glitch'); ui.effect('glitch');
    const left = 3 - game.rages;
    if (left > 0) ui.say('M.A.R.I.A.N.N.E.', `Erreur ${400 + game.rages}. Râle non reconnu. ${left} ${left > 1 ? 'terminaux restants' : 'terminal restant'}.`, MARIANNE);
    else {
      ui.say('M.A.R.I.A.N.N.E.', 'Je… ne… comprends… pas. Le second degré n’est pas dans mes données. Ouverture… de… la… porte.', MARIANNE);
      world.showFragment(3);
      setTimeout(() => { audio.sfx('glitch'); ui.effect('glitch'); ui.toast('M.A.R.I.A.N.N.E. a planté. Un Fragment apparaît !'); }, 1200);
    }
    return;
  }
  const line = RANTS[(Math.random() * RANTS.length) | 0];
  ui.say('Vous', line, { pitch: 1, rate: 1.1 });
  if (game.room === 3 && game.rages < 3) { game.conformity = Math.max(0, game.conformity - 8); }
  if (game.room === 4) setTimeout(() => ui.toast('Le Râleur Quantique vous remercie : +3 kWh ⚡'), 900);
}

// --- Salle 3 : Indice de Conformité (baisse quand on fait des trucs humains).
function conformity(dt) {
  if (game.room !== 3) { ui.meter(null); return; }
  if (player.jumped) game.conformity -= 4;
  if (player.running) game.conformity -= dt * 3;
  if (game.dancing) game.conformity -= dt * 6;
  game.conformity = Math.min(100, Math.max(0, game.conformity + dt * 0.8));
  if (game.conformity < 30 && !game.lowWarned) {
    game.lowWarned = true;
    ui.say('M.A.R.I.A.N.N.E.', 'Indice de conformité critique. Vous êtes… très humain. Ce n’est pas un compliment.', MARIANNE);
  }
  ui.meter(game.conformity);
}

// --- Boutique et certificat.
function openShop() {
  game.certificate = true;
  state = 'pause';
  audio.sfx('win');
  showShop({ pseudo: game.pseudo, prompt: game.prompt, fragments: game.fragments.size, total: TOTAL, seen: game.seen.size }, () => {
    state = 'museum';
    ui.say('PIXEL', 'Le musée reste ouvert. Revisitez librement, et n’oubliez pas de râler un peu.');
  });
}

// --- Code Konami : Mode Baguette.
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konami = 0;
addEventListener('keydown', (e) => {
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  konami = k === KONAMI[konami] ? konami + 1 : k === KONAMI[0] ? 1 : 0;
  if (konami === KONAMI.length) {
    konami = 0; game.baguette = !game.baguette;
    player.setBaguette(game.baguette);
    audio.sfx('ding');
    ui.toast(game.baguette ? 'Mode Baguette activé 🥖' : 'Mode Baguette désactivé');
  }
});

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

// --- Visite automatique : Espace = étape suivante, le joueur suit un rail.
const auto = { path: null, seg: 0, stop: null };
function nextStop() {
  for (const r of world.rooms) {
    if (r.index > 0 && world.doors[r.index - 1].locked) break;
    const ex = world.interactables.find((it) => it.room === r.index && it.kind === 'exhibit' && !game.seen.has(it.data.id));
    if (ex) return ex;
    const t = r.terminals && r.terminals.find((x) => !x.raged);
    if (t) return t;
    if (r.fragment && r.fragment.active && !game.fragments.has(r.index)) return r.fragment;
    if (ROOMS[r.index].counter && !game.certificate) return world.interactables.find((it) => it.kind === 'counter');
  }
  return null;
}
function autoNext() {
  if (ui.panelOpen) ui.closePanel();
  if (auto.path) return;
  const stop = nextStop();
  if (!stop) { ui.toast('Visite terminée ! Le musée est à vous.'); return; }
  let dest = stop.stand;
  if (!dest) {
    const c = world.rooms[stop.room].center;
    dest = stop.pos.clone().setY(0).add(new THREE.Vector3(c.x - stop.pos.x, 0, c.z - stop.pos.z).normalize().multiplyScalar(1.6));
  }
  auto.path = world.route(player.position, dest); auto.seg = 0; auto.stop = stop;
}
function autoUpdate(dt) {
  if (!auto.path) return false;
  const p = player.position, b = auto.path[auto.seg + 1];
  if (!b) {
    const stop = auto.stop; auto.path = null;
    player.facing = Math.atan2(stop.pos.x - p.x, stop.pos.z - p.z);
    rig.yaw = player.facing + Math.PI;
    interact(stop);
    return true;
  }
  const to = new THREE.Vector3(b.x - p.x, 0, b.z - p.z), dist = to.length(), speed = 6;
  if (dist < speed * dt) { player.teleport(b); auto.seg++; return true; }
  to.normalize();
  player.teleport(p.addScaledVector(to, speed * dt));
  player.velocity.copy(to).multiplyScalar(speed);
  player.facing = Math.atan2(to.x, to.z);
  player.animate(dt);
  return true;
}

// --- Pause / menu accessibilité (Échap).
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || state !== 'museum') return;
  if (ui.panelOpen) { ui.closePanel(); return; }
  state = 'pause';
  openMenu({ onClose: () => { state = 'museum'; canvas.focus?.(); } });
});

function applyQuality() {
  const high = settings.quality === 'high';
  renderer.setPixelRatio(high ? Math.min(devicePixelRatio, 1.5) : 1);
  sun.castShadow = high;
  resize();
}
onSetting((k) => { if (k === 'quality') applyQuality(); if (k === 'autoVisit' && settings.autoVisit) ui.toast('Visite automatique : appuyez sur Espace'); });

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
applyQuality();

const timer = new THREE.Timer();
let time = 0, routeT = 0, stepT = 0;
for (const ev of ['keydown', 'pointerdown']) addEventListener(ev, () => audio.init(), { once: true });
ui.hud({ room: 0, objective: '…', fragments: 0, total: TOTAL, seen: game.seen });
showIntro(({ pseudo, prompt }) => {
  game.pseudo = pseudo; game.prompt = prompt;
  audio.init();
  state = 'museum';
  canvas.focus?.();
});
renderer.setAnimationLoop((now) => {
  timer.update(now);
  const dt = Math.min(timer.getDelta(), 0.05);
  time += dt;

  if (state !== 'museum') {
    world.update(time, dt);
    renderer.render(scene, camera);
    input.endFrame();
    return;
  }
  input.enabled = !ui.panelOpen;
  if (input.hit('KeyE')) {
    if (ui.panelOpen) ui.closePanel();
    else if (near) interact(near);
  }
  if (input.hit('KeyR') && !ui.panelOpen) rage();
  if (input.hit('KeyG')) guide.toggle();
  if (input.hit('Tab')) ui.notebookOpen = !ui.notebookOpen;

  if (settings.autoVisit && input.hit('Space')) autoNext();
  if (!autoUpdate(dt)) player.update(dt, input, rig.yaw, world.octree);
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
  conformity(dt);
  guide.update(dt, p, game);
  world.update(time, dt);

  near = ui.panelOpen ? null : findNear(p);
  if (near) ui.hint(near.label, near.kind === 'terminal' ? 'R' : 'E');
  else ui.hint(settings.autoVisit && !auto.path && !ui.panelOpen ? 'Étape suivante de la visite' : null, 'Espace');
  memory.update(dt);

  const obj = objective();
  routeT -= dt;
  if (routeT <= 0) { routeT = 0.3; path.setRoute(obj.target ? world.route(p, obj.target) : []); }
  path.update(time);
  ui.hud({ room: game.room, objective: obj.text, fragments: game.fragments.size, total: TOTAL, seen: game.seen });

  renderer.render(scene, camera);
  input.endFrame();
});
