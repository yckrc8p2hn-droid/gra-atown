
export function createNPCs(THREE, scene) {
  const npcs = [];

  const outfits = [
    0x263b58,
    0x70452f,
    0x343434,
    0x496b4c,
    0x825c82
  ];

  for (let i = 0; i < 12; i++) {
    const npc = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.28, 0.65, 4, 8),
      new THREE.MeshStandardMaterial({
        color: outfits[i % outfits.length]
      })
    );

    body.position.y = 0.75;
    npc.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xc99570 })
    );

    head.position.y = 1.35;
    npc.add(head);

    npc.position.set(
      Math.random() * 35 - 17,
      0,
      Math.random() * 35 - 17
    );

    scene.add(npc);

    npcs.push({
      mesh: npc,
      direction: Math.random() * Math.PI * 2,
      timer: 0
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
        Math.sin(npc.direction) * delta * 0.8;

      npc.mesh.position.z +=
        Math.cos(npc.direction) * delta * 0.8;

      npc.mesh.rotation.y = npc.direction;
    }
  }

  return { update, npcs };
}
