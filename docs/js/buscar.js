// Buscador del panel de código (Ctrl+F): lista las coincidencias y las recorre con ↑ ↓
const Buscar = {
  lugares: [],
  actual: 0,

  crear() {
    const c = this.caja = document.createElement('div');
    c.className = 'buscador';
    c.innerHTML = '<div><input type="text" placeholder="Buscar en el código" spellcheck="false"><span></span><button type="button" title="Cerrar (Enter)">✕</button></div><ol></ol>';
    this.entrada = c.querySelector('input');
    this.entrada.addEventListener('input', () => this.buscar(Editor.area.selectionStart));
    c.querySelector('button').onclick = () => this.cerrar();
    c.addEventListener('keydown', e => {
      const paso = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (paso && !e.altKey) { e.preventDefault(); this.ir(this.actual + paso); }
      else if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); this.cerrar(); }
      else if (e.ctrlKey && e.code === 'KeyF') { e.preventDefault(); this.entrada.select(); }
      else return;
      e.stopPropagation();
    });
    Editor.area.addEventListener('scroll', () => this.marcar());
    Editor.area.addEventListener('input', () => { if (this.abierto()) this.buscar(Editor.area.selectionStart, false); });
  },

  abierto() { return !!(this.caja && this.caja.isConnected); },

  abrir() {
    if (!this.caja) this.crear();
    const a = Editor.area, elegido = a.value.slice(a.selectionStart, a.selectionEnd);
    a.closest('#panel-codigo').querySelector('main').before(this.caja);
    if (elegido && !elegido.includes('\n')) this.entrada.value = elegido;
    this.entrada.focus();
    this.entrada.select();
    this.buscar(a.selectionStart);
  },

  // sin distinguir mayúsculas; arranca en la primera coincidencia desde el cursor
  buscar(desde, mover = true) {
    const texto = Editor.area.value.toLowerCase(), q = this.entrada.value.toLowerCase();
    this.lugares = [];
    for (let i = q ? texto.indexOf(q) : -1; i >= 0; i = texto.indexOf(q, i + q.length)) this.lugares.push(i);
    this.largo = q.length;
    const k = this.lugares.findIndex(p => p >= desde);
    this.listar();
    this.ir(k < 0 ? 0 : k, mover);
  },

  listar() {
    const v = Editor.area.value, ol = this.caja.querySelector('ol');
    ol.textContent = '';
    this.lugares.forEach((p, i) => {
      const li = document.createElement('li'), n = document.createElement('b'), m = document.createElement('mark');
      const ini = v.lastIndexOf('\n', p - 1) + 1;
      let fin = v.indexOf('\n', p);
      if (fin < 0) fin = v.length;
      n.textContent = v.slice(0, p).split('\n').length;
      m.textContent = v.slice(p, p + this.largo);
      li.append(n, (p - ini > 30 ? '…' : '') + v.slice(Math.max(p ? ini : 0, p - 30), p), m, v.slice(p + this.largo, Math.min(fin, p + 60)));
      li.onclick = () => this.ir(i);
      li.ondblclick = () => this.cerrar();
      ol.append(li);
    });
  },

  ir(i, mover = true) {
    const n = this.lugares.length;
    this.caja.querySelector('span').textContent = n ? '' : this.entrada.value ? 'sin resultados' : '';
    if (n) {
      this.actual = ((i % n) + n) % n;
      this.caja.querySelector('span').textContent = (this.actual + 1) + ' / ' + n;
      this.caja.querySelectorAll('li').forEach((li, k) => li.classList.toggle('actual', k === this.actual));
      this.caja.querySelector('li.actual').scrollIntoView?.({ block: 'nearest' });
    }
    this.marcar();
    const marca = mover && this.capa?.querySelector('.actual');
    if (marca) {
      const a = Editor.area;
      a.scrollTop = Math.max(0, marca.offsetTop - a.clientHeight / 2);
      a.scrollLeft = Math.max(0, marca.offsetLeft - a.clientWidth / 2);
      this.marcar();
    }
  },

  // resalta todas las coincidencias detrás del texto
  marcar() {
    this.capa?.remove();
    this.capa = null;
    if (!this.abierto() || !this.lugares.length) return;
    const a = Editor.area, v = a.value, esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let html = '', desde = 0;
    this.lugares.forEach((p, k) => {
      html += esc(v.slice(desde, p)) + `<b class="hallado${k === this.actual ? ' actual' : ''}">${esc(v.slice(p, p + this.largo))}</b>`;
      desde = p + this.largo;
    });
    const c = this.capa = Editor.capa('buscar-capa');
    c.firstChild.innerHTML = html + esc(v.slice(desde)) + '\n ';
    c.style.width = a.clientWidth + 2 + 'px';
    c.style.height = a.clientHeight + 2 + 'px';
    c.firstChild.style.transform = `translate(${-a.scrollLeft}px, ${-a.scrollTop}px)`;
    a.parentElement.prepend(c);
  },

  // al salir, queda seleccionada la coincidencia donde estabas
  cerrar() {
    const p = this.lugares[this.actual];
    this.caja.remove();
    this.marcar();
    Editor.area.focus();
    if (p !== undefined) Editor.area.setSelectionRange(p, p + this.largo);
    Editor.pintar();
  }
};
