import './style.css';
import * as THREE from 'three';
import { buildWorld } from './world.js';
import { Input, Player, CameraRig } from './player.js';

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
player.teleport(new THREE.Vector3(0, 0, -4));
if (import.meta.env.DEV) window.__mv = { world, player, rig, THREE };

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const timer = new THREE.Timer();
let time = 0;
renderer.setAnimationLoop((now) => {
  timer.update(now);
  const dt = Math.min(timer.getDelta(), 0.05);
  time += dt;
  player.update(dt, input, rig.yaw, world.octree);
  const p = player.position;
  rig.update(dt, input, p.clone().setY(p.y + 1.5), world.octree);
  sun.position.set(p.x + 6, p.y + 14, p.z + 4);
  sun.target.position.copy(p);
  world.update(time, dt);
  renderer.render(scene, camera);
  input.endFrame();
});
