// Apariencia: cada entrada genera su control, su palabra en pila-web y viaja en el .json
const Tema = {
  // [PALABRA, etiqueta, pestaña, min, max, valor inicial]
  CAMPOS: [
    ['TONO', 'Tono general', 'Color', 0, 360, 220], ['SATURA', 'Saturación', 'Color', 0, 70, 15],
    ['FONDO', 'Claridad del fondo', 'Color', 2, 96, 5], ['TEXTO', 'Claridad del texto', 'Color', 0, 100, 90],
    ['ACENTO', 'Tono del resaltado', 'Color', 0, 360, 222], ['ACENTOS', 'Saturación del resaltado', 'Color', 0, 100, 100],
    ['ACENTOL', 'Claridad del resaltado', 'Color', 20, 85, 74], ['TINTE', 'Tinte de los píxeles', 'Color', 0, 100, 0],
    ['ETONO', 'Grilla: giro de tono', 'Paneles', -180, 180, 0], ['ELUZ', 'Grilla: claridad', 'Paneles', -20, 20, 0],
    ['CTONO', 'Código: giro de tono', 'Paneles', -180, 180, 0], ['CLUZ', 'Código: claridad', 'Paneles', -20, 20, 0],
    ['HTONO', 'Ayuda: giro de tono', 'Paneles', -180, 180, 0], ['HLUZ', 'Ayuda: claridad', 'Paneles', -20, 20, 0],
    ['LETRAC', 'Letra del código (px)', 'Forma', 9, 28, 13], ['LETRAUI', 'Tamaño de la interfaz (%)', 'Forma', 75, 160, 100],
    ['REDONDO', 'Redondez', 'Forma', 0, 24, 14], ['AIRE', 'Separación de pistas', 'Forma', 0, 40, 12]
  ],
  // solo lo que difiere del inicial
  PRESETS: {
    grafito: {},
    noche: { TONO: 250, SATURA: 40, FONDO: 6, ACENTO: 280, TINTE: 35 },
    bosque: { TONO: 140, SATURA: 25, FONDO: 8, ACENTO: 90, ACENTOL: 65, TINTE: 40 },
    brasa: { TONO: 18, SATURA: 30, FONDO: 7, ACENTO: 28, ACENTOL: 62, TINTE: 55 },
    marea: { TONO: 195, SATURA: 45, FONDO: 10, ACENTO: 170, ACENTOL: 60, TINTE: 45, REDONDO: 22 },
    papel: { TONO: 40, SATURA: 30, FONDO: 92, TEXTO: 14, ACENTO: 215, ACENTOS: 75, ACENTOL: 42 },
    fosforo: { TONO: 120, SATURA: 60, FONDO: 3, TEXTO: 75, ACENTO: 120, ACENTOL: 60, TINTE: 100, REDONDO: 2 }
  },
  valores: {},

  iniciales() { return Object.fromEntries(this.CAMPOS.map(c => [c[0], c[5]])); },

  poner(cambios, completo) {
    if (completo) this.valores = this.iniciales();
    for (const [k, v] of Object.entries(cambios)) {
      const c = this.CAMPOS.find(x => x[0] === k);
      if (c && Number.isFinite(+v)) this.valores[k] = clamp(+v, c[3], c[4]);
    }
    this.aplicar();
  },

  colores() {
    const t = this.valores, claro = t.FONDO > 50, dir = claro ? -1 : 1;
    const hsl = (h, s, l) => `hsl(${((h % 360) + 360) % 360} ${clamp(s, 0, 100)}% ${clamp(l, 0, 100)}%)`;
    const base = (luz, dh = 0, dl = 0) => hsl(t.TONO + dh, t.SATURA, t.FONDO + dl + dir * luz);
    const v = {
      '--bg': base(0), '--panel': base(3), '--panel-2': base(5), '--field': base(1.5),
      '--border': base(12), '--border-soft': base(16),
      '--text': hsl(t.TONO, t.SATURA, t.TEXTO), '--muted': hsl(t.TONO, t.SATURA * 0.7, (t.TEXTO + t.FONDO) / 2 + dir * 5),
      '--accent': hsl(t.ACENTO, t.ACENTOS, t.ACENTOL), '--accent-soft': `hsl(${t.ACENTO} ${t.ACENTOS}% ${t.ACENTOL}% / .18)`
    };
    for (const [p, dh, dl] of [['e', t.ETONO, t.ELUZ], ['c', t.CTONO, t.CLUZ], ['h', t.HTONO, t.HLUZ]]) {
      v[`--${p}-panel`] = base(3, dh, dl);
      v[`--${p}-panel2`] = base(5, dh, dl);
      v[`--${p}-field`] = base(1.5, dh, dl);
    }
    return v;
  },

  aplicar() {
    const t = this.valores, propio = this.CAMPOS.some(c => t[c[0]] !== c[5]);
    const vars = Object.assign(this.colores(), {
      '--fs-codigo': t.LETRAC + 'px', '--ui': t.LETRAUI / 100, '--radio': t.REDONDO + 'px', '--aire': t.AIRE + 'px',
      '--filtro': t.TINTE ? `sepia(${t.TINTE / 100}) hue-rotate(${t.ACENTO - 40}deg) saturate(${1 + t.TINTE / 40})` : 'none'
    });
    const docs = [document];
    if (typeof PanelCodigo !== 'undefined' && PanelCodigo.ventana) docs.push(PanelCodigo.ventana.document);
    for (const d of docs) {
      const raiz = d.documentElement;
      raiz.classList.toggle('con-tema', propio);
      raiz.classList.toggle('claro', propio && t.FONDO > 50);
      // sin cambios, queda exactamente el aspecto original
      for (const [k, v] of Object.entries(vars)) propio ? raiz.style.setProperty(k, v) : raiz.style.removeProperty(k);
    }
    clearTimeout(this.espera);
    this.espera = setTimeout(() => {
      try { localStorage.setItem('pixelar.tema', JSON.stringify(this.valores)); } catch {}
      if (typeof PanelCodigo !== 'undefined' && PanelCodigo.pintar) PanelCodigo.guardar();
    }, 80);
    this.refrescar();
  },

  refrescar() {
    if (!this.panel || this.panel.classList.contains('hidden')) return;
    this.panel.querySelectorAll('[data-k]').forEach(i => {
      i.value = this.valores[i.dataset.k];
      i.nextElementSibling.textContent = Math.round(i.value);
    });
    const d = Math.abs(this.valores.TEXTO - this.valores.FONDO);
    this.panel.querySelector('.legible').textContent = 'Legibilidad: ' + (d > 65 ? 'buena' : d > 45 ? 'justa' : 'baja');
  },

  init() {
    this.valores = this.iniciales();
    const p = this.panel = document.createElement('aside');
    p.id = 'tema-panel';
    p.className = 'hidden';
    const pestañas = ['Color', 'Paneles', 'Forma'];
    p.innerHTML = `<header><b>Apariencia</b><button data-x title="Cerrar">✕</button></header>
      <div class="presets">${Object.keys(this.PRESETS).map(n => `<button data-p="${n}">${n}</button>`).join('')}</div>
      <nav>${pestañas.map(n => `<button data-t="${n}">${n}</button>`).join('')}</nav>` +
      pestañas.map(n => `<div class="hoja" data-h="${n}">${this.CAMPOS.filter(c => c[2] === n).map(c =>
        `<label title="${c[0]}"><span>${c[1]}</span><input type="range" data-k="${c[0]}" min="${c[3]}" max="${c[4]}"><output></output></label>`).join('')}</div>`).join('') +
      '<p class="legible"></p>';
    document.body.append(p);
    const abrir = n => {
      p.querySelectorAll('[data-h]').forEach(h => h.classList.toggle('hidden', h.dataset.h !== n));
      p.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('active', b.dataset.t === n));
    };
    abrir('Color');
    p.addEventListener('input', e => this.poner({ [e.target.dataset.k]: e.target.value }));
    p.addEventListener('keydown', e => e.stopPropagation());
    p.addEventListener('click', e => {
      const d = e.target.dataset;
      if (d.t) abrir(d.t);
      if (d.p) this.poner(this.PRESETS[d.p], true);
      if (d.x !== undefined) this.ver(false);
    });
    // se mueve arrastrando su encabezado
    const cabeza = p.querySelector('header');
    cabeza.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const r = p.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      cabeza.setPointerCapture(e.pointerId);
      cabeza.onpointermove = ev => {
        p.style.left = clamp(ev.clientX - dx, 0, innerWidth - 80) + 'px';
        p.style.top = clamp(ev.clientY - dy, 0, innerHeight - 40) + 'px';
      };
      cabeza.onpointerup = cabeza.onpointercancel = () => { cabeza.onpointermove = null; };
    });
    this.boton = document.getElementById('tema-btn');
    this.boton.onclick = () => this.ver();
    try { this.poner(JSON.parse(localStorage.getItem('pixelar.tema')) || {}); } catch { this.aplicar(); }
  },

  ver(si = this.panel.classList.contains('hidden')) {
    this.panel.classList.toggle('hidden', !si);
    this.boton.classList.toggle('active', si);
    this.refrescar();
  }
};
Tema.valores = Tema.iniciales();

