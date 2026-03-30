import http.server
import socketserver
import webbrowser
import threading
import time
import os
from pathlib import Path

PORT = 8080
ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, format, *args):
        print("[ZLINA CORE]", format % args)

def open_browser():
    time.sleep(1.2)
    webbrowser.open(f"http://127.0.0.1:{PORT}/ZLINA_OS_2_0_SHELL.html")

if __name__ == "__main__":
    print(f"ZLINA CORE attivo su http://127.0.0.1:{PORT}")
    print("Chiudi questa finestra per arrestare il server.")
    threading.Thread(target=open_browser, daemon=True).start()
    with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
        httpd.serve_forever()
