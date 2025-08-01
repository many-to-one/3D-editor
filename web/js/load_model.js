document.getElementById('loadBtn').addEventListener('click', async () => {
  if (!window.pywebview) {
    alert("pywebview API niedostępne!");
    return;
  }

  const result = await window.pywebview.api.open_model_file();
  if (!result) {
    alert("Anulowano wybór pliku");
    return;
  }

  const { name, data } = result;
  const blob = base64ToBlob(data, 'model/gltf-binary');
  const url = URL.createObjectURL(blob);

  const loader = new THREE.GLTFLoader();
  
    loader.load(url, (gltf) => {
        gltf.scene.position.set(0, 0, 0); // <- Ustawienie pozycji modelu
        scene.add(gltf.scene);
        alert("Model wczytany: " + name);
        }, undefined, (err) => {
        console.error("Błąd ładowania GLB:", err);
    });


});

function base64ToBlob(base64, type = "application/octet-stream") {
  const binary = atob(base64);
  const len = binary.length;
  const buffer = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    buffer[i] = binary.charCodeAt(i);
  }
  return new Blob([buffer], { type });
}
