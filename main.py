import webview
import os

from tkinter import Tk, filedialog
import base64


class Api:
    def save_text_file(self, content):
        print("[PYTHON] Otrzymano treść:", content)
        with open("output.txt", "w", encoding="utf-8") as f:
            f.write(content)
        return "Zapisano do output.txt"
    
    def open_model_file(self):
        print("[PYTHON] Otwieranie okna wyboru pliku...")
        root = Tk()
        root.withdraw()
        file_path = filedialog.askopenfilename(filetypes=[("GLB Files", "*.glb")])
        if not file_path:
            return None

        with open(file_path, "rb") as f:
            data = base64.b64encode(f.read()).decode("utf-8")

        print(f"[PYTHON] Wczytano model: {file_path}")
        return {"name": os.path.basename(file_path), "data": data}

# Ścieżka do folderu z HTML
html_path = os.path.abspath("web/index.html")
api = Api()

# Tworzymy okno
webview.create_window(
    title="3D Editor",
    url=f"file://{html_path}",
    width=1200,
    height=800,
    resizable=True,
    js_api=api  # <---- Rejestracja API
)

# Start aplikacji
webview.start(debug=True)
