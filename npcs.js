
export function createNPCs(THREE, scene) {
  const npcs = [];
  const colors = [
    0x263b58, 0x70452f, 0x343434,
    0x496b4c, 0x825c82, 0xb5a078
  ];

  for (let i = 0; i < 40; i++) {
    const npc = new THREE.Group();

    const outfit = new THREE.MeshStandardMaterial({
      color: colors[i % colors.length]
    });

    const skin = new THREE.MeshStandardMaterial({
      color: [0xe3b995, 0xb77b52, 0x70442f][i % 3]
    });

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.25, 0.65, 4, 8),
      outfit
    );
    body.position.y = 0.75;
    npc.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.21, 12, 12),
      skin
    );
    head.position.y = 1.35;
    npc.add(head);

    const lane = i % 2 === 0 ? 13 : -13;

    npc.position.set(
      Math.random() * 100 - 50,
      0,
      lane + Math.random() * 5 - 2.5
    );

    scene.add(npc);

    npcs.push({
      mesh: npc,
      direction: Math.random() * Math.PI * 2,
      timer: Math.random() * 4
    });
  }

  function update(delta) {
    for (const npc of npcs) {
      npc.timer -= delta;

      if (npc.timer <= 0) {
        npc.direction = Math.random() * Math.PI * 2;
        npc.timer = 2 + Math.random() * 4;
      }

      npc.mesh.position.x +=
        Math.sin(npc.direction) * delta * 0.65;

      npc.mesh.position.z +=
        Math.cos(npc.direction) * delta * 0.65;

      npc.mesh.rotation.y = npc.direction;
    }
  }

  return { update, npcs };
}
