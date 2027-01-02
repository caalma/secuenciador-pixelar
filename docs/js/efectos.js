// Saturador por pista y compresor global. En 0 no tocan el sonido.
TrackFX.prototype.setSat = function (v) {
  if (!this.saturador) return;
  v = clamp(v, 0, 1);
  this.satActiva = v > 0;
  if (!v) { this.saturador.curve = null; this._cablear(); return; }
  // curva tanh: redondea las puntas; la compensación evita que suba demasiado el volumen
  const k = 1 + v * 20, n = 2048, curva = new Float32Array(n), nivel = (1 - 0.45 * v) / Math.tanh(k);
  for (let i = 0; i < n; i++) curva[i] = Math.tanh(k * (2 * i / (n - 1) - 1)) * nivel;
  this.saturador.curve = curva;
  this._cablear();
};

const Compresor = {
  umbral: -24,     // dB
  proporcion: 1,   // n:1 · en 1 no comprime
  perillas: {},

  poner(clave, v) {
    this[clave] = v;
    AudioEngine.init();
    const ctx = AudioEngine.ctx;
    if (!ctx?.createDynamicsCompressor) return;
    const usar = this.proporcion > 1;
    if (!this.nodo) {
      if (!usar) return;
      this.nodo = ctx.createDynamicsCompressor();
      this.nodo.knee.value = 12;
      this.nodo.attack.value = 0.008;
      this.nodo.release.value = 0.25;
      this.nodo.connect(AudioEngine.globalGain);
    }
    this.nodo.threshold.setTargetAtTime(this.umbral, ctx.currentTime, 0.02);
    this.nodo.ratio.setTargetAtTime(this.proporcion, ctx.currentTime, 0.02);
    // entre la mezcla y el volumen general (así también se graba); en 1:1 se saltea
    if (usar !== !!this.activo) {
      this.activo = usar;
      AudioEngine.bus.disconnect();
      AudioEngine.bus.connect(usar ? this.nodo : AudioEngine.globalGain);
    }
  },

  init() {
    const lugar = document.getElementById('global-comp'), nombre = document.createElement('label');
    nombre.textContent = 'COMP';
    nombre.title = 'Compresor general';
    lugar.append(nombre);
    const crear = (clave, min, max, step, format, ayuda) => {
      const p = this.perillas[clave] = new Knob({
        min, max, step, value: this[clave], below: true, format,
        onChange: v => this.poner(clave, v)
      });
      const el = p.getElement();
      el.title = ayuda;
      el.setAttribute('aria-label', ayuda);
      lugar.append(el);
    };
    crear('umbral', -60, 0, 1, v => Math.round(v) + 'dB',
      'Umbral (CMPUMB): nivel a partir del cual se comprime');
    crear('proporcion', 1, 20, 0.1, v => v.toFixed(1) + ':1',
      'Proporción (CMPPRO): cuánto se reduce lo que pasa el umbral. En 1:1 no actúa');
  }
};

vm.usar({
  nombre: 'compresor',
  palabras: {
    CMPUMB: m => Compresor.perillas.umbral.setValue(m.num(), true),
    CMPPRO: m => Compresor.perillas.proporcion.setValue(m.num(), true)
  },
  ayuda: {
    CMPUMB: 'n →  umbral del compresor general, en dB (-60..0)',
    CMPPRO: 'n →  proporción del compresor general (1..20; 1 = sin comprimir)'
  }
});
