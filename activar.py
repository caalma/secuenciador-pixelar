#!/usr/bin/env python3
"""Secuenciador pixelar: servidor local para Linux, macOS y Windows.

Sirve la carpeta docs/ y abre el navegador. Solo necesita Python 3.7 o más.
  python3 activar.py                 (en Windows: py activar.py)
  python3 activar.py --audios RUTA   además sirve tus audios para SLURP y SLURPLIST
"""
import argparse
import ipaddress
import json
import os
import socket
import sys
import threading
import time
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import urlopen

RAIZ = os.path.dirname(os.path.abspath(__file__))
TITULO = b'<title>Secuenciador - Pixelar</title>'
PUBLICADA = 'https://caalma.github.io'


def titulo_y_descripcion(codigo, nombre):
    """Sale del primer comentario: '| TÍTULO · descripción' (o dentro de |- -|)."""
    texto = codigo.lstrip('\ufeff \t\r\n')
    linea = ''
    if texto.startswith('|'):
        linea = texto.lstrip('|- \t\r\n').split('\n')[0].split('-|')[0].strip()
    titulo, _, descripcion = linea.partition('·')
    titulo = titulo.strip() or nombre.replace('-', ' ').replace('_', ' ')
    if titulo.isupper():
        titulo = titulo.capitalize()
    return titulo, descripcion.strip()


def generar_catalogo(docs):
    """Escribe docs/catalog/index.json con las piezas de docs/exploraciones."""
    base = os.path.join(docs, 'exploraciones')
    piezas = []
    for carpeta, subcarpetas, archivos in os.walk(base):
        subcarpetas[:] = [d for d in subcarpetas if not d.startswith('.')]
        for archivo in archivos:
            nombre, extension = os.path.splitext(archivo)
            tipo = extension.lower()[1:]
            if archivo.startswith('.') or extension not in ('.pila', '.json'):
                continue
            ruta = os.path.join(carpeta, archivo)
            if os.path.islink(ruta):
                continue
            try:
                with open(ruta, encoding='utf-8-sig') as f:
                    codigo = f.read()
                if tipo == 'json':
                    codigo = json.loads(codigo)
                    codigo = codigo.get('codigo', '') if isinstance(codigo, dict) else ''
                titulo, descripcion = titulo_y_descripcion(str(codigo), nombre)
            except (OSError, ValueError) as e:
                print('AVISO: no incluyo %s (%s)' % (archivo, e))
                continue
            grupo = os.path.relpath(carpeta, base).replace(os.sep, '/')
            piezas.append({'titulo': titulo, 'descripcion': descripcion, 'tipo': tipo,
                           'grupo': '' if grupo == '.' else grupo,
                           'ruta': os.path.relpath(ruta, docs).replace(os.sep, '/')})
    piezas.sort(key=lambda p: (p['grupo'], p['titulo'].lower(), p['ruta']))
    nuevo = json.dumps(piezas, ensure_ascii=False, indent=1) + '\n'
    destino = os.path.join(docs, 'catalog', 'index.json')
    try:
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        if os.path.isfile(destino):
            with open(destino, encoding='utf-8') as f:
                if f.read() == nuevo:
                    return len(piezas)
        with open(destino, 'w', encoding='utf-8', newline='\n') as f:
            f.write(nuevo)
    except OSError as e:
        print('AVISO: no pude actualizar el catálogo (%s)' % e)
    return len(piezas)


