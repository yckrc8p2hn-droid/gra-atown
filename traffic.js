
export function createTraffic(THREE, scene) {
  const cars = [];

  const colors = [
    0x111111, 0xffffff, 0x990000,
    0x223366, 0x777777, 0xaaaaaa,
    0x183d2c, 0x8c672d
  ];

  const lanes = [-7, -5, 5, 7];

  function createCar(index) {
    const car = new THREE.Group();

    const color = colors[index % colors.length];

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.65, 3.8),
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.5,
        roughness: 0.3
      })
    );

    body.position.y = 0.65;
    car.add(body);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.7, 1.9),
      new THREE.MeshStandardMaterial({
        color: 0x263746,
        metalness: 0.4,
        roughness: 0.2
      })
    );

    cabin.position.set(0, 1.25, -0.2);
    car.add(cabin);

    const lane = lanes[index % lanes.length];

    car.position.set(
      -45 + Math.random() * 90,
      0,
      lane
    );

    if (lane > 0) {
      car.rotation.y = Math.PI;
    }

    scene.add(car);

    cars.push({
      mesh: car,
      lane,
      speed: 5 + Math.random() * 7,
      direction: lane > 0 ? -1 : 1
    });
  }

  for (let i = 0; i < 32; i++) {
    createCar(i);
  }

  function update(delta) {
    for (const car of cars) {
      car.mesh.position.x +=
        car.speed * car.direction * delta;

      if (car.direction > 0 && car.mesh.position.x > 45) {
        car.mesh.position.x = -45;
      }

      if (car.direction < 0 && car.mesh.position.x < -45) {
        car.mesh.position.x = 45;
      }
    }
  }

  return { update, cars };
}
