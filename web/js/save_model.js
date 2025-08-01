// Save
document.getElementById('saveBtn').addEventListener('click', async () => {
  const exampleData = "To są dane z aplikacji Three.js";
  console.log("[JS] Wysyłam do Pythona:", exampleData);

  if (window.pywebview) {
    const result = await window.pywebview.api.save_text_file(exampleData);
    alert("Python zwrócił: " + result);
  } else {
    console.warn("pywebview API nie dostępne (tryb przeglądarkowy?)");
  }
});