
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// ==========================================
// ALTENSTEIG CITY - 3D GAME ENGINE
// ==========================================

const canvas = document.getElementById("gameCanvas");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7c8);
scene.fog = new THREE.Fog(0x9bb7c8, 90, 330);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  700
);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

// ==========================================
// LIGHTING
// ==========================================

const ambient = new THREE.HemisphereLight(
  0xdcecff,
  0x526044,
  2
);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffe3bd, 3);
sun.position.set(-80, 120, 70);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -120;
sun.shadow.camera.right = 120;
sun.shadow.camera.top = 120;
sun.shadow.camera.bottom = -120;
scene.add(sun);

// ==========================================
// MATERIALS
// ==========================================

const materials = {
  grass: new THREE.MeshStandardMaterial({ color: 0x526c48 }),
  road: new THREE.MeshStandardMaterial({ color: 0x303438 }),
  sidewalk: new THREE.MeshStandardMaterial({ color: 0x92918a }),
  white: new THREE.MeshStandardMaterial({ color: 0xe9e5d9 }),
  glass: new THREE.MeshStandardMaterial({
    color: 0x66899b,
    metalness: 0.35,
    roughness: 0.18
  }),
  tree: new THREE.MeshStandardMaterial({ color: 0x315c36 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x61442d })
};

// ==========================================
// HELPERS
// ==========================================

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
// WORLD
// ==========================================

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(600, 600),
  materials.grass
);

ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Roads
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
}

// Sidewalks
for (let i = -2; i <= 2; i++) {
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
  0xc3b9a7,
  0xaaa69e,
  0xd4c9b8,
  0x9aabb0,
  0xc5c1b6,
  0x858d91
];

function createBuilding(x, z, width, depth, height, index) {
  const group = new THREE.Group();

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: buildingColors[index % buildingColors.length],
    roughness: 0.9
  });

  addBox(
    group, 0, height / 2, 0,
    width, height, depth, wallMaterial
  );

  // Roof
  addBox(
    group, 0, height + 0.3, 0,
    width + 0.5, 0.6, depth + 0.5,
    new THREE.MeshStandardMaterial({ color: 0x45484b })
  );

  // Windows on front and back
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

// Generate city blocks
let buildingIndex = 0;