class Manejador(SimpleHTTPRequestHandler):
    # tipos fijos: en algunos Windows el registro entrega .js como texto y la app no carga
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map, **{
        '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
        '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.pila': 'text/plain; charset=utf-8',
        '.svg': 'image/svg+xml', '.md': 'text/markdown; charset=utf-8', '.wav': 'audio/wav', '.flac': 'audio/flac', '.mp3': 'audio/mpeg',
        '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.opus': 'audio/ogg'})

    def __init__(self, *args, en_red=False, origenes=(), registro=False, **kw):
        self.en_red, self.origenes, self.registro = en_red, origenes, registro
        super().__init__(*args, **kw)

    def host_valido(self):
        # evita que una web ajena llegue al servidor con un nombre que apunte a esta máquina
        host = self.headers.get('Host', '')
        nombre = host[1:].split(']')[0] if host.startswith('[') else host.split(':')[0]
        if nombre.lower() == 'localhost':
            return True
        try:
            ip = ipaddress.ip_address(nombre)
        except ValueError:
            return False
        return self.en_red or ip.is_loopback

    def permitido(self, ruta):
        # nada oculto y nada que salga de la carpeta servida (ni con enlaces simbólicos)
        base = os.path.realpath(self.directory)
        real = os.path.realpath(ruta)
        try:
            if os.path.commonpath([base, real]) != base:
                return False
        except ValueError:
            return False
        relativa = os.path.relpath(real, base)
        return relativa == '.' or not any(p.startswith('.') for p in relativa.split(os.sep))

    def send_head(self):
        if not self.host_valido():
            self.send_error(403, 'Host no permitido')
            return None
        try:
            ruta = self.translate_path(self.path)
            if os.path.isdir(ruta) and self.path.split('?')[0].endswith('/'):
                ruta = os.path.join(ruta, 'index.html')
            if not self.permitido(ruta):
                self.send_error(404)
                return None
        except ValueError:  # por ejemplo, un byte nulo en la dirección
            self.send_error(400)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)
        return None

    def end_headers(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Cache-Control', 'no-cache')  # tras actualizar, se ven los archivos nuevos
        origen = getattr(self, 'headers', None) and self.headers.get('Origin')
        if origen in self.origenes:
            self.send_header('Access-Control-Allow-Origin', origen)
            self.send_header('Vary', 'Origin')
        super().end_headers()

    def log_message(self, formato, *args):
        if self.registro:
            super().log_message(formato, *args)


class Servidor(ThreadingHTTPServer):
    daemon_threads = True
    # en Windows, reutilizar la dirección deja que dos programas tomen el mismo puerto
    allow_reuse_address = os.name != 'nt'


def puerto_valido(texto):
    n = int(texto)
    if not 1024 <= n <= 65535:
        raise argparse.ArgumentTypeError('el puerto va de 1024 a 65535')
    return n


def ip_local():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(('192.0.2.1', 9))  # no envía nada: solo elige la interfaz de salida
            return s.getsockname()[0]
        except OSError:
            return None


def ya_activo(puerto):
    try:
        with urlopen('http://127.0.0.1:%d/' % puerto, timeout=1) as r:
            return TITULO in r.read(2000)
    except (OSError, ValueError):
        return False


def abrir(url):
    if not webbrowser.open(url):
        print('No pude abrir el navegador: copiá la dirección a mano.')


def fallo(mensaje):
    print('ERROR: ' + mensaje, file=sys.stderr)
    # al abrirlo con doble clic en Windows, que la ventana no se cierre sin leerse
    if os.name == 'nt' and sys.stdin and sys.stdin.isatty():
        input('Enter para cerrar...')
    sys.exit(1)


def crear(direccion, puerto, carpeta, **opciones):
    try:
        return Servidor((direccion, puerto), partial(Manejador, directory=carpeta, **opciones))
    except OSError as e:
        fallo('no pude usar el puerto %d (%s).\nCerrá el programa que lo ocupa o elegí otro con '
              '--puerto / --puerto-audios.' % (puerto, e.strerror or e))


def main():
    p = argparse.ArgumentParser(description='Sirve el Secuenciador pixelar en esta máquina.')
    p.add_argument('-p', '--puerto', type=puerto_valido, default=9500, help='por defecto 9500')
    p.add_argument('-a', '--audios', metavar='CARPETA', help='sirve también esta carpeta de audios')
    p.add_argument('--puerto-audios', type=puerto_valido, default=8000, help='por defecto 8000')
    p.add_argument('-n', '--sin-navegador', action='store_true', help='no abrir el navegador')
    p.add_argument('--red', action='store_true', help='permitir el acceso desde otros equipos de tu red')
    p.add_argument('-v', '--registro', action='store_true', help='mostrar cada pedido')
    p.add_argument('--solo-catalogo', action='store_true', help='actualizar la lista de piezas y salir')
    args = p.parse_args()

    docs = os.path.join(RAIZ, 'docs')
    if not os.path.isfile(os.path.join(docs, 'index.html')):
        fallo('no encuentro docs/index.html junto a este script.')
    if args.audios and not os.path.isdir(args.audios):
        fallo('no existe la carpeta de audios: ' + args.audios)

    cantidad = generar_catalogo(docs)
    if args.solo_catalogo:
        print('Catálogo: %d piezas' % cantidad)
        return

    url = 'http://localhost:%d' % args.puerto
    if not args.audios and not args.red and ya_activo(args.puerto):
        print('El secuenciador ya está activo en ' + url)
        if not args.sin_navegador:
            abrir(url)
        return

    direccion = '0.0.0.0' if args.red else '127.0.0.1'
    ip = ip_local() if args.red else None
    servidores = [crear(direccion, args.puerto, docs, en_red=args.red, registro=args.registro)]
    print('SECUENCIADOR PIXELAR\n  Abrir en esta máquina: ' + url)
    if args.audios:
        anfitriones = ['localhost', '127.0.0.1'] + ([ip] if ip else [])
        # solo la aplicación (local o publicada) puede leer los audios desde el navegador
        origenes = tuple('http://%s:%d' % (h, args.puerto) for h in anfitriones) + (PUBLICADA,)
        servidores.append(crear(direccion, args.puerto_audios, os.path.abspath(args.audios),
                                en_red=args.red, origenes=origenes, registro=args.registro))
        print('  Audios:  "http://localhost:%d/archivo.wav" SLURP' % args.puerto_audios)
    if args.red:
        print('  Desde otros equipos: http://%s:%d' % (ip or '<IP de esta máquina>', args.puerto))
        print('  AVISO: cualquiera en tu red puede ver estos archivos. Usalo solo en redes de confianza.')
    print('Ctrl+C para detener.')

    for s in servidores:
        threading.Thread(target=s.serve_forever, daemon=True).start()
    if not args.sin_navegador:
        abrir(url)
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print('\nDeteniendo...')
    finally:
        for s in servidores:
            s.shutdown()
            s.server_close()


if __name__ == '__main__':
    main()
