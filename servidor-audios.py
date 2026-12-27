#!/usr/bin/env python3
# Sirve los archivos de una carpeta para SLURP.  Uso: python3 servidor-audios.py [carpeta]
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

class ConCORS(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

carpeta = sys.argv[1] if len(sys.argv) > 1 else 'audios'
print(f'Sirviendo "{carpeta}" en http://localhost:8000/')
ThreadingHTTPServer(('127.0.0.1', 8000), partial(ConCORS, directory=carpeta)).serve_forever()
