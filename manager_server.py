#!/usr/bin/env python3
import http.server, socketserver, json, os, urllib.parse, time, uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SNAPSHOT_FILE = ROOT / 'manager_snapshot_latest.json'
COMMANDS_FILE = ROOT / 'manager_commands_queue.json'
PORT = int(os.environ.get('MARINA_MANAGER_PORT', '8080'))

def now_iso():
    return time.strftime('%Y-%m-%dT%H:%M:%S')

def read_json(path, fallback):
    try:
        if path.exists():
            return json.loads(path.read_text(encoding='utf-8'))
    except Exception:
        pass
    return fallback

def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def json_response(self, data, status=200):
        raw = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query or '')

        if path in ('/api/ping', '/api/status'):
            self.json_response({'ok': True, 'server': 'marina_manager_server', 'time': now_iso()})
            return

        if path in ('/api/latest', '/api/snapshot'):
            if SNAPSHOT_FILE.exists():
                try:
                    data = json.loads(SNAPSHOT_FILE.read_text(encoding='utf-8'))
                except Exception as e:
                    data = {'error': 'snapshot non leggibile', 'detail': str(e), 'createdAt': now_iso()}
            else:
                data = {
                    'version': 'empty',
                    'createdAt': now_iso(),
                    'dateISO': time.strftime('%Y-%m-%d'),
                    'totals': {'items':0,'qty':0,'value':0,'saleMovements':0},
                    'topSeller': [], 'pKombi': [], 'categories': [], 'lowStock': [],
                    'tables': [], 'kds': [], 'movements': []
                }
            self.json_response(data)
            return

        if path == '/api/commands':
            after = qs.get('after', [''])[0]
            commands = read_json(COMMANDS_FILE, [])
            if after:
                try:
                    idx = next((i for i,c in enumerate(commands) if str(c.get('id')) == str(after)), -1)
                    commands = commands[idx+1:] if idx >= 0 else commands[-30:]
                except Exception:
                    commands = commands[-30:]
            self.json_response({'ok': True, 'commands': commands[-100:], 'count': len(commands[-100:])})
            return

        if path == '/manager':
            self.path = '/manager_mobile_bericht.html'
        super().do_GET()

    def do_POST(self):
        path = urllib.parse.urlparse(self.path).path
        length = int(self.headers.get('Content-Length', '0') or 0)
        raw = self.rfile.read(length)

        if path == '/api/snapshot':
            try:
                data = json.loads(raw.decode('utf-8')) if raw else {}
                data['_serverReceivedAt'] = now_iso()
                write_json(SNAPSHOT_FILE, data)
                self.json_response({'ok': True, 'savedAt': data['_serverReceivedAt']})
            except Exception as e:
                self.json_response({'ok': False, 'error': str(e)}, status=400)
            return

        if path in ('/api/kds_status', '/api/command'):
            try:
                cmd = json.loads(raw.decode('utf-8')) if raw else {}
                cmd.setdefault('action', 'kds_status')
                if cmd.get('action') == 'kds_status' and cmd.get('id') and not cmd.get('orderId'):
                    cmd['orderId'] = cmd.get('id')
                cmd['id'] = cmd.get('commandId') or str(uuid.uuid4())
                cmd['createdAt'] = now_iso()
                commands = read_json(COMMANDS_FILE, [])
                commands.append(cmd)
                commands = commands[-200:]
                write_json(COMMANDS_FILE, commands)
                # Manteniamo anche ultimo comando per debug/compatibilità.
                write_json(ROOT / 'manager_command_latest.json', cmd)
                self.json_response({'ok': True, 'commandId': cmd['id'], 'queued': len(commands)})
            except Exception as e:
                self.json_response({'ok': False, 'error': str(e)}, status=400)
            return

        self.send_error(404)

if __name__ == '__main__':
    os.chdir(ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('', PORT), Handler) as httpd:
        print('MARINA POS Manager Server')
        print('Server locale: http://localhost:%d' % PORT)
        print('POS dal server: http://localhost:%d/zlina_ready_centrale_pos.html' % PORT)
        print('Telefono: http://IP-DEL-POS:%d/manager' % PORT)
        print('Per chiudere: CTRL+C')
        httpd.serve_forever()
