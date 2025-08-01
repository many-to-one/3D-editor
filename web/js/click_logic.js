const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const points = [];
const pointMeshes = [];
const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
let lineGeometry = new THREE.BufferGeometry();
let line = new THREE.Line(lineGeometry, lineMaterial);
scene.add(line);

const clickPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
let isClosed = false;

// 👈 Klikanie lewym przyciskiem – dodawanie punktów
renderer.domElement.addEventListener('click', (event) => {
  if (event.button !== 0 || isClosed) return;

  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const point = new THREE.Vector3();
  raycaster.ray.intersectPlane(clickPlane, point);

  addPoint(point);
});

function addPoint(pos) {
  points.push(pos.clone());

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x00ff00 })
  );
  sphere.position.copy(pos);
  scene.add(sphere);
  pointMeshes.push(sphere);

  checkClosure();
  updateLine();
}

function updateLine() {
  const positions = [];

  for (let i = 0; i < points.length; i++) {
    positions.push(points[i].x, points[i].y, points[i].z);
  }

  if (isClosed && points.length > 2) {
    // domknij linię
    positions.push(points[0].x, points[0].y, points[0].z);
  }

  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  lineGeometry.computeBoundingSphere();
  line.geometry.attributes.position.needsUpdate = true;
}

function checkClosure() {
  if (points.length >= 3) {
    const dist = points[points.length - 1].distanceTo(points[0]);
    if (dist < 0.1) {
      isClosed = true;
    }
  }
}

// 👈 Prawy klik – rozłącz figurę
renderer.domElement.addEventListener('contextmenu', (event) => {
  event.preventDefault();

  if (!isClosed) return;

  const confirmed = confirm("Czy chcesz rozłączyć figurę?");
  if (confirmed) {
    isClosed = false;
    updateLine();  // usunięcie zamknięcia
  }
});

// 👈 Przeciąganie punktów
let draggingPoint = null;
let dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
let dragOffset = new THREE.Vector3();

renderer.domElement.addEventListener('mousedown', (event) => {
  if (event.button !== 0) return;

  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(pointMeshes);

  if (intersects.length > 0) {
    draggingPoint = intersects[0].object;
    dragPlane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1), draggingPoint.position);
    const intersection = new THREE.Vector3();
    raycaster.ray.intersectPlane(dragPlane, intersection);
    dragOffset.subVectors(draggingPoint.position, intersection);
  }
});

renderer.domElement.addEventListener('mousemove', (event) => {
  if (!draggingPoint) return;

  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersection = new THREE.Vector3();
  if (raycaster.ray.intersectPlane(dragPlane, intersection)) {
    intersection.add(dragOffset);
    draggingPoint.position.copy(intersection);

    const index = pointMeshes.indexOf(draggingPoint);
    if (index !== -1) {
      points[index].copy(intersection);
      updateLine();
    }
  }
});

renderer.domElement.addEventListener('mouseup', () => {
  draggingPoint = null;
});
