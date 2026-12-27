// Atajos sobre la pista en foco. Una letra "arma" un control (sin abrir ni enfocar nada);
// después: 1-9 = 10-90 %, 0 = 100 %, flechas ajustan (Shift: paso grande), Esc/Enter suelta.
// Sin control armado, los números cambian el GRIS y ↑↓ cambian de pista.
// Las letras salen de la propiedad "atajo" de cada entrada de Params.
var KeyboardManager = {
  armado: null,

  init: function () {
    var self = this;
    document.addEventListener('keydown', function (e) { self.handle(e); });
    document.addEventListener('pointerdown', function () { self.soltar(); }, true);

    // Alt+C: compacta o abre la pista en foco · Alt+Shift+C: todas
    document.addEventListener('keydown', function (e) {
      if (!e.altKey || e.ctrlKey || e.code !== 'KeyC') return;
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) {
        var cerrar = App.views.some(function (v) { return v.abierta(); });
        App.views.forEach(function (v) { if (v.abierta() === cerrar) v.toggleControls(); });
      } else if (App.views[App.focusedIndex]) {
        App.views[App.focusedIndex].toggleControls();
      }
    }, true);
  },

  soltar: function () {
    this.armado = null;
    this.aviso(null);
  },

  // cartel flotante sobre la pista: se ve también en compacto y en zen
  aviso: function (view, texto, fijo) {
    clearTimeout(this.reloj);
    if (this.cartel) this.cartel.remove();
    if (!view) return;
    var c = this.cartel = document.createElement('div');
    c.className = 'aviso';
    c.textContent = texto;
    view.element.appendChild(c);
    if (!fijo) this.reloj = setTimeout(function () { c.remove(); }, 900);
  },

  mostrar: function (view) {
    var p = this.armado, texto;
    if (p === 'dims') texto = 'TAMAÑO ' + view.sequencer.grid.width + 'x' + view.sequencer.grid.height;
    else {
      var v = view[p.ctl].value;
      texto = p.etiqueta + ' ' + (p.opciones ? v : p.fmt(v));
    }
    this.aviso(view, texto, !!this.armado);
  },

  armar: function (view, p) {
    this.armado = p;
    // copia del dibujo: achicar y agrandar con flechas no pierde píxeles
    if (p === 'dims') this.copia = view.sequencer.grid.data.slice();
    this.mostrar(view);
  },

  numero: function (view, n) {
    var p = this.armado || Params.find(function (x) { return x.clave === 'gray'; });
    if (p === 'dims') return;
    if (p.opciones) this.opcion(view, p, (n || 10) - 1);
    else {
      var ctl = view[p.ctl];
      ctl.setValue(ctl._normToValue(n ? n / 10 : 1), true);
    }
    var armado = this.armado;
    this.armado = p;
    this.mostrar(view);
    this.armado = armado;
    if (!armado) this.aviso(view, p.etiqueta + ' ' + p.fmt(view[p.ctl].value));
  },

  opcion: function (view, p, i) {
    var lista = p.opciones(), o = lista[((i % lista.length) + lista.length) % lista.length];
    view[p.ctl].value = o.value;
    p.aplicar(view, o.value);
  },

  flecha: function (view, tecla, grande) {
    var p = this.armado;
    var d = tecla === 'ArrowUp' || tecla === 'ArrowRight' ? 1 : -1;
    if (p === 'dims') {
      var g = view.sequencer.grid, horizontal = tecla === 'ArrowLeft' || tecla === 'ArrowRight';
      var paso = d * (grande ? 4 : 1);
      var w = clamp(g.width + (horizontal ? paso : 0), 1, 100);
      var h = clamp(g.height + (horizontal ? 0 : paso), 1, 100);
      view.applyResize(w, h);
      g.data.set(this.copia.subarray(0, w * h));
      view.markDirty();
    } else if (p.opciones) {
      var i = p.opciones().findIndex(function (o) { return o.value === view[p.ctl].value; });
      this.opcion(view, p, i + d);
    } else {
      var ctl = view[p.ctl];
      if (p.log) ctl.setValue(ctl._normToValue(clamp(ctl._valueToNorm(ctl.value) + d * (grande ? 0.1 : 0.01), 0, 1)), true);
      else ctl.setValue(ctl.value + d * p.step * (grande ? 10 : 1), true);
    }
    this.mostrar(view);
  },

  handle: function (e) {
    var tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    var seq = App.sequencers[App.focusedIndex];
    var view = seq && seq.view;
    var k = e.key.toLowerCase();

    if (this.armado && (e.key === 'Escape' || e.key === 'Enter')) {
      this.soltar();
      e.preventDefault();
      return;
    }
    if (!this.armado && e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      Proyecto.mover(App.focusedIndex, App.focusedIndex + (e.key === 'ArrowLeft' ? -1 : 1));
      e.preventDefault();
      return;
    }
    if (/^Arrow/.test(e.key)) {
      if (this.armado && view) this.flecha(view, e.key, e.shiftKey);
      else if (e.key === 'ArrowUp') App.moveFocus(-1);
      else if (e.key === 'ArrowDown') App.moveFocus(1);
      else return;
      e.preventDefault();
      return;
    }
    if (!view) return;

    if (/^[0-9]$/.test(e.key)) this.numero(view, +e.key);
    else if (k === 'p') seq.togglePlay();
    else if (k === 'r') seq.toggleReverse();
    else if (k === 's') seq.stop();
    else if (k === 'm') seq.setMute(!seq.mute);
    else if (k === 'delete' || k === 'backspace') { this.soltar(); App.removeSequencer(seq); }
    else if (k === 'd') this.armar(view, 'dims');
    else {
      var p = Params.find(function (x) { return x.atajo === k; });
      if (!p) return;
      this.armar(view, p);
    }
    e.preventDefault();
  }
};
