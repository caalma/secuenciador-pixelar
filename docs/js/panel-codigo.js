// Panel de código: flotante, acoplado o en ventana propia.
const PanelCodigo = {
  init() {
    const caja = this.caja = document.createElement('section');
    caja.id = 'panel-codigo';
    caja.innerHTML = `<header><button data-a="blk" title="Evaluar bloque (Alt+Enter)">▶</button>
      <button data-a="all" title="Evaluar todo (Alt+Shift+Enter)">▶▶</button>
      <button data-a="get" title="Traer datos (Alt+G)"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M3 14h10"/></svg></button>
      <button data-a="abrir" title="Abrir un archivo de código"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 4h4l1.5 2H14v7H2z"/></svg></button>
      <button data-a="save" title="Guardar el código en un archivo (Ctrl+S)"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 2h8l2 2v10H3zM5 2v4h5V2M5 14V9h6v5"/></svg></button>
      <button data-a="stop" title="Quitar todas las repeticiones CADA">■</button>
      <button data-a="ins" title="Insertar / sobrescribir (tecla Insert)">INS</button>
      <button data-a="wrap" title="Ajuste de línea">↵</button>
      <button data-a="ayu" title="Ayuda">?</button><span></span>
      <button data-a="flot" title="Flotar">❐</button><button data-a="dock" title="Acoplar">◨</button>
      <button data-a="win" title="Ventana propia">↗</button><button data-a="x" title="Ocultar (Alt+E)">✕</button></header>
      <main><textarea spellcheck="false" placeholder="1 NVO&#10;square ONDA  110 FREC&#10;4 [ 100 400 AZAR FREC ] CADA  1 PLAY"></textarea>
      <aside class="hidden"><input type="search" placeholder="Buscar palabra"><dl></dl></aside></main><pre></pre>`;
    document.body.append(caja);
    const area = this.area = caja.querySelector('textarea'), salida = caja.querySelector('pre');
    try { area.value = localStorage.getItem('pixelar.codigo') || ''; } catch {}
    this.pintar = Resaltado.crear(area);
    this.pintar();
    Editor.init(area);
    area.addEventListener('input', () => this.guardar());
    area.addEventListener('input', () => this.sugerir(area, salida));
    vm.decir = t => { salida.textContent = t; };
    vm.insertar = [];
    caja.addEventListener('click', e => this.accion(e.target.closest('button')?.dataset.a));
    caja.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.ctrlKey && (e.key === '/' || e.code === 'Slash')) { e.preventDefault(); this.comentar(); }
      else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') { e.preventDefault(); this.accion('save'); }
      else if (e.altKey && e.key === 'Enter') { e.preventDefault(); this.accion(e.shiftKey ? 'all' : 'blk'); }
      else if (e.altKey && e.code === 'KeyG') { e.preventDefault(); this.accion('get'); }
      else if (e.altKey && e.code === 'KeyE') { e.preventDefault(); this.accion('x'); }
    });
    document.addEventListener('keydown', e => {
      if (e.altKey && e.code === 'KeyE') { e.preventDefault(); this.alternar(); }
    });
    this.atajos(document);
    caja.querySelector('[data-a=ayu]').title = 'Ayuda (Alt+H)';
    const btn = document.createElement('button');
    btn.textContent = 'PilaCode'; btn.title = 'Alt+E · Alt+P para escribir';
    btn.onclick = () => this.alternar();
    document.getElementById('sitio-codigo').replaceWith(btn);
    // los botones de la barra quedan resaltados mientras su panel está a la vista
    const resaltar = (boton, panel) => {
      const ver = () => boton.classList.toggle('active', getComputedStyle(panel).display !== 'none');
      new MutationObserver(ver).observe(panel, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
      ver();
    };
    resaltar(btn, caja);
    resaltar(document.getElementById('help-btn'), document.getElementById('help-panel'));
    this.arrastrable(caja.querySelector('header'));
    window.addEventListener('pagehide', () => this.ventana && this.ventana.close());
    this.ayuda = caja.querySelector('aside');
    const filtro = this.ayuda.querySelector('input'), dl = this.ayuda.querySelector('dl');
    const orden = document.createElement('select');
    orden.innerHTML = '<option value="">Por grupo</option><option value="az">A–Z</option>';
    orden.title = 'Orden de la ayuda';
    filtro.after(orden);
    const listar = () => {
      const q = filtro.value.toLowerCase();
      dl.textContent = '';
      for (const [titulo, entradas] of ayudaCompleta(orden.value === 'az')) {
        const vistas = entradas.filter(([n, t]) => (n + ' ' + t + ' ' + titulo).toLowerCase().includes(q));
        if (!vistas.length) continue;
        if (titulo) {
          const h = document.createElement('h4');
          h.textContent = titulo;
          dl.append(h);
        }
        for (const [n, t] of vistas) {
          const dt = document.createElement('dt'), dd = document.createElement('dd');
          dt.textContent = n; dd.textContent = t; dt.title = 'Insertar';
          dt.onclick = () => { this.area.setRangeText(n + ' ', this.area.selectionStart, this.area.selectionEnd, 'end'); this.guardar(); };
          dl.append(dt, dd);
        }
      }
    };
    orden.addEventListener('change', listar);
    filtro.addEventListener('input', listar);
    listar();
    // se rehace cuando aparecen o se quitan palabras documentadas
    let pendiente = false;
    vm.alDocumentar = () => {
      if (pendiente) return;
      pendiente = true;
      setTimeout(() => { pendiente = false; listar(); });
    };
    this.redimensionable();
    let ajuste = true;
    try { ajuste = localStorage.getItem('pixelar.ajuste') !== '0'; } catch {}
    this.ajustar(ajuste);
    this.modo('dock');
  },

  ajustar(si) {
    const boton = this.caja.querySelector('[data-a=wrap]');
    this.area.parentElement.classList.toggle('sin-wrap', !si);
    boton.classList.toggle('active', si);
    boton.setAttribute('aria-pressed', si);
    try { localStorage.setItem('pixelar.ajuste', si ? '1' : '0'); } catch {}
    this.pintar();
  },

  // Alt+H ayuda · Alt+P foco en el código. En captura: también desde el propio código
  atajos(doc) {
    doc.addEventListener('keydown', e => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.code !== 'KeyH' && e.code !== 'KeyP')) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      const oculto = !this.ventana && this.caja.classList.contains('hidden');
      if (oculto) this.alternar();
      if (e.code === 'KeyH') {
        this.verAyuda(oculto || undefined);
        // abierta: se escribe para buscar; cerrada: se vuelve al código
        (this.ayuda.classList.contains('hidden') ? this.area : this.ayuda.querySelector('input')).focus();
      } else { this.ventana?.focus(); this.area.focus(); }
    }, true);
  },

  verAyuda(ver = this.ayuda.classList.contains('hidden')) {
    this.ayuda.classList.toggle('hidden', !ver);
    this.caja.classList.toggle('con-ayuda', ver);
    const boton = this.caja.querySelector('[data-a=ayu]');
    boton.classList.toggle('active', ver);
  },

  guardar() { this.pintar(); if (Editor.area) Editor.pintar(); try { localStorage.setItem('pixelar.codigo', this.area.value); } catch {} },

  // líneas contiguas no vacías alrededor del cursor
  bloque() {
    // las líneas dentro de /* */ no cortan el bloque

    const tapado = this.area.value.replace(/"[^"]*"|\|-[\s\S]*?(?:-\||$)|\|[^\n]*/g,
      t => t.startsWith('|-') ? t.split('\n').map(() => '\u0001').join('\n') : t);
    const l = tapado.split('\n');
    let i = this.area.value.slice(0, this.area.selectionStart).split('\n').length - 1, a = i, b = i;
    if (!l[i].trim()) return '';
    while (a > 0 && l[a - 1].trim()) a--;
    while (b < l.length - 1 && l[b + 1].trim()) b++;
    const real = this.area.value.split('\n');
    const desde = real.slice(0, a).reduce((n, x) => n + x.length + 1, 0);
    this.rango = [desde, desde + real.slice(a, b + 1).join('\n').length];
    return real.slice(a, b + 1).join('\n');   // con sus comentarios: "::" los lee
  },

  // reemplaza todo el código; con Ctrl+Z se recupera lo anterior
  reemplazar(texto, nombre) {
    if (this.caja.classList.contains('hidden')) this.alternar();
    const t = this.area;
    t.focus(); t.select();
    if (!t.ownerDocument.execCommand?.('insertText', false, texto)) t.value = texto;
    this.guardar();
    vm.decir('cargado ' + nombre + '   (Ctrl+Z recupera lo anterior)');
  },

  // mientras se escribe, el registro muestra las palabras que empiezan igual
  sugerir(area, salida) {
    const antes = area.value.slice(0, area.selectionStart);
    const linea = antes.slice(antes.lastIndexOf('\n') + 1);
    const parte = (linea.match(/[^\s"\[\]]+$/) || [''])[0].toUpperCase();
    let texto = '';
    if (parte.length >= 2 && !linea.includes('|')) {
      const todas = [...new Set([...vm.palabras.keys(), ...vm.usuario.keys()])]
        .filter(n => !n.includes('@') && n.toUpperCase().startsWith(parte)).sort();
      if (todas.length === 1) texto = todas[0] + '   ' + (vm.docs.get(todas[0])?.texto || vm.ayuda.get(todas[0]) || '(definida por vos o por una librería)');
      else texto = todas.slice(0, 12).join('  ') + (todas.length > 12 ? '  …' : '');
    }
    if (texto || this.sugerido) salida.textContent = texto;
    this.sugerido = !!texto;
  },

  comentar() {
    const t = this.area, v = t.value;
    const a = v.lastIndexOf('\n', t.selectionStart - 1) + 1;
    let b = v.indexOf('\n', Math.max(t.selectionEnd - 1, a));
    if (b < 0) b = v.length;

    const l = v.slice(a, b).split('\n'), quitar = l.every(x => /^\s*(\|(?!-)|$)/.test(x));
    t.setRangeText(l.map(x => quitar ? x.replace(/\|(?!-) ?/, '') : '| ' + x).join('\n'), a, b, 'select');
    this.guardar();
  },

  accion(a) {
    if (!a) return;
    if (a === 'flot' || a === 'dock') return this.modo(a);
    if (a === 'win') return this.separar();
    if (a === 'x') return this.alternar();
    if (a === 'ayu') return this.verAyuda();
    if (a === 'save') return Archivos.guardar('pila', this.area.value, 'Guardar código como', this.caja.ownerDocument);
    if (a === 'abrir') return Remoto.pedir('pila', this.caja.ownerDocument);
    if (a === 'wrap') return this.ajustar(this.area.parentElement.classList.contains('sin-wrap'));
    if (a === 'stop') return vm.eval('PARAR');
    if (a === 'ins') return Editor.alternarModo();
    this.rango = null;
    const codigo = { all: this.area.value, blk: this.bloque(), get: 'GET' }[a];
    const rango = a === 'all' ? [0, this.area.value.length] : a === 'blk' ? this.rango : null;
    vm.insertar = [];
    vm.enLinea = [];
    vm.mensajes = [];
    vm.decir('');
    const error = vm.eval(codigo);
    if (vm.enLinea.length) this.insertarEnLinea(vm.enLinea.join(' '), rango);
    if (vm.insertar.length) this.insertar(vm.insertar.join('\n\n'), a !== 'get');
    if (error) vm.decir(['✗ ' + error, ...vm.mensajes].join('\n'));
    else vm.decir(vm.mensajes.join('\n') || (vm.pendiente ? '' : 'ok  [' + vm.pila.join(' ') + ']'));
    vm.mensajes = null;
    this.area.focus();
    if (rango) Editor.pulso(rango[0], rango[1], !error);
  },

  // _IDS: inserta en la misma línea, en el cursor, y borra la palabra que lo pidió.
  // Se busca en lo ejecutado: la que toca el cursor, si no la anterior más cercana, si no la siguiente.
  insertarEnLinea(texto, rango) {
    const t = this.area, v = t.value, [a, b] = rango || [0, v.length];
    let ini = t.selectionStart, fin = t.selectionEnd;
    // las comillas y los comentarios son un solo token: un _IDS ahí adentro no cuenta
    const hay = [...v.slice(a, b).matchAll(Resaltado.RE)].filter(x => x[0] === '_IDS').map(x => a + x.index);
    const antes = hay.filter(i => i <= ini).pop(), i = antes ?? hay[0];
    if (i !== undefined) {
      const j = i + '_IDS'.length;
      if (antes !== undefined && /^[ \t]*$/.test(v.slice(j, ini))) { ini = i; fin = j; }
      else {
        t.setRangeText('', i, j);
        if (i < ini) { ini -= j - i; fin -= j - i; }
      }
    }
    t.setRangeText(texto, ini, fin, 'end');
    this.guardar();
  },

  // inserta en el cursor; si justo antes está la palabra GET/GETT, la reemplaza
  insertar(texto, reemplazar) {
    const t = this.area, fin = t.selectionEnd;
    let ini = t.selectionStart;
    const m = reemplazar && t.value.slice(0, ini).match(/(?:GETT?|LIBLS|"[^"\n]*"[ \t]+LIBINC)[ \t]*$/);
    if (m) ini -= m[0].length;
    const antes = ini > 0 && t.value[ini - 1] !== '\n' ? '\n' : '';
    const despues = t.value[fin] && t.value[fin] !== '\n' ? '\n' : '';
    t.setRangeText(antes + texto + despues, ini, fin, 'end');
    this.guardar();
  },


  modo(m) {
    this.volver();
    this.caja.className = m + (this.ayuda.classList.contains('hidden') ? '' : ' con-ayuda');
    this.caja.style.cssText = '';
    document.body.classList.toggle('con-dock', m === 'dock');

    // Resaltar el modo de composición actual.
    for (const [modo, accion] of Object.entries({
      flot: 'flot',
      dock: 'dock',
      ventana: 'win'
    })) {
      const boton = this.caja.querySelector(`[data-a="${accion}"]`);
      const activo = m === modo;
      boton.classList.toggle('active', activo);
      boton.setAttribute('aria-pressed', String(activo));
    }
  },

  alternar() {
    if (this.ventana) return this.modo('dock');
    const oculto = this.caja.classList.toggle('hidden');
    document.body.classList.toggle('con-dock', !oculto && this.caja.classList.contains('dock'));
    if (!oculto) this.area.focus();
  },

  separar() {
    if (this.ventana || Movil.activo()) return;
    const v = window.open('', 'pila-web', 'width=560,height=720');
    if (!v) return vm.decir('El navegador bloqueó la ventana: permití las emergentes.');
    this.modo('ventana');
    this.ventana = v;
    v.document.title = 'PilaCode';
    v.document.head.innerHTML = '';
    v.document.body.innerHTML = '';
    v.document.body.className = 'popup';
    const icono = document.querySelector('link[rel=icon]');
    if (icono) { const i = v.document.createElement('link'); i.rel = 'icon'; i.href = icono.href; v.document.head.append(i); }
    Arrastrar.init(v.document);
    Tema.aplicar();
    Archivos.atajos(v.document);
    App.atajoNueva(v.document);
    this.atajos(v.document);
    document.querySelectorAll('link[rel=stylesheet]').forEach(l => {
      const c = v.document.createElement('link');
      c.rel = 'stylesheet'; c.href = l.href;
      v.document.head.append(c);
    });
    v.document.body.append(this.caja);
    v.addEventListener('pagehide', () => { if (this.ventana === v) this.modo('dock'); });
  },

  volver() {
    const v = this.ventana;
    if (!v) return;
    this.ventana = null;
    document.body.append(this.caja);
    v.close();
  },

  // ancho del panel acoplado: arrastrar el borde izquierdo (doble clic restaura)
  redimensionable() {
    const asa = document.createElement('div'), raiz = document.documentElement.style;
    asa.className = 'asa';
    asa.title = 'Arrastrar para cambiar el ancho';
    this.caja.append(asa);
    const ancho = w => raiz.setProperty('--dock', clamp(w, 280, Math.max(280, innerWidth - 320)) + 'px');
    try { const w = +localStorage.getItem('pixelar.dock'); if (w) ancho(w); } catch {}
    asa.addEventListener('pointerdown', e => {
      e.preventDefault();
      asa.setPointerCapture(e.pointerId);
      asa.onpointermove = ev => ancho(document.documentElement.clientWidth - ev.clientX);
      asa.onpointerup = asa.onpointercancel = () => {
        asa.onpointermove = null;
        try { localStorage.setItem('pixelar.dock', this.caja.offsetWidth); } catch {}
      };
    });
    asa.addEventListener('dblclick', () => {
      raiz.removeProperty('--dock');
      try { localStorage.removeItem('pixelar.dock'); } catch {}
    });
  },

  arrastrable(h) {
    h.addEventListener('pointerdown', e => {
      if (!this.caja.classList.contains('flot') || e.target.tagName === 'BUTTON') return;
      const r = this.caja.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      h.setPointerCapture(e.pointerId);
      h.onpointermove = ev => Object.assign(this.caja.style, {
        left: clamp(ev.clientX - dx, 0, innerWidth - 80) + 'px',
        top: clamp(ev.clientY - dy, 0, innerHeight - 40) + 'px', right: 'auto'
      });
      h.onpointerup = () => { h.onpointermove = null; };
    });
  }
};
