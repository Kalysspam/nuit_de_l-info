import './style.css';
import * as THREE from 'three';
import { ROOMS } from './data/rooms.js';
import { buildWorld } from './world.js';
import { Input, Player, CameraRig } from './player.js';
import { Guide, PathLights } from './guide.js';
import { ui } from './ui.js';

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
if (import.meta.env.DEV) window.__mv = { world, player, rig, guide, game, THREE, teleport };

function objective() {
  for (const r of world.rooms) {
    if (r.terminals && game.rages < 3) return { text: ROOMS[r.index].objective, target: r.terminals.find((t) => !t.raged).pos };
    if (r.fragment && !game.fragments.has(r.index)) return { text: ROOMS[r.index].objective, target: r.fragment.pos };
  }
  const shop = world.rooms[world.rooms.length - 1];
  if (!game.certificate) return { text: ROOMS[shop.index].objective, target: shop.toWorld(ROOMS[shop.index].counter.pos) };
  return { text: 'Revisiter librement le musée', target: null };
}

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const timer = new THREE.Timer();
let time = 0, routeT = 0;
renderer.setAnimationLoop((now) => {
  timer.update(now);
  const dt = Math.min(timer.getDelta(), 0.05);
  time += dt;

  if (input.hit('KeyG')) guide.toggle();
  if (input.hit('Tab')) ui.notebookOpen = !ui.notebookOpen;

  player.update(dt, input, rig.yaw, world.octree);
  const p = player.position;
  rig.update(dt, input, p.clone().setY(p.y + 1.5), world.octree);
  sun.position.set(p.x + 6, p.y + 14, p.z + 4);
  sun.target.position.copy(p);
  game.room = world.roomIndexAt(p.z);
  guide.update(dt, p, game);
  world.update(time, dt);

  const obj = objective();
  routeT -= dt;
  if (routeT <= 0) { routeT = 0.3; path.setRoute(obj.target ? world.route(p, obj.target) : []); }
  path.update(time);
  ui.hud({ room: game.room, objective: obj.text, fragments: game.fragments.size, total: TOTAL, seen: game.seen });

  renderer.render(scene, camera);
  input.endFrame();
});
