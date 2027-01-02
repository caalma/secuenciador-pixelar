// Reloj de audio (opcional), reverberación y operadores de bits
const Reloj = {
  audio: false,
  t0: 0,

  // mismo instante de arranque para todo lo que se lanza junto
  origen() {
    if (!this.t0) {
      this.t0 = AudioEngine.ctx.currentTime + 0.05;
      setTimeout(() => { this.t0 = 0; }, 0);
    }
    return this.t0;
  },

  // cada paso se agenda con 0,1 s de anticipación en el reloj de la placa de sonido
  latido() {
    if (!this.audio || !AudioEngine.ctx) return;
    const ahora = AudioEngine.ctx.currentTime;
    for (const s of App.sequencers) {
      if (!s.isPlaying) continue;
      if (!(s.proximo >= ahora - 0.2)) s.proximo = ahora + 0.01;
      for (let i = 0; i < 20 && s.proximo < ahora + 0.1; i++) {
        s.playStep(s.currentIndex, s.proximo);
        s._advance();
        s.proximo += Math.max(s.stepDuration / 1000, 0.01);
      }
    }
  },

  usar(audio) {
    if (audio && !this.latiendo) {
      this.latiendo = true;
      // un Worker sigue latiendo aunque la pestaña esté oculta
      try {
        const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),25)'])));
        w.onmessage = () => this.latido();
      } catch { setInterval(() => this.latido(), 25); }
    }
    const casilla = document.getElementById('reloj-switch');
    if (casilla) casilla.checked = audio;
    try { localStorage.setItem('pixelar.reloj', audio ? '1' : '0'); } catch {}
    if (audio === this.audio) return;
    this.audio = audio;
    for (const s of App.sequencers) {
      clearTimeout(s.timeout);
      s.timeout = null;
      s._schedule();
    }
  },

  init() {
    document.getElementById('reloj-switch').onchange = e => this.usar(e.target.checked);
    try { if (localStorage.getItem('pixelar.reloj') === '1') this.usar(true); } catch {}
  }
};

const planificarClasico = Sequencer.prototype._schedule;
Sequencer.prototype._schedule = function () {
  if (!Reloj.audio || !AudioEngine.ctx) return planificarClasico.call(this);
  if (this.isPlaying) this.proximo = Reloj.origen();
};

// reverberación: cada pista elige cuánto envía (SALA) y cuánto dura (COLA); las colas iguales comparten nodo
const Sala = {
  nodos: new Map(),
  nodo(seg) {
    let n = this.nodos.get(seg);
    if (n) return n;
    const ctx = AudioEngine.ctx, largo = Math.round(ctx.sampleRate * seg), b = ctx.createBuffer(2, largo, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < largo; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / largo, 3);
    }
    n = ctx.createConvolver();
    n.buffer = b;
    n.connect(AudioEngine.bus);
    this.nodos.set(seg, n);
    return n;
  },
  // suelta las colas que ya ninguna pista usa
  limpiar() {
    const usadas = new Set(App.sequencers.map(s => s.fx.cola));
    for (const [seg, n] of this.nodos) if (!usadas.has(seg)) { n.disconnect(); this.nodos.delete(seg); }
  }
};

TrackFX.prototype.conectarSala = function () {
  if (this.conectada === this.cola) return;
  if (this.conectada !== undefined) this.envio.disconnect();
  this.envio.connect(Sala.nodo(this.cola));
  this.conectada = this.cola;
};

TrackFX.prototype.setReverb = function (v) {
  if (!this.output || (!this.envio && !v)) return;
  if (!this.envio) {
    this.envio = AudioEngine.ctx.createGain();
    this.envio.gain.value = 0;
    if (this.despierta) this.output.connect(this.envio);
    this.cola = this.cola || 2.5;
    this.conectarSala();
  }
  this.envio.gain.setTargetAtTime(clamp(v, 0, 1), this._time(), 0.02);
};

TrackFX.prototype.setCola = function (seg) {
  this.cola = Math.round(clamp(seg, 0.1, 10) * 10) / 10;
  clearTimeout(this.esperaCola); // al girar la perilla, se recalcula una sola vez
  this.esperaCola = setTimeout(() => {
    if (this.envio) { this.conectarSala(); Sala.limpiar(); }
  }, 150);
};

(() => {
  const dos = f => m => { const b = Math.trunc(m.num()), a = Math.trunc(m.num()); m.push(f(a, b)); };
  vm.usar({
    nombre: 'motor',
    palabras: {
      RELOJ: m => Reloj.usar(m.num() !== 0),
      AND: dos((a, b) => a & b), OR: dos((a, b) => a | b), XOR: dos((a, b) => a ^ b),
      NAND: dos((a, b) => ~(a & b) & 255), NOT: m => m.push(~Math.trunc(m.num()) & 255),
      SHL: dos((a, b) => a << b), SHR: dos((a, b) => a >>> b)
    },
    ayuda: {
      RELOJ: '1 reloj de audio (preciso) · 0 clásico',
      AND: 'a b → bits', OR: 'a b → bits', XOR: 'a b → bits', NAND: 'a b → bits (8 bits)',
      NOT: 'a → inverso en 8 bits', SHL: 'a n → desplaza a la izquierda', SHR: 'a n → desplaza a la derecha'
    }
  });
})();
