
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { createTraffic } from "./traffic.js";
import { createNPCs } from "./npcs.js";

// ==========================================
// ALTENSTEIG CITY - GAME ENGINE
// ==========================================

const canvas = document.getElementById("gameCanvas");

if (!canvas) {
  throw new Error("gameCanvas wurde in index.html nicht gefunden.");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7c8);
scene.fog = new THREE.Fog(0x9bb7c8, 90, 330);

const camera = new THREE.PerspectiveCamera(
  65, window.innerWidth / window.innerHeight, 0.1, 700
);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

// ==========================================
// LIGHTING
// ==========================================

scene.add(new THREE.HemisphereLight(0xdcecff, 0x526044, 2));

const sun = new THREE.DirectionalLight(0xffe3bd, 3);
sun.position.set(-80, 120, 70);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -120;
sun.shadow.camera.right = 120;
sun.shadow.camera.top = 120;
sun.shadow.camera.bottom = -120;
scene.add(sun);

// ==========================================
// MATERIALS AND HELPERS
// ==========================================

const materials = {
  grass: new THREE.MeshStandardMaterial({ color: 0x526c48 }),
  road: new THREE.MeshStandardMaterial({ color: 0x303438 }),
  sidewalk: new THREE.MeshStandardMaterial({ color: 0x92918a }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x66899b,
    metalness: 0.35,
    roughness: 0.18
  }),
  tree: new THREE.MeshStandardMaterial({ color: 0x315c36 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x61442d })
};

function addBox(parent, x, y, z, w, h, d, material) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// ==========================================
// GROUND AND ROADS
// ==========================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(600, 600),
  materials.grass
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

for (let i = -2; i <= 2; i++) {
  const roadX = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 500),
    materials.road
  );
  roadX.rotation.x = -Math.PI / 2;
  roadX.position.set(i * 90, 0.025, 0);
  scene.add(roadX);

  const roadZ = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 18),
    materials.road
  );
  roadZ.rotation.x = -Math.PI / 2;
  roadZ.position.set(0, 0.03, i * 90);
  scene.add(roadZ);

  for (const side of [-1, 1]) {
    const sidewalkX = new THREE.Mesh(
      new THREE.PlaneGeometry(3, 500),
      materials.sidewalk
    );
    sidewalkX.rotation.x = -Math.PI / 2;
    sidewalkX.position.set(i * 90 + side * 10.5, 0.06, 0);
    scene.add(sidewalkX);

    const sidewalkZ = new THREE.Mesh(
      new THREE.PlaneGeometry(500, 3),
      materials.sidewalk
    );
    sidewalkZ.rotation.x = -Math.PI / 2;
    sidewalkZ.position.set(0, 0.06, i * 90 + side * 10.5);
    scene.add(sidewalkZ);
  }
}

// ==========================================
// BUILDINGS
// ==========================================

const buildingColors = [
  0xc3b9a7, 0xaaa69e, 0xd4c9b8,
  0x9aabb0, 0xc5c1b6, 0x858d91
];

function createBuilding(x, z, width, depth, height, index) {
  const group = new THREE.Group();

  const wall = new THREE.MeshStandardMaterial({
    color: buildingColors[index % buildingColors.length],
    roughness: 0.9
  });

  addBox(group, 0, height / 2, 0, width, height, depth, wall);

  addBox(
    group, 0, height + 0.3, 0,
    width + 0.5, 0.6, depth + 0.5,
    new THREE.MeshStandardMaterial({ color: 0x45484b })
  );

  const floors = Math.floor(height / 3.2);
  const columns = Math.max(2, Math.floor(width / 2.8));

  for (let floor = 0; floor < floors; floor++) {
    for (let col = 0; col < columns; col++) {
      const wx = -width / 2 + 1.3 + col * 2.5;
      const wy = 2 + floor * 3.2;
      if (wx > width / 2 - 0.4) continue;

      addBox(group, wx, wy, depth / 2 + 0.015,
        1.15, 1.65, 0.06, materials.glass);

      addBox(group, wx, wy, -depth / 2 - 0.015,
        1.15, 1.65, 0.06, materials.glass);
    }
  }

  group.position.set(x, 0, z);
  scene.add(group);
}

let buildingIndex = 0;

