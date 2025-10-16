from http.server import HTTPServer, BaseHTTPRequestHandler
import json
from datetime import datetime
import pytz
from urllib.parse import urlparse, parse_qs

# Doubly Circular Linked List Node
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None
        self.prev = None

# Doubly Circular Linked List
class DoublyCircularLinkedList:
    def __init__(self):
        self.head = None
        self.size = 0
    
    def append(self, value):
        new_node = Node(value)
        
        if not self.head:
            # First node - points to itself
            self.head = new_node
            new_node.next = new_node
            new_node.prev = new_node
        else:
            # Insert at the end
            tail = self.head.prev
            tail.next = new_node
            new_node.prev = tail
            new_node.next = self.head
            self.head.prev = new_node
        
        self.size += 1
    
    def get_node_at(self, index):
        """Get node at specific index"""
        if not self.head:
            return None
        
        current = self.head
        for _ in range(index % self.size):
            current = current.next
        
        return current
    
    def to_list(self):
        """Convert to regular list for display"""
        if not self.head:
            return []
        
        result = []
        current = self.head
        for _ in range(self.size):
            result.append(current.value)
            current = current.next
        
        return result

# Initialize clock structures
hours_list = DoublyCircularLinkedList()
for i in range(1, 13):  # 1-12 for 12-hour format
    hours_list.append(i)

minutes_list = DoublyCircularLinkedList()
for i in range(60):  # 0-59
    minutes_list.append(i)

seconds_list = DoublyCircularLinkedList()
for i in range(60):  # 0-59
    seconds_list.append(i)

# Alarm storage
alarms = []
alarm_id_counter = 1

# Available timezones
TIMEZONES = [
    "UTC",
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/Mexico_City",
    "America/Bogota",
    "America/Lima",
    "America/Santiago",
    "America/Sao_Paulo",
    "Europe/London",
    "Europe/Paris",
    "Europe/Berlin",
    "Europe/Madrid",
    "Europe/Rome",
    "Asia/Tokyo",
    "Asia/Shanghai",
    "Asia/Hong_Kong",
    "Asia/Singapore",
    "Asia/Dubai",
    "Australia/Sydney",
    "Pacific/Auckland",
]

class ClockAPIHandler(BaseHTTPRequestHandler):
    def _set_headers(self, status=200):
        self.send_response(status)
        self.send_header('Content-type', 'application/json')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS, PATCH')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def do_OPTIONS(self):
        self._set_headers()
    
    def do_GET(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        query_params = parse_qs(parsed_path.query)
        
        if path == '/api/time':
            # Get current time with timezone support
            timezone = query_params.get('timezone', ['UTC'])[0]
            
            try:
                tz = pytz.timezone(timezone)
                now = datetime.now(tz)
                
                hour_12 = now.hour % 12
                if hour_12 == 0:
                    hour_12 = 12
                
                response = {
                    'hour': hour_12,
                    'minute': now.minute,
                    'second': now.second,
                    'hour24': now.hour,
                    'period': 'AM' if now.hour < 12 else 'PM',
                    'timezone': timezone
                }
                
                self._set_headers()
                self.wfile.write(json.dumps(response).encode())
            except Exception as e:
                self._set_headers(400)
                self.wfile.write(json.dumps({'error': str(e)}).encode())
        
        elif path == '/api/timezones':
            # Return available timezones
            self._set_headers()
            self.wfile.write(json.dumps({'timezones': TIMEZONES}).encode())
        
        elif path == '/api/clock-structure':
            # Return information about the doubly circular linked list structure
            response = {
                'description': 'El reloj utiliza tres listas circulares dobles: una para horas (1-12), una para minutos (0-59) y una para segundos (0-59). Cada nodo tiene punteros next y prev, y el último nodo apunta al primero, creando una estructura circular perfecta para representar el tiempo.',
                'hours': hours_list.to_list(),
                'minutes_sample': minutes_list.to_list()[:10],  # First 10 minutes as sample
                'total_nodes': {
                    'hours': hours_list.size,
                    'minutes': minutes_list.size,
                    'seconds': seconds_list.size
                }
            }
            
            self._set_headers()
            self.wfile.write(json.dumps(response).encode())
        
        elif path == '/api/alarms':
            # Return all alarms
            self._set_headers()
            self.wfile.write(json.dumps({'alarms': alarms}).encode())
        
        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({'error': 'Not found'}).encode())
    
    def do_POST(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        if path == '/api/alarms':
            # Create new alarm
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data.decode())
            
            global alarm_id_counter
            
            new_alarm = {
                'id': alarm_id_counter,
                'hour': data.get('hour', 12),
                'minute': data.get('minute', 0),
                'label': data.get('label', 'Alarma'),
                'enabled': True
            }
            
            alarms.append(new_alarm)
            alarm_id_counter += 1
            
            self._set_headers(201)
            self.wfile.write(json.dumps(new_alarm).encode())
        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({'error': 'Not found'}).encode())
    
    def do_PATCH(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        # Match /api/alarms/{id}
        if path.startswith('/api/alarms/'):
            try:
                alarm_id = int(path.split('/')[-1])
                
                content_length = int(self.headers['Content-Length'])
                patch_data = self.rfile.read(content_length)
                data = json.loads(patch_data.decode())
                
                # Find and update the alarm
                for alarm in alarms:
                    if alarm['id'] == alarm_id:
                        if 'enabled' in data:
                            alarm['enabled'] = data['enabled']
                        
                        self._set_headers()
                        self.wfile.write(json.dumps(alarm).encode())
                        return
                
                self._set_headers(404)
                self.wfile.write(json.dumps({'error': 'Alarm not found'}).encode())
            except (ValueError, json.JSONDecodeError):
                self._set_headers(400)
                self.wfile.write(json.dumps({'error': 'Invalid request'}).encode())
        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({'error': 'Not found'}).encode())
    
    def do_DELETE(self):
        parsed_path = urlparse(self.path)
        path = parsed_path.path
        
        # Match /api/alarms/{id}
        if path.startswith('/api/alarms/'):
            try:
                alarm_id = int(path.split('/')[-1])
                
                global alarms
                alarms = [a for a in alarms if a['id'] != alarm_id]
                
                self._set_headers()
                self.wfile.write(json.dumps({'success': True}).encode())
            except ValueError:
                self._set_headers(400)
                self.wfile.write(json.dumps({'error': 'Invalid alarm ID'}).encode())
        else:
            self._set_headers(404)
            self.wfile.write(json.dumps({'error': 'Not found'}).encode())
    
    def log_message(self, format, *args):
        # Suppress default logging
        pass

def run_server(port=8000):
    server_address = ('', port)
    httpd = HTTPServer(server_address, ClockAPIHandler)
    print(f'[v0] Starting clock API server on port {port}...')
    print(f'[v0] Server running at http://localhost:{port}')
    print(f'[v0] Doubly Circular Lists initialized:')
    print(f'[v0]   - Hours: {hours_list.size} nodes (1-12)')
    print(f'[v0]   - Minutes: {minutes_list.size} nodes (0-59)')
    print(f'[v0]   - Seconds: {seconds_list.size} nodes (0-59)')
    httpd.serve_forever()

if __name__ == '__main__':
    run_server()
