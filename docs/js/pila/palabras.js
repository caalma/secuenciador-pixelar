// Palabras del sintetizador. Actúan sobre la pista enfocada.
const vm = new Maquina();
const foco = () => {
  const s = App.sequencers.includes(vm.objetivo) ? vm.objetivo : App.sequencers[App.focusedIndex];
  if (!s) throw new Error('no hay pista enfocada');
  return s;
};
const porId = id => App.sequencers.findIndex(s => s.id === String(id));
const bool = m => m.num() !== 0;
const esLiteral = t => t !== undefined && t !== ']' && !vm.palabras.has(t) && !vm.usuario.has(t);
// Nombre de pista opcional: se toma de la pila si es una pista que existe. Si justo antes de la
// palabra se escribió un texto que no lo es, es un error; si no, vale la pista en foco.
function pistaOpcional(m) {
  const previo = m.previo; // se lee antes: foco() y pop no lo cambian
  if (m.pila.length) {
    const i = porId(m.pila[m.pila.length - 1]);
    if (i >= 0) { m.pop(); return { pista: App.sequencers[i], usa: 1 }; }
    if (esLiteral(previo)) throw new Error('no existe la pista ' + String(m.pop()).replace(/^"|"$/g, ''));
  }
  return { pista: foco(), usa: 0 };
}
// las palabras que empiezan con "_" anotan qué escribir; el panel lo hace al terminar
const escribir = (palabra, texto, usa = 0) => (vm.pedidos = vm.pedidos || []).push({ palabra, texto, usa });
const opcion = (m, lista) => {
  const v = String(m.pop()).toLowerCase();
  if (!lista.some(o => o.value === v)) throw new Error('opciones: ' + lista.map(o => o.value).join(' '));
  return v;
};
const lista = v => String(v).split(',').map(x => x.trim()).filter(Boolean)
  .map(x => clamp(Math.round(vm.num(x)), 0, 255));
const poner = (s, datos) => { s.grid.data.set(datos); s.view.markDirty(); };

// palabra -> [control de la vista, clave en getState, explicación], tomado del registro
const SLIDERS = Object.fromEntries(Params.filter(p => !p.opciones).map(p => [p.palabra, [p.ctl, p.clave, p.ayuda]]));
const sliders = { nombre: 'controles', palabras: {}, ayuda: {} };
for (const [n, [sl, , rango]] of Object.entries(SLIDERS)) {
  sliders.palabras[n] = m => foco().view[sl].setValue(m.num(), true);
  sliders.ayuda[n] = 'n →  ' + rango;
}
vm.usar(sliders);

