// Editor del panel: cursor verde (bloque o guion bajo), sobrescritura, pulso al evaluar y atajos de Emacs
const Editor = {
  sobre: false,
  cortado: '',

  init(area) {
    this.area = area;
    const caja = area.parentElement;
    this.marcas = this.capa('cursor-capa');
    caja.prepend(this.marcas);
    const pintar = () => setTimeout(() => this.pintar(), 0);
    for (const ev of ['input', 'keydown', 'keyup', 'mouseup', 'focus', 'blur', 'scroll', 'select', 'selectionchange']) area.addEventListener(ev, pintar);
    if (window.ResizeObserver) new ResizeObserver(pintar).observe(area);
    area.addEventListener('keydown', e => this.tecla(e));
    pintar();
  },

  // capa invisible con la misma métrica que el texto, para ubicar marcas detrás de él
  capa(clase) {
    const d = document.createElement('div');
    d.className = 'capa ' + clase;
    d.setAttribute('aria-hidden', 'true');
    d.append(document.createElement('code'));
    return d;
  },

  marcar(capa, ini, fin, clase) {
    const a = this.area, v = a.value;
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let dentro = v.slice(ini, fin), resto = v.slice(fin);
    if (fin - ini <= 1 && (dentro === '' || dentro === '\n')) { resto = dentro + resto; dentro = ' '; }
    capa.firstChild.innerHTML = esc(v.slice(0, ini)) + '<b class="' + clase + '">' + esc(dentro) + '</b>' + esc(resto) + '\n ';
    capa.style.width = a.clientWidth + 2 + 'px';
    capa.style.height = a.clientHeight + 2 + 'px';
    capa.firstChild.style.transform = `translate(${-a.scrollLeft}px, ${-a.scrollTop}px)`;
  },

  posicion() {
    const a = this.area;
    return a.selectionDirection === 'backward' ? a.selectionStart : a.selectionEnd;
  },

  pintar() {
    const p = this.posicion(), activo = this.area.ownerDocument.activeElement === this.area;
    this.marcar(this.marcas, p, Math.min(p + 1, this.area.value.length), 'cur' + (this.sobre ? ' sobre' : '') + (activo ? '' : ' fuera'));
  },

  pulso(ini, fin, bien) {
    if (fin <= ini) return;
    const c = this.capa('pulso-capa');
    this.area.parentElement.prepend(c);
    this.marcar(c, ini, fin, bien ? 'pulso' : 'pulso error');
    setTimeout(() => c.remove(), 700);
  },

  alternarModo(valor = !this.sobre) {
    this.sobre = valor;
    const b = this.area.closest('#panel-codigo').querySelector('[data-a=ins]');
    b.textContent = valor ? 'SOB' : 'INS';
    b.classList.toggle('active', valor);
    this.pintar();
  },

  // inserta respetando Ctrl+Z
  escribir(texto) {
    const a = this.area;
    a.focus();
    const orden = texto ? 'insertText' : 'delete';
    if (!a.ownerDocument.execCommand?.(orden, false, texto)) a.setRangeText(texto, a.selectionStart, a.selectionEnd, 'end');
    PanelCodigo.guardar();
  },

  tecla(e) {
    const a = this.area, v = a.value;
    if (e.key === 'Insert') { e.preventDefault(); return this.alternarModo(); }
    if (this.sobre && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing) {
      if (a.selectionStart === a.selectionEnd && v[a.selectionEnd] && v[a.selectionEnd] !== '\n') a.selectionEnd++;
      return;
    }
    const ctrl = e.ctrlKey && !e.altKey && !e.metaKey && !e.shiftKey;
    if (!ctrl) return;
    const k = e.code.replace('Key', '').toLowerCase();
    if (!'aebfmk'.includes(k) || k.length !== 1) return;
    e.preventDefault();
    e.stopPropagation();

    const p = this.posicion();
    const ini = p ? v.lastIndexOf('\n', p - 1) + 1 : 0;
    let fin = v.indexOf('\n', p);
    if (fin < 0) fin = v.length;
    const ir = q => { a.setSelectionRange(q, q); this.meta = null; };
    const seguidoDeCorte = this.corte;
    this.corte = false;

    if (k === 'a') ir(ini);
    else if (k === 'e') ir(fin);
    else if (k === 'b') ir(Math.max(0, p - 1));
    else if (k === 'f') ir(Math.min(v.length, p + 1));
    else if (k === 'm') this.escribir('\n');
    else if (k === 'k') {
      const hasta = p === fin ? Math.min(v.length, fin + 1) : fin;
      if (hasta > p) {
        this.cortado = (seguidoDeCorte ? this.cortado : '') + v.slice(p, hasta);
        navigator.clipboard?.writeText(this.cortado).catch(() => {});
        a.setSelectionRange(p, hasta);
        this.escribir('');
        this.corte = true;
      }
    }
    this.pintar();
  }
};