vm.usar({
  nombre: 'apariencia',
  palabras: Object.assign(
    Object.fromEntries(Tema.CAMPOS.map(c => [c[0], m => Tema.poner({ [c[0]]: m.num() })])),
    {
      TEMA: m => {
        const n = String(m.pop()).toLowerCase();
        if (!Tema.PRESETS[n]) throw new Error('temas: ' + Object.keys(Tema.PRESETS).join(' '));
        Tema.poner(Tema.PRESETS[n], true);
      },
      APARIENCIA: m => Tema.ver(m.num() !== 0)
    }),
  ayuda: Object.assign(
    Object.fromEntries(Tema.CAMPOS.map(c => [c[0], `n →  ${c[1].toLowerCase()} (${c[3]}..${c[4]})`])),
    { TEMA: 'nombre →  ' + Object.keys(Tema.PRESETS).join(' '), APARIENCIA: '1|0 →  abre o cierra el panel de apariencia' })
});

// buscador y accesos de la ayuda general
const AyudaGeneral = {
  init() {
    const panel = document.getElementById('help-panel'), buscar = panel.querySelector('#ayuda-buscar'), nav = panel.querySelector('nav');
    const secciones = [...panel.querySelectorAll('section')];
    for (const s of secciones) {
      const b = document.createElement('button');
      b.textContent = s.querySelector('h2').textContent;
      b.onclick = () => { buscar.value = ''; buscar.oninput(); s.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
      nav.append(b);
    }
    buscar.oninput = () => {
      const q = buscar.value.toLowerCase();
      for (const s of secciones) {
        const entero = s.querySelector('h2').textContent.toLowerCase().includes(q);
        let alguno = entero;
        s.querySelectorAll('li').forEach(li => {
          const va = entero || li.textContent.toLowerCase().includes(q);
          li.classList.toggle('hidden', !va);
          alguno = alguno || va;
        });
        s.classList.toggle('hidden', !alguno);
      }
    };
    panel.addEventListener('keydown', e => e.stopPropagation());
  }
};
