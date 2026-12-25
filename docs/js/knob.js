// Perilla plana. Misma interfaz que VSlider (value, setValue, destroy), así nada más cambia.
// Arrastrar ↕ (Shift: fino) · rueda o flechas con foco · doble clic: escribir el número
function Knob(o) {
  this.min = o.min; this.max = o.max; this.step = o.step || 0; this.log = !!o.log;
  this.format = o.format; this.onChange = o.onChange || function () {};
  const el = this.el = document.createElement('div');
  el.className = 'knob';
  el.tabIndex = 0;
  el.setAttribute('role', 'slider');
  el.setAttribute('aria-valuemin', this.min);
  el.setAttribute('aria-valuemax', this.max);
  el.innerHTML = '<div class="dial"><div class="aguja"></div></div><em></em>';
  this.value = this._sanitize(o.value);
  this._updateUI();

  let y0 = null, n0 = 0;
  const mover = n => this.setValue(this._normToValue(n), true);
  const paso = d => {
    if (this.log || !this.step) mover(this._valueToNorm(this.value) + d / 100);
    else this.setValue(this.value + d * this.step, true);
  };
  el.addEventListener('pointerdown', e => {
    if (e.target.tagName === 'INPUT') return;
    y0 = e.clientY; n0 = this._valueToNorm(this.value);
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (y0 !== null && e.clientY !== y0) mover(n0 + (y0 - e.clientY) / (e.shiftKey ? 900 : 150));
  });
  el.addEventListener('pointerup', () => { y0 = null; });
  el.addEventListener('pointercancel', () => { y0 = null; });
  el.addEventListener('wheel', e => {
    if (document.activeElement !== el) return;
    e.preventDefault(); paso(e.deltaY < 0 ? 1 : -1);
  }, { passive: false });
  el.addEventListener('keydown', e => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (d && e.target === el) { e.preventDefault(); e.stopPropagation(); paso(d); }
  });
  el.addEventListener('dblclick', () => {
    const em = el.querySelector('em'), inp = document.createElement('input');
    inp.value = Math.round(this.value * 1000) / 1000;
    em.textContent = '';
    em.append(inp);
    inp.select();
    const fin = ok => {
      const v = parseFloat(inp.value.replace(',', '.'));
      inp.onblur = null;
      inp.remove();
      if (ok && isFinite(v)) this.setValue(v, true); else this._updateUI();
    };
    inp.onblur = () => fin(true);
    inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') fin(true); if (e.key === 'Escape') fin(false); };
  });
}
Knob.prototype = Object.create(VSlider.prototype);
Knob.prototype._updateUI = function () {
  const n = clamp(this._valueToNorm(this.value) || 0, 0, 1), texto = this.format(this.value);
  this.el.style.setProperty('--n', n);
  this.el.querySelector('em').textContent = texto;
  this.el.setAttribute('aria-valuenow', this.value);
  this.el.setAttribute('aria-valuetext', texto);
};
Knob.prototype.destroy = function () {};

// abre la tarjeta y la pestaña donde está el control, para que los atajos puedan enfocarlo
function revelar(el) {
  const tarjeta = el.closest('.pista'), panel = el.closest('.card-controls');
  if (tarjeta.classList.contains('minimized')) App.views.find(v => v.element === tarjeta).toggleControls();
  tarjeta.classList.add('v-' + panel.className.match(/p-(\w+)/)[1]);
  el.focus();
}
Knob.prototype.focus = function () { revelar(this.el); };
