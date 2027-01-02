// LIB: librerías en PilaCode, en docs/lib/<nombre>.pila (solo con servidor o publicada)
// Dentro de una librería, "::" define palabras públicas y ":" palabras privadas.
vm.libs = new Map();    // nombre → 'cargando' | 'cargada' (no se repiten cargas)
vm.deLib = new Map();   // palabra → cuerpo que definió una librería (GETT no las vuelca)

function leerLib(nombre) {
  if (location.protocol === 'file:')
    throw new Error('no está disponible al abrir index.html directamente; usá un servidor (activar.sh)');
  if (!/^[\wáéíóúñÁÉÍÓÚÑ\/-]+$/.test(nombre)) throw new Error('nombre de librería no válido: ' + nombre);
  // sincrónico a propósito: la línea siguiente ya puede usar las palabras
  const pedido = new XMLHttpRequest();
  try {
    pedido.open('GET', 'lib/' + nombre + '.pila?t=' + Date.now(), false);
    pedido.send();
  } catch { throw new Error('no se pudo leer lib/' + nombre + '.pila (¿está activo el servidor?)'); }
  if (pedido.status !== 200) throw new Error('no se encontró lib/' + nombre + '.pila');
  return pedido.responseText;
}

function* cargarLib(m, nombre) {
  nombre = nombre.replace(/\.pila$/i, '');
  if (m.libs.has(nombre)) return;
  const codigo = leerLib(nombre);
  const tokens = m.tokenizar(codigo);
  m.anotar(codigo);
  const antes = [new Map(m.usuario), new Map(m.libs), new Map(m.deLib), new Map(m.docs)];
  const grupoPrevio = m.grupo;
  m.grupo = nombre;
  m.libs.set(nombre, 'cargando');
  try {
    const privadas = new Set(), publicas = new Set();
    tokens.forEach((t, i) => {
      if (t === ':') privadas.add(tokens[i + 1]);
      if (t === '::') publicas.add(tokens[i + 1]);
    });
    for (const n of publicas) {
      if (privadas.has(n)) throw new Error(n + ' está definida con : y con ::');
      if (m.palabras.has(n)) m.aviso('⚠ LIB ' + nombre + ': ' + n + ' tapa una palabra del sistema');
      else if (m.usuario.has(n)) m.aviso('⚠ LIB ' + nombre + ': ' + n + ' reemplaza una definición anterior');
    }
    // las privadas se renombran a nombre@lib: no chocan con nada de afuera
    const propio = t => privadas.has(t) ? t + '@' + nombre : t;
    const base = m.pila.length;
    yield* m.tarea(tokens.map(propio), 1);
    m.pila.length = base;
    const nuevas = [...publicas, ...[...privadas].map(propio)].filter(n => m.usuario.has(n));
    for (const n of nuevas) {
      m.deLib.set(n, m.usuario.get(n));
      for (const t of m.usuario.get(n))
        if (!m.usuario.has(t) && !m.palabras.has(t) && ![':', '::', ';', '[', ']'].includes(t)) m.avisar(t);
    }
  } catch (e) {
    // todo o nada: no quedan definiciones a medias
    [m.usuario, m.libs, m.deLib, m.docs] = antes;
    m.alDocumentar?.();
    throw new Error(nombre + ': ' + e.message);
  } finally { m.grupo = grupoPrevio; }
  m.libs.set(nombre, 'cargada');
}

// quita todo lo que definieron las librerías (lo que hayas redefinido vos, queda)
function quitarLibs(m) {
  const fuera = new Set([...m.deLib].filter(([n, t]) => m.usuario.get(n) === t).map(([n]) => n));
  const vistas = new Set();
  const usa = tokens => tokens.some(t => fuera.has(t) ||
    (m.usuario.has(t) && !vistas.has(t) && !!vistas.add(t) && usa(m.usuario.get(t))));
  for (const s of App.sequencers)
    for (const [nombre, c] of s.cadas || []) {
      vistas.clear();
      if (usa(c.b)) m.aviso('⚠ LIBRESET: el CADA "' + nombre + '" de la pista ' + s.id + ' usa palabras de librería');
    }
  for (const n of fuera) m.usuario.delete(n);
  for (const [n, d] of m.docs) if (m.libs.has(d.grupo)) m.docs.delete(n);
  m.libs.clear();
  m.deLib.clear();
  m.alDocumentar?.();
}

vm.usar({
  nombre: 'librerias',
  palabras: {
    LIB: m => cargarLib(m, String(m.pop())),
    LIBLS: m => m.push([...m.libs.keys()].join(',')),
    _LIBLS: m => escribir('_LIBLS', texto([...m.libs.keys()].join(','))),
    _LIBINC: m => escribir('_LIBINC', leerLib(String(m.pop()).replace(/\.pila$/i, '')).trimEnd(), 1),
    LIBRESET: m => quitarLibs(m)
  },
  ayuda: {
    LIB: '"nombre" →  carga lib/nombre.pila (una sola vez; requiere servidor)',
    LIBLS: '→ "a,b"  librerías cargadas', _LIBLS: 'escribe en el código las librerías cargadas',
    _LIBINC: '"nombre" →  escribe en el código el contenido de la librería',
    LIBRESET: 'olvida las librerías cargadas y sus palabras',
    '::': ':: NOMBRE | ayuda  ... ;  →  define una palabra pública y la suma a la ayuda'
  }
});

// al iniciar se carga lib/inicio.pila
window.addEventListener('load', () => {
  if (location.protocol === 'file:') return;
  vm.mensajes = [];
  const error = vm.eval('"inicio" LIB');
  const avisos = vm.mensajes;
  vm.mensajes = null;
  if (error || avisos.length) vm.decir([error && '✗ ' + error, ...avisos].filter(Boolean).join('\n'));
});