for (let x = -2; x <= 2; x++) {
  for (let z = -2; z <= 2; z++) {
    const centerX = x * 90;
    const centerZ = z * 90;

    if (x === 0 && z === 0) continue;

    const width = 24 + Math.random() * 12;
    const depth = 22 + Math.random() * 12;
    const height = 12 + Math.random() * 35;

    createBuilding(
      centerX + (Math.random() - 0.5) * 22,
      centerZ + (Math.random() - 0.5) * 22,
      width,
      depth,
      height,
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

  // Keep the main roads clear
  if (Math.abs(x % 90) < 14 || Math.abs(z % 90) < 14) {
    continue;
  }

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

const shirtMaterial = new THREE.MeshStandardMaterial({
  color: 0x252d3b
});

const pantsMaterial = new THREE.MeshStandardMaterial({
  color: 0x24262b
});

const shoeMaterial = new THREE.MeshStandardMaterial({
  color: 0x151515
});

function createPart(parent, geometry, material, x, y, z) {
  const part = new THREE.Mesh(geometry, material);
  part.position.set(x, y, z);
  part.castShadow = true;
  parent.add(part);
  return part;
}

// Torso
createPart(
  player,
  new THREE.CapsuleGeometry(0.48, 0.85, 5, 10),
  shirtMaterial,
  0, 1.65, 0
);

// Head
const head = createPart(
  player,
  new THREE.SphereGeometry(0.34, 20, 20),
  skinMaterial,
  0, 2.65, 0
);

// Neck
createPart(
  player,
  new THREE.CylinderGeometry(0.14, 0.16, 0.25, 12),
  skinMaterial,
  0, 2.25, 0
);

// Arms
const armGeometry = new THREE.CapsuleGeometry(0.14, 0.65, 4, 8);

const leftArm = createPart(
  player, armGeometry, shirtMaterial,
  -0.62, 1.7, 0
);

const rightArm = createPart(
  player, armGeometry, shirtMaterial,
  0.62, 1.7, 0
);

// Legs
const legGeometry = new THREE.CapsuleGeometry(0.19, 0.65, 4, 8);

const leftLeg = createPart(
  player, legGeometry, pantsMaterial,
  -0.23, 0.65, 0
);

const rightLeg = createPart(
  player, legGeometry, pantsMaterial,
  0.23, 0.65, 0
);

// Shoes
createPart(
  player,
  new THREE.BoxGeometry(0.38, 0.2, 0.55),
  shoeMaterial,
  -0.23, 0.15, -0.08
);

createPart(
  player,
  new THREE.BoxGeometry(0.38, 0.2, 0.55),
  shoeMaterial,
  0.23, 0.15, -0.08
);

player.position.set(0, 0, 0);

// ==========================================
// PLAYER MOVEMENT
// ==========================================

const clock = new THREE.Clock();

let velocityY = 0;
let onGround = true;
let jumping = false;
let running = false;
let walkTime = 0;

const gravity = 18;
const walkSpeed = 5;
const runSpeed = 9;

const joystick = document.getElementById("joystick");
const stick = document.getElementById("stick");

function getJoystickInput() {
  const left = parseFloat(stick.style.left || "36");
  const top = parseFloat(stick.style.top || "36");

  return {
    x: (left - 36) / 38,
    y: (top - 36) / 38
  };
}

document.getElementById("run").addEventListener(
  "pointerdown", () => running = true
);

document.getElementById("run").addEventListener(
  "pointerup", () => running = false
);

document.getElementById("run").addEventListener(
  "pointercancel", () => running = false
);

document.getElementById("jump").addEventListener(
  "pointerdown", () => {
    if (onGround) {
      velocityY = 7.5;
      onGround = false;
    }
  }
);

// Keyboard support
const keys = {};

window.addEventListener("keydown", event => {
  keys[event.key.toLowerCase()] = true;

  if (event.code === "Space" && onGround) {
    velocityY = 7.5;
    onGround = false;
  }
});

window.addEventListener("keyup", event => {
  keys[event.key.toLowerCase()] = false;
});

// ==========================================
// CAMERA CONTROL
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
  if (event.pointerId === lookPointer) {
    lookPointer = null;
  }
}

renderer.domElement.addEventListener("pointerup", stopLook);
renderer.domElement.addEventListener("pointercancel", stopLook);

// ==========================================
// SIMPLE TRAFFIC
// ==========================================

const cars = [];

const carColors = [
  0x202c3b, 0x8b2424, 0xb4b6b9,
  0x252525, 0xc6a35c
];

function createCar(x, z, direction) {
  const car = new THREE.Group();

  const color = new THREE.MeshStandardMaterial({
    color: carColors[Math.floor(Math.random() * carColors.length)],
    metalness: 0.45,
    roughness: 0.35
  });

  addBox(car, 0, 0.75, 0, 2, 0.8, 4, color);

  addBox(
    car, 0, 1.35, -0.15,
    1.65, 0.65, 2,
    materials.glass
  );

  car.position.set(x, 0, z);
  car.rotation.y = direction === "x" ? Math.PI / 2 : 0;

  scene.add(car);
  cars.push({ mesh: car, direction });
}

for (let i = 0; i < 8; i++) {
  createCar(
    -180 + i * 48,
    -12,
    "x"
  );
}

function updateTraffic(delta) {
  for (const car of cars) {
    if (car.direction === "x") {
      car.mesh.position.x += delta * 5;

      if (car.mesh.position.x > 250) {
        car.mesh.position.x = -250;
      }
    }
  }
}

// ==========================================
// GAME LOOP
// ==========================================

function updatePlayer(delta) {
  let input = getJoystickInput();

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

  const moving = length > 0.12;
  const speed = (running || keys["shift"]) ? runSpeed : walkSpeed;

  const forward = new THREE.Vector3(
    Math.sin(cameraYaw),
    0,
    -Math.cos(cameraYaw)
  );

  const right = new THREE.Vector3(
    Math.cos(cameraYaw),
    0,
    Math.sin(cameraYaw)
  );

  const movement = new THREE.Vector3()
    .addScaledVector(right, moveX)
    .addScaledVector(forward, -moveZ);

  if (movement.length() > 0) {
    movement.normalize();

    player.position.addScaledVector(
      movement,
      speed * delta
    );

    player.rotation.y = Math.atan2(
      movement.x,
      movement.z
    ) + Math.PI;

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

  // Gravity and jumping
  velocityY -= gravity * delta;
  player.position.y += velocityY * delta;

  if (player.position.y <= 0) {
    player.position.y = 0;
    velocityY = 0;
    onGround = true;
  }
}

function updateCamera(delta) {
  const target = player.position.clone();
  target.y += 2.1;

  const horizontalDistance =
    cameraDistance * Math.cos(cameraPitch);

  const cameraOffset = new THREE.Vector3(
    -Math.sin(cameraYaw) * horizontalDistance,
    2 + cameraDistance * Math.sin(cameraPitch),
    Math.cos(cameraYaw) * horizontalDistance
  );

  const desiredPosition = target.clone().add(cameraOffset);

  camera.position.lerp(
    desiredPosition,
    1 - Math.pow(0.001, delta)
  );

  camera.lookAt(target);
}

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  updatePlayer(delta);
  updateCamera(delta);
  updateTraffic(delta);

  renderer.render(scene, camera);
}

animate();

// ==========================================
// RESIZE
// ==========================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );
});

// Hide loading screen when the game engine starts
console.log("ALTENSTEIG CITY 3D ENGINE STARTED");