for (let x = -2; x <= 2; x++) {
  for (let z = -2; z <= 2; z++) {
    if (x === 0 && z === 0) continue;

    createBuilding(
      x * 90 + (Math.random() - 0.5) * 22,
      z * 90 + (Math.random() - 0.5) * 22,
      24 + Math.random() * 12,
      22 + Math.random() * 12,
      12 + Math.random() * 35,
      buildingIndex++
    );
  }
}

// ==========================================
// TREES
// ==========================================

function createTree(x, z) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.5, 3, 8),
    materials.trunk
  );
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  tree.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 10, 10),
    materials.tree
  );
  leaves.position.y = 4;
  leaves.castShadow = true;
  tree.add(leaves);

  tree.position.set(x, 0, z);
  scene.add(tree);
}

for (let i = 0; i < 80; i++) {
  const x = (Math.random() - 0.5) * 450;
  const z = (Math.random() - 0.5) * 450;

  if (Math.abs(x % 90) < 14 || Math.abs(z % 90) < 14) continue;
  createTree(x, z);
}

// ==========================================
// PLAYER CHARACTER
// ==========================================

const player = new THREE.Group();
scene.add(player);

const skinColors = [0xe3b995, 0xb77b52, 0x70442f];
const skinIndex = Math.max(
  0,
  Math.min(2, Number(localStorage.getItem("altensteigSkin") || 1) - 1)
);

const skinMaterial = new THREE.MeshStandardMaterial({
  color: skinColors[skinIndex]
});

const shirtMaterial = new THREE.MeshStandardMaterial({ color: 0x252d3b });
const pantsMaterial = new THREE.MeshStandardMaterial({ color: 0x24262b });
const shoeMaterial = new THREE.MeshStandardMaterial({ color: 0x151515 });

function createPart(parent, geometry, material, x, y, z) {
  const part = new THREE.Mesh(geometry, material);
  part.position.set(x, y, z);
  part.castShadow = true;
  parent.add(part);
  return part;
}

createPart(player, new THREE.CapsuleGeometry(0.48, 0.85, 5, 10),
  shirtMaterial, 0, 1.65, 0);

createPart(player, new THREE.SphereGeometry(0.34, 20, 20),
  skinMaterial, 0, 2.65, 0);

createPart(player, new THREE.CylinderGeometry(0.14, 0.16, 0.25, 12),
  skinMaterial, 0, 2.25, 0);

const leftArm = createPart(player,
  new THREE.CapsuleGeometry(0.14, 0.65, 4, 8),
  shirtMaterial, -0.62, 1.7, 0);

const rightArm = createPart(player,
  new THREE.CapsuleGeometry(0.14, 0.65, 4, 8),
  shirtMaterial, 0.62, 1.7, 0);

const leftLeg = createPart(player,
  new THREE.CapsuleGeometry(0.19, 0.65, 4, 8),
  pantsMaterial, -0.23, 0.65, 0);

const rightLeg = createPart(player,
  new THREE.CapsuleGeometry(0.19, 0.65, 4, 8),
  pantsMaterial, 0.23, 0.65, 0);

createPart(player, new THREE.BoxGeometry(0.38, 0.2, 0.55),
  shoeMaterial, -0.23, 0.15, -0.08);

createPart(player, new THREE.BoxGeometry(0.38, 0.2, 0.55),
  shoeMaterial, 0.23, 0.15, -0.08);

player.position.set(0, 0, 0);

// ==========================================
// TRAFFIC AND PEOPLE
// ==========================================

const traffic = createTraffic(THREE, scene);
const npcSystem = createNPCs(THREE, scene);

// ==========================================
// PLAYER CONTROLS
// ==========================================

const clock = new THREE.Clock();

let velocityY = 0;
let onGround = true;
let running = false;
let walkTime = 0;

const gravity = 18;
const walkSpeed = 5;
const runSpeed = 9;

const stick = document.getElementById("stick");

function getJoystickInput() {
  if (!stick) return { x: 0, y: 0 };

  const left = parseFloat(stick.style.left || "36");
  const top = parseFloat(stick.style.top || "36");

  return {
    x: (left - 36) / 38,
    y: (top - 36) / 38
  };
}

const runButton = document.getElementById("run");
const jumpButton = document.getElementById("jump");

if (runButton) {
  runButton.addEventListener("pointerdown", () => running = true);
  ["pointerup", "pointercancel", "pointerleave"].forEach(type => {
    runButton.addEventListener(type, () => running = false);
  });
}

function jump() {
  if (onGround) {
    velocityY = 7.5;
    onGround = false;
  }
}

