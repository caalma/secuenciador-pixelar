// WAIT: deja en pausa una ejecución y la retoma después; muestra el avance en el panel
const Esperas = {
  activas: new Set(),

  agendar(tarea, ms, fallo, fin) {
    // cada ejecución conserva su pila y su pista mientras las demás siguen
    const ctx = {
      pila: vm.pila, vuelta: vm.vuelta,
      objetivo: vm.objetivo || App.sequencers[App.focusedIndex] || null
    };
    const e = { fin, aviso: this.aviso(ms) };
    e.reloj = setTimeout(() => this.seguir(e, tarea, ctx, fallo), ms);
    this.activas.add(e);
  },

  seguir(e, tarea, ctx, fallo) {
    this.quitar(e);
    const antes = { pila: vm.pila, vuelta: vm.vuelta, objetivo: vm.objetivo, insertar: vm.insertar, enLinea: vm.enLinea };
    Object.assign(vm, ctx, { insertar: [], enLinea: [] });
    try {
      const r = tarea.next();
      if (!r.done) this.agendar(tarea, r.value, fallo, e.fin);
      else e.fin?.();
      if (vm.enLinea.length) PanelCodigo.insertarEnLinea(vm.enLinea.join(' '));
      if (vm.insertar.length) PanelCodigo.insertar(vm.insertar.join('\n\n'), true);
    } catch (x) {
      e.fin?.();
      if (fallo) fallo(x); else vm.decir('✗ ' + x.message);
    } finally {
      Object.assign(vm, antes);
    }
  },

  quitar(e) {
    this.activas.delete(e);
    e.aviso?.remove();
  },

  cancelar() {
    for (const e of [...this.activas]) {
      clearTimeout(e.reloj);
      this.quitar(e);
      e.fin?.();
    }
  },

  aviso(ms) {
    const salida = PanelCodigo.caja?.querySelector('pre');
    if (!salida) return null;
    const d = salida.ownerDocument.createElement('div');
    d.className = 'espera';
    d.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/><circle class="avance" cx="8" cy="8" r="6" pathLength="100"/></svg>';
    d.append('WAIT ' + ms + ' ms');
    d.querySelector('.avance').style.animationDuration = ms + 'ms';
    salida.before(d);
    return d;
  }
};

vm.usar({
  nombre: 'esperas',
  palabras: {
    WAIT: m => {
      const ms = clamp(Math.round(m.num()), 0, 3600000);
      return (function* () { yield ms; })();
    }
  },
  ayuda: { WAIT: 'ms →  pausa el código sin frenar el sonido (PARAR cancela)' }
});