// el intérprete no entiende escapes: las comillas internas se quitan
const texto = v => '"' + String(v).replace(/"/g, '') + '"';

// estado completo: palabras definidas, ajustes globales y pistas
function codigoCompleto() {
  // las de librerías no se vuelcan: alcanza con volver a pedirlas
  const libs = [...vm.libs.keys()].map(n => texto(n) + ' LIB');
  const definidas = [...vm.usuario].filter(([n, t]) => vm.deLib.get(n) !== t)
    .map(([nombre, t]) => {
      const d = vm.docs.get(nombre);
      return d?.grupo === 'Propias'
        ? [':: ' + nombre + (d.texto ? ' | ' + d.texto : ''), ' ' + [...t, ';'].join(' ')].join('\n')
        : [':', nombre, ...t, ';'].join(' ');
    });
  const globales = [
    `${App.globalVolSlider.value} VOL  ${Compresor.umbral} CMPUMB  ${Compresor.proporcion} CMPPRO`,
    `${+App.autoSync} SYNC  ${+Reloj.audio} RELOJ  ${document.getElementById('rec-rate').value} RATE  ${texto(Recorder.filename)} RECNAME`,
    Object.entries(Tema.valores).map(([k, v]) => `${v} ${k}`).join('  ')
  ];
  return [...libs, ...definidas, ...globales, ...App.sequencers.map(codigoDe)].filter(Boolean).join('\n');
}

const idsPistas = () => App.sequencers.map(s => s.id).join(',');

function codigoDe(s) {
  const e = s.getState(), n = v => Math.round(v * 1000) / 1000;
  const linea = g => Params.filter(p => p.grupo === g)
    .map(p => (p.opciones ? e[p.clave] : n(e[p.clave])) + ' ' + p.palabra).join('  ');
  return [
    texto(s.id) + ' NVO',
    `${e.width}x${e.height} MAT`,
    `"${e.pixelData.join(',')}" DATOS`,
    linea('matriz'),
    linea('sonido'),
    linea('fx'),
    `${+e.isReversed} REV  ${+e.mute} MUTE  ${+e.solo} SOLO  ${+!e.ctrlHidden} CTRL  ${+e.cabeza} CAB  ${+s.isPlaying} PLAY`
  ].concat([...(s.cadas || [])].map(([k, c]) => `${c.n} [ ${c.b.join(' ')} ] ${k} CADA`)).join('  ');
}

// palabras de los selectores: validan la opción y aplican su efecto solo si cambia
function ponerControles(ver, s) { if (s.view.abierta() !== ver) s.view.toggleControls(); }

function elegir(m, clave) {
  const p = Params.find(x => x.clave === clave), vista = foco().view;
  const v = opcion(m, p.opciones()), antes = vista[p.ctl].value;
  vista[p.ctl].value = v;
  if (v !== antes || clave === 'filterMode') p.aplicar(vista, v);
}

vm.usar({
  nombre: 'pistas',
  palabras: {
    FOC: m => {
      const id = m.pop(), i = porId(id);
      if (i < 0) throw new Error('no existe la pista ' + id);
      if (vm.objetivo) vm.objetivo = App.sequencers[i];
      else App.setFocused(i);
    },
    NVO: m => {
      const id = String(m.pop()), i = porId(id);
      if (i >= 0) App.setFocused(i); else App.addSequencer({ id }, false);
      if (vm.objetivo) vm.objetivo = App.sequencers[porId(id)];
    },
    DEL: m => App.removeSequencer(pistaOpcional(m).pista),
    DELT: () => App.clearAll(),
    ID: m => foco().view.setId(String(m.pop())),
    MAT: m => {
      const r = String(m.pop()).match(/^(\d+)x(\d+)$/);
      if (!r || +r[1] < 1 || +r[2] < 1 || +r[1] > 100 || +r[2] > 100) throw new Error('usa WxH (1..100)');
      foco().view.applyResize(+r[1], +r[2]);
    },
    DATOS: m => {
      const d = lista(m.pop()), s = foco();
      if (!d.length) throw new Error('lista vacía');
      poner(s, Array.from({ length: s.getTotal() }, (_, i) => d[i % d.length]));
    },
    PIX: m => {
      const v = m.num(), i = m.num(), s = foco();
      s.grid.set(i, clamp(v, 0, 255)); s.view.markDirty();
    },
    CLRGRI: () => foco().view.clearBtn.click(),
    RELLENAR: () => foco().view.fillBtn.click(),
    ROTAR: m => {
      const s = foco(), t = s.getTotal(), k = ((Math.round(m.num()) % t) + t) % t, d = s.grid.toJSON();
      poner(s, d.map((_, i) => d[(i - k + t) % t]));
    },
    ONDA: m => elegir(m, 'wave'),
    CARGAR: () => Muestras.elegir(),
    SLURP: m => { Muestras.desdeUrl(String(m.pop())); },
    CLRAUD: m => {
      const n = String(m.pop()).toLowerCase();
      if (!Muestras.es(n)) throw new Error('no hay un audio llamado ' + n);
      Muestras.borrar([n]);
    },
    CLRAUDT: () => { Muestras.borrar(WAVE_OPTIONS.filter(o => o.muestra).map(o => o.value)); },
    ZEN: m => Zen.poner(bool(m)),
    AUDIOS: m => m.push([...Muestras.buffers.keys()].join(',')),
    FLTR: m => {
      const s = foco(), v = opcion(m, FILTER_OPTIONS);
      s.view.filterSelect.value = v;
      s.fx.setFilterMode(v);
      if (v !== 'off') { s.fx.setCutoff(s.view.getCutoff()); s.fx.setQ(s.view.getQ()); }
    },
    PLAY: m => { const v = bool(m), s = foco(); v ? s.start() : s.pause(); },
    STOP: () => foco().stop(),
    REV: m => { const v = bool(m), s = foco(); if (s.isReversed !== v) s.toggleReverse(); },
    MUTE: m => foco().setMute(bool(m)),
    SOLO: m => foco().setSolo(bool(m)),
    CTRL: m => ponerControles(bool(m), foco()),
    CTRLT: m => { const v = bool(m); App.sequencers.forEach(s => ponerControles(v, s)); },
    CTRLA: () => foco().view.toggleControls(),
    CAB: m => foco().setCabeza(bool(m)),
    IDS: m => m.push(idsPistas()),
    _IDS: () => {
      const ids = idsPistas();
      // con espacios u otros separadores (o sin pistas) va entre comillas, para que siga siendo un solo texto
      escribir('_IDS', !ids || /[\s\[\]|]/.test(ids) ? texto(ids) : ids);
    },
    _GET: m => { const { pista, usa } = pistaOpcional(m); escribir('_GET', codigoDe(pista), usa); },
    _GETT: () => escribir('_GETT', codigoCompleto())
  },
  ayuda: {
    FOC: 'id →  enfoca la pista', NVO: 'id →  crea la pista (o la enfoca si ya existe)',
    DEL: '[nombre] →  borra esa pista, o la enfocada', DELT: 'borra todas', ID: 'id →  renombra',
    MAT: 'WxH →  redimensiona (conserva los píxeles en orden)', DATOS: '"0,255,22" →  patrón (se repite hasta llenar)', PIX: 'índice gris →',
    CLRGRI: 'matriz a negro', RELLENAR: 'matriz con GRIS', ROTAR: 'n →  desplaza el patrón',
    ONDA: WAVE_OPTIONS.map(o => o.value).join('|') + ' o nombre de audio →',
    ZEN: '1|0 →  modo zen (también Alt+Z)',
    SLURP: '"url" →  carga un audio desde la red', CLRAUD: 'nombre →  borra un audio', CLRAUDT: 'borra todos los audios',
    CARGAR: 'elige audios del disco (también botón Audio)', AUDIOS: '→ "a,b"  audios cargados', FLTR: 'off|lp|hp|bp →  filtro',
    PLAY: '1|0 →', STOP: 'detiene', REV: '1|0 →  1 recorre la grilla al revés (del último píxel al primero)', MUTE: '1|0 →', SOLO: '1|0 →',
    CTRL: '1|0 →  muestra/oculta controles', CTRLT: '1|0 →  controles de todas las pistas', CTRLA: 'alterna los controles de la pista',
    CAB: '1|0 →  muestra/oculta la cabeza lectora',
    IDS: '→ "a,b,c"  nombres de las pistas, en su orden', _IDS: 'escribe los nombres de las pistas en el código',
    _GET: '[nombre] →  escribe el código de esa pista, o de la enfocada', _GETT: 'escribe todo: palabras definidas, ajustes globales y pistas'
  }
});

const divisor = m => {
  const b = m.num();
  if (b === 0) throw new Error('no se puede dividir por cero');
  return b;
};

vm.usar({
  nombre: 'globales',
  palabras: {
    VOL: m => App.globalVolSlider.setValue(m.num(), true),
    SYNC: m => { const v = bool(m), c = document.getElementById('sync-switch'); if (c.checked !== v) c.click(); },
    PLAYT: m => { const v = bool(m); App.sequencers.forEach(s => v ? s.start() : s.pause()); },
    CERO: () => App.alignAllToZero(),
    SUM: m => { const b = m.num(); m.push(m.num() + b); },
    RES: m => { const b = m.num(); m.push(m.num() - b); },
    MUL: m => { const b = m.num(); m.push(m.num() * b); },
    DIV: m => { const b = divisor(m); m.push(m.num() / b); },
    DUP: m => { const a = m.pop(); m.push(a); m.push(a); },
    ROT: m => { const c = m.pop(), b = m.pop(), a = m.pop(); m.push(b); m.push(c); m.push(a); },
    OVR: m => { const b = m.pop(), a = m.pop(); m.push(a); m.push(b); m.push(a); },
    DRP: m => { m.pop(); },
    SWP: m => { const b = m.pop(), a = m.pop(); m.push(b); m.push(a); },
    AZAR: m => { const b = m.num(), a = m.num(); m.push(Math.floor(a + Math.random() * (b - a + 1))); },
    AZARS: m => { const n = clamp(m.num(), 1, 10000); m.push(Array.from({ length: n }, () => Math.random() < 0.5 ? 0 : Math.floor(Math.random() * 256)).join(',')); },
    AYU: m => PanelCodigo.verAyuda(bool(m)),
    REC: m => { if (bool(m) !== Recorder.recording) document.getElementById('rec-btn').click(); }
  },
  ayuda: {
    VOL: 'n →  volumen general 0..1', SYNC: '1|0 →  con 1 reinicia todas juntas, ahora y al agregar o quitar pistas, para que queden alineadas', PLAYT: '1|0 →  todas las pistas',
    CERO: 'alinea todas al inicio', REC: '1 graba, 0 detiene y descarga', AYU: '1|0 →  abre o cierra esta ayuda',
    SUM: 'a b → a+b', RES: 'a b → a−b', MUL: 'a b → a×b', DIV: 'a b → a÷b',
    DUP: 'a → a a', DRP: 'a →', SWP: 'a b → b a', AZAR: 'min max → n', AZARS: 'n →  patrón al azar',
    ROT: 'a b c → b c a', OVR: 'a b → a b a',
    ':': ': NOMBRE ... ;  define una palabra'
  }
});

// Matemáticas. Los ángulos van en radianes. Un resultado que no sea un número finito es un error.
const finito = n => {
  if (!Number.isFinite(n)) throw new Error('resultado indefinido o demasiado grande');
  return n;
};
const uno = f => m => m.push(finito(f(m.num())));
const par = f => m => { const b = m.num(), a = m.num(); m.push(finito(f(a, b))); };
vm.usar({
  nombre: 'matematicas',
  palabras: {
    FSIN: uno(Math.sin), FCOS: uno(Math.cos), FTAN: uno(Math.tan),
    FLOG: uno(Math.log), FEXP: uno(Math.exp), FABS: uno(Math.abs),
    FPOW: par(Math.pow),
    // raíz n-ésima; las impares admiten negativos
    FROOT: par((a, n) => {
      if (n === 2) return Math.sqrt(a);
      if (n === 3) return Math.cbrt(a);
      return a < 0 && Math.abs(n % 2) === 1 ? -Math.pow(-a, 1 / n) : Math.pow(a, 1 / n);
    })
  },
  ayuda: {
    FSIN: 'a → seno (a en radianes)', FCOS: 'a → coseno (a en radianes)', FTAN: 'a → tangente (a en radianes)',
    FLOG: 'a → logaritmo natural (a > 0)', FEXP: 'a → e elevado a la a', FABS: 'a → valor absoluto',
    FPOW: 'a b → a elevado a b', FROOT: 'a n → raíz n-ésima de a   (9 2 FROOT → 3)'
  }
});

// Condicionales y repetición
const comparar = f => m => { const b = m.num(), a = m.num(); m.push(+f(a, b)); };
vm.usar({
  nombre: 'control',
  palabras: {
    P: m => { const s = foco(); m.push(s.isPlaying && s.activeIndex >= 0 ? s.activeIndex : s.currentIndex); },
    '=': comparar((a, b) => a === b), '<>': comparar((a, b) => a !== b),
    '<': comparar((a, b) => a < b), '>': comparar((a, b) => a > b),
    '<=': comparar((a, b) => a <= b), '>=': comparar((a, b) => a >= b),
    MOD: m => { const b = divisor(m); m.push(m.num() % b); },
    LAND: comparar((a, b) => a && b), LOR: comparar((a, b) => a || b),
    LNOT: m => m.push(+!m.num()),
    ',=': m => { const b = String(m.pop()), a = String(m.pop()); m.push(a === b ? 1 : 0); },
    ',#': m => { m.push([...String(m.pop())].length); },
    SI: m => { const b = m.bloque(); if (bool(m)) return m.pasos(b, 1); },
    SINO: m => { const no = m.bloque(), si = m.bloque(); return m.pasos(bool(m) ? si : no, 1); },
    // n [ ... ] nombre CADA   (sin nombre usa "cada")
    CADA: m => {
      let q = m.pop();
      const nombre = q && q.b ? 'cada' : String(q);
      if (q && q.b) m.push(q);
      const b = m.bloque(), n = Math.round(m.num()), s = foco();
      if (n < 1) throw new Error('n debe ser 1 o más');
      (s.cadas = s.cadas || new Map()).set(nombre, { n, b, k: 0, v: 0 });
      s.view.idInput.classList.add('vivo');
    },
    // nombre NOCADA quita ese; sin nada en la pila, todos los de la pista
    NOCADA: m => {
      if (!m.pila.length) return quitarCada(foco());
      const nombre = String(m.pop()), s = foco();
      const donde = s.cadas && s.cadas.has(nombre) ? [s] : App.sequencers.filter(x => x.cadas && x.cadas.has(nombre));
      if (!donde.length) throw new Error('no hay un CADA llamado ' + nombre);
      donde.forEach(x => { x.cadas.delete(nombre); if (!x.cadas.size) quitarCada(x); });
    },
    NOCADAT: () => quitarCada(foco()),
    PARAR: () => { Esperas.cancelar(); App.sequencers.forEach(quitarCada); relojes.forEach(clearTimeout); relojes.clear(); },
    N: m => m.push(vm.vuelta || 0),
    // ejecuta un texto (o un bloque) como código
    EJEC: m => {
      const q = m.pop();
      if ((m.hondo = (m.hondo || 0) + 1) > 50) { m.hondo = 0; throw new Error('demasiada recursión'); }
      return (function* () {
        try { yield* m.pasos(q.b || m.tokenizar(q), 1); } finally { m.hondo = Math.max(0, m.hondo - 1); }
      })();
    },
    LUEGO: m => {
      const b = m.bloque(), seg = m.num(), s = foco();
      const r = setTimeout(() => { relojes.delete(r); ejecutar(s, b, 0); }, seg * 1000);
      relojes.add(r);
    },
    HACIA: m => {
      const [w] = m.bloque(), seg = m.num(), fin = m.num(), s = foco();
      if (!SLIDERS[w]) throw new Error('usa un control numérico, ej. [ CUT ]');
      const [sl, clave] = SLIDERS[w], ini = s.getState()[clave], t0 = Date.now();
      s.rampas = s.rampas || {};
      clearInterval(s.rampas[w]); relojes.delete(s.rampas[w]);
      const r = s.rampas[w] = setInterval(() => {
        const x = Math.min(1, (Date.now() - t0) / (seg * 1000 || 1));
        if (App.sequencers.includes(s)) s.view[sl].setValue(ini + (fin - ini) * x, true);
        if (x === 1 || !App.sequencers.includes(s)) { clearInterval(r); relojes.delete(r); }
      }, 50);
      relojes.add(r);
    },
    ELEG: m => {
      const i = Math.floor(m.num()), l = String(m.pop()).split(',');
      m.push(l[((i % l.length) + l.length) % l.length].trim());
    },
    NOTA: m => m.push(440 * Math.pow(2, (m.num() - 69) / 12)),
    DECIR: m => {
      const t = String(m.pop());
      if (vm.mensajes) vm.mensajes.push(t); else vm.decir(t);
    },
    RATE: m => {
      const r = m.num(), sel = document.getElementById('rec-rate');
      if (![...sel.options].some(o => +o.value === r)) throw new Error('opciones: ' + [...sel.options].map(o => o.value).join(' '));
      sel.value = r;
    }
  },
  ayuda: {
    P: '→ n  paso actual de la pista (desde 0)',
    '=': 'a b → 1 si son iguales (números)', '<>': 'a b → 1 si son distintos', '<': 'a b → 1 si a es menor que b',
    '>': 'a b → 1 si a es mayor que b', '<=': 'a b → 1 si a es menor o igual que b', '>=': 'a b → 1 si a es mayor o igual que b',
    ',=': '"a" "b" →  1 si los textos son iguales, 0 si no', ',#': '"texto" →  cantidad de caracteres',
    '.': 'sale de la palabra en curso (en un CADA, termina ese turno)', MOD: 'a b → resto', LAND: 'a b → 1|0  (y)', LOR: 'a b → 1|0  (o)', LNOT: 'a → 1|0  (no)',
    SI: 'cond [ ... ] →', SINO: 'cond [ si ] [ no ] →',
    CADA: 'n [ ... ] nombre →  repite cada n pasos (varios por pista, uno por nombre)',
    NOCADA: 'nombre →  quita ese CADA', NOCADAT: 'quita todos los CADA de la pista', PARAR: 'quita repeticiones, rampas y esperas',
    N: '→ n  veces que se ejecutó el CADA actual', EJEC: '"texto" →  lo ejecuta como código (sirve con ELEG)', LUEGO: 'seg [ ... ] →  ejecuta una vez, después',
    HACIA: 'valor seg [ CUT ] →  cambia gradualmente un control', ELEG: '"a,b,c" i →  elemento i (cíclico)',
    NOTA: 'midi → Hz   (69 = La 440)', DECIR: '"texto" →  lo muestra en el registro',
    RATE: 'Hz →  del WAV grabado: 0 (original) 8000 11025 22050 32000 44100 48000 96000',
    '|': 'comentario hasta fin de línea', '|- -|': 'comentario de bloque (Ctrl+/ comenta líneas)',
    '[ ]': 'bloque de código para CADA, LUEGO, HACIA, SI, SINO', '"..."': 'texto literal',
    Teclas: 'Alt+Enter bloque · Alt+Shift+Enter todo · Alt+G traer · Alt+E ocultar panel · Alt+Z zen · números y letras sobre la pista: ver ? de la barra · arrastrar audios, .json o .pila · Alt+C compactar pista (con Shift: todas) · Ctrl+/ comentar · Ctrl+S guardar código · Ctrl+Shift+E exportar · Ctrl+Shift+I importar · Insert sobrescribir · Emacs: Ctrl+A E M K · Ctrl+F buscar',
    Panel: 'se acopla (arrastrar su borde), flota o sale a ventana propia'
  }
});

function quitarCada(s) { s.cadas = null; s.view.idInput.classList.remove('vivo'); }

const relojes = new Set();

// ejecuta un bloque sobre la pista s sin alterar la pila ni el foco
// c: el CADA que lo lanza; mientras espera en un WAIT no se vuelve a lanzar
function ejecutar(s, b, vuelta, c) {
  if (!App.sequencers.includes(s) || (c && c.ocupado)) return;
  const pila = vm.pila;
  vm.pila = []; vm.objetivo = s; vm.vuelta = vuelta; vm.pedidos = [];
  const fallo = e => { quitarCada(s); vm.decir('✗ pista ' + s.id + ': ' + e.message); };
  try {
    const tarea = vm.tarea(b), r = tarea.next();
    if (!r.done) {
      if (c) c.ocupado = true;
      Esperas.agendar(tarea, r.value, fallo, () => { if (c) c.ocupado = false; });
    }
  }
  catch (e) { fallo(e); }
  finally { vm.pila = pila; vm.objetivo = null; vm.vuelta = 0; }
}

// lo llama el secuenciador en cada paso; se difiere para no cortar su planificación
vm.alPaso = s => {
  for (const [nombre, c] of s.cadas || []) {
    if (++c.k % c.n) continue;
    setTimeout(() => { if (s.cadas && s.cadas.get(nombre) === c) ejecutar(s, c.b, ++c.v, c); }, 0);
  }
};