if (jumpButton) {
  jumpButton.addEventListener("pointerdown", jump);
}

const keys = {};

window.addEventListener("keydown", event => {
  keys[event.key.toLowerCase()] = true;
  if (event.code === "Space") jump();
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

// ==========================================
// CAMERA
// ==========================================

let cameraYaw = 0;
let cameraPitch = 0.18;
let cameraDistance = 7;
let lookPointer = null;
let previousX = 0;
let previousY = 0;

renderer.domElement.addEventListener("pointerdown", event => {
  if (event.clientX > window.innerWidth * 0.45) {
    lookPointer = event.pointerId;
    previousX = event.clientX;
    previousY = event.clientY;
    renderer.domElement.setPointerCapture(event.pointerId);
  }
});

renderer.domElement.addEventListener("pointermove", event => {
  if (event.pointerId !== lookPointer) return;

  const dx = event.clientX - previousX;
  const dy = event.clientY - previousY;

  cameraYaw -= dx * 0.006;
  cameraPitch += dy * 0.003;
  cameraPitch = THREE.MathUtils.clamp(cameraPitch, -0.1, 0.65);

  previousX = event.clientX;
  previousY = event.clientY;
});

function stopLook(event) {
  if (event.pointerId === lookPointer) lookPointer = null;
}

renderer.domElement.addEventListener("pointerup", stopLook);
renderer.domElement.addEventListener("pointercancel", stopLook);

// ==========================================
// UPDATE PLAYER
// ==========================================

function updatePlayer(delta) {
  const input = getJoystickInput();

  let moveX = input.x;
  let moveZ = input.y;

  if (keys["w"] || keys["arrowup"]) moveZ = -1;
  if (keys["s"] || keys["arrowdown"]) moveZ = 1;
  if (keys["a"] || keys["arrowleft"]) moveX = -1;
  if (keys["d"] || keys["arrowright"]) moveX = 1;

  const length = Math.hypot(moveX, moveZ);

  if (length > 1) {
    moveX /= length;
    moveZ /= length;
  }

  const speed = (running || keys["shift"]) ? runSpeed : walkSpeed;

  const forward = new THREE.Vector3(
    Math.sin(cameraYaw), 0, -Math.cos(cameraYaw)
  );

  const right = new THREE.Vector3(
    Math.cos(cameraYaw), 0, Math.sin(cameraYaw)
  );

  const movement = new THREE.Vector3()
    .addScaledVector(right, moveX)
    .addScaledVector(forward, -moveZ);

  if (movement.length() > 0.12) {
    movement.normalize();
    player.position.addScaledVector(movement, speed * delta);

    player.rotation.y = Math.atan2(movement.x, movement.z) + Math.PI;

    walkTime += delta * speed;
    const swing = Math.sin(walkTime * 1.6) * 0.55;

    leftArm.rotation.x = swing;
    rightArm.rotation.x = -swing;
    leftLeg.rotation.x = -swing;
    rightLeg.rotation.x = swing;
  } else {
    leftArm.rotation.x *= 0.8;
    rightArm.rotation.x *= 0.8;
    leftLeg.rotation.x *= 0.8;
    rightLeg.rotation.x *= 0.8;
  }

  velocityY -= gravity * delta;
  player.position.y += velocityY * delta;

  if (player.position.y <= 0) {
    player.position.y = 0;
    velocityY = 0;
    onGround = true;
  }
}

// ==========================================
// UPDATE CAMERA
// ==========================================

function updateCamera(delta) {
  const target = player.position.clone();
  target.y += 2.1;

  const horizontalDistance = cameraDistance * Math.cos(cameraPitch);

  const offset = new THREE.Vector3(
    -Math.sin(cameraYaw) * horizontalDistance,
    2 + cameraDistance * Math.sin(cameraPitch),
    Math.cos(cameraYaw) * horizontalDistance
  );

  camera.position.lerp(
    target.clone().add(offset),
    1 - Math.pow(0.001, delta)
  );

  camera.lookAt(target);
}

// ==========================================
// MAIN GAME LOOP
// ==========================================

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  updatePlayer(delta);
  updateCamera(delta);

  traffic.update(delta);
  npcSystem.update(delta);

  renderer.render(scene, camera);
}

animate();

// ==========================================
// RESIZE
// ==========================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});

console.log("ALTENSTEIG CITY gestartet!");
