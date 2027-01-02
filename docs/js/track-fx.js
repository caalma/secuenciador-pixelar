function TrackFX() {
  this.mode = 'off';

  AudioEngine.init();

  var ctx = AudioEngine.ctx;

  if (!ctx) {
    this.input = null;
    this.filter = null;
    this.delay = null;
    this.feedback = null;
    this.dry = null;
    this.wet = null;
    this.sum = null;
    this.muteSolo = null;
    this.panner = null;
    this.output = null;
    return;
  }

  this.input = ctx.createGain();
  this.filter = ctx.createBiquadFilter();
  this.delay = ctx.createDelay(2.0);
  this.feedback = ctx.createGain();
  this.dry = ctx.createGain();
  this.wet = ctx.createGain();
  this.sum = ctx.createGain();
  this.muteSolo = ctx.createGain();
  this.panner = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
  this.output = ctx.createGain();

  this.saturador = ctx.createWaveShaper();
  this.saturador.oversample = '2x';
  this.filter.frequency.value = 20000;
  this.filter.Q.value = 0.0001;

  // solo se conecta lo que se usa; ver _cablear y despertar
  this.satActiva = false;
  this.mezcla = 0;
  this.tiempoEco = 0.25;
  this.realimentacion = 0.3;
  this.hasta = 0;
  this.despierta = false;
  this.dry.connect(this.sum);
  this.wet.connect(this.sum);

  this.sum.connect(this.muteSolo);
  this.muteSolo.connect(this.panner);
  this.panner.connect(this.output);

  this.setFilterMode('off');
  this.setCutoff(1000);
  this.setQ(1);
  this.setDelayTime(0.25);
  this.setFeedback(0.3);
  this.setMix(0);
  this.setPan(0);
  this.setAudible(true);
  this._cablear();
}

TrackFX.prototype._time = function () {
  return AudioEngine.ctx ? AudioEngine.ctx.currentTime : 0;
};

// input → [saturador] → [filtro] → directo  (y, si hay mezcla, → eco)
TrackFX.prototype._cablear = function () {
  if (!this.input) return;

  var sat = this.satActiva, filtro = this.mode !== 'off', eco = this.mezcla > 0 || !!this.apagandoEco;
  var forma = [sat, filtro, eco].join();
  if (forma === this.forma) return;

  var habiaEco = this.conEco;
  this.forma = forma;
  this.conEco = eco;

  this.input.disconnect();
  this.saturador.disconnect();
  this.filter.disconnect();

  // un eco que vuelve a conectarse empieza vacío, sin repeticiones viejas
  if (!eco || !habiaEco) {
    this.delay.disconnect();
    this.feedback.disconnect();
  }
  if (eco && !habiaEco) {
    var ctx = AudioEngine.ctx;
    this.delay = ctx.createDelay(2.0);
    this.feedback = ctx.createGain();
    this.delay.delayTime.value = this.tiempoEco;
    this.feedback.gain.value = this.realimentacion;
    this.delay.connect(this.wet);
    this.delay.connect(this.feedback);
    this.feedback.connect(this.delay);
  }

  var salida = this.input;
  if (sat) { salida.connect(this.saturador); salida = this.saturador; }
  if (filtro) { salida.connect(this.filter); salida = this.filter; }
  salida.connect(this.dry);
  if (eco) salida.connect(this.delay);
};

// La cadena de la pista solo se procesa mientras suena algo: una pista quieta no gasta CPU.
TrackFX.prototype.despertar = function (hasta) {
  if (!this.output) return;

  this.hasta = Math.max(this.hasta, hasta);
  if (!this.despierta) {
    this.despierta = true;
    this.output.connect(AudioEngine.bus);
    if (this.envio) this.output.connect(this.envio);
  }
  if (!this.sueno) this._vigilar();
};

// cuánto siguen sonando las repeticiones del eco (hasta caer 60 dB)
TrackFX.prototype._resto = function () {
  if (!this.conEco) return 0.5;
  var fb = this.realimentacion;
  return 0.5 + this.tiempoEco * (1 + (fb > 0.001 ? Math.log(0.001) / Math.log(fb) : 0));
};

TrackFX.prototype._vigilar = function () {
  var self = this;
  var falta = this.hasta + this._resto() - this._time();

  if (falta <= 0) {
    this.sueno = null;
    this.despierta = false;
    this.output.disconnect();
    return;
  }
  this.sueno = setTimeout(function () { self._vigilar(); }, falta * 1000 + 100);
};

TrackFX.prototype.setFilterMode = function (mode) {
  this.mode = mode;

  if (!this.filter) return;

  if (mode === 'lp') {
    this.filter.type = 'lowpass';
  } else if (mode === 'hp') {
    this.filter.type = 'highpass';
  } else if (mode === 'bp') {
    this.filter.type = 'bandpass';
  }

  this._cablear();
};

TrackFX.prototype.setCutoff = function (v) {
  if (!this.filter) return;

  this.filter.frequency.setTargetAtTime(
    clamp(v, 20, 20000),
    this._time(),
    0.01
  );
};

TrackFX.prototype.setQ = function (v) {
  if (!this.filter) return;

  this.filter.Q.setTargetAtTime(
    clamp(v, 0.0001, 30),
    this._time(),
    0.01
  );
};

TrackFX.prototype.setDelayTime = function (v) {
  if (!this.delay) return;

  this.tiempoEco = clamp(v, 0.01, 1.8);
  this.delay.delayTime.setTargetAtTime(this.tiempoEco, this._time(), 0.01);
};

TrackFX.prototype.setFeedback = function (v) {
  if (!this.feedback) return;

  this.realimentacion = clamp(v, 0, 0.95);
  this.feedback.gain.setTargetAtTime(this.realimentacion, this._time(), 0.01);
};

TrackFX.prototype.setMix = function (v) {
  if (!this.dry || !this.wet) return;

  v = clamp(v, 0, 1);

  var antes = this.mezcla;
  this.mezcla = v;
  clearTimeout(this.apagandoEco);
  this.apagandoEco = null;

  // al bajar a 0 se desconecta recién cuando terminó el fundido, para que no haga click
  if (!v && antes) {
    var self = this;
    this.apagandoEco = setTimeout(function () {
      self.apagandoEco = null;
      self._cablear();
    }, 150);
  }

  this.dry.gain.setTargetAtTime(1 - v, this._time(), 0.01);
  this.wet.gain.setTargetAtTime(v, this._time(), 0.01);
  this._cablear();
};

TrackFX.prototype.setPan = function (v) {
  if (this.panner && this.panner.pan) {
    this.panner.pan.setTargetAtTime(
      clamp(v, -1, 1),
      this._time(),
      0.01
    );
  }
};

TrackFX.prototype.setVolume = function (v) {
  if (this.output) this.output.gain.setTargetAtTime(clamp(v, 0, 2), this._time(), 0.01);
};

TrackFX.prototype.setAudible = function (audible) {
  if (!this.muteSolo) return;

  this.muteSolo.gain.setTargetAtTime(
    audible ? 1 : 0,
    this._time(),
    0.01
  );
};

TrackFX.prototype.dispose = function () {
  clearTimeout(this.sueno);
  clearTimeout(this.apagandoEco);
  var nodes = [
    this.input,
    this.saturador,
    this.envio,
    this.filter,
    this.delay,
    this.feedback,
    this.dry,
    this.wet,
    this.sum,
    this.muteSolo,
    this.panner,
    this.output
  ];

  for (var i = 0; i < nodes.length; i++) {
    if (nodes[i]) {
      try {
        nodes[i].disconnect();
      } catch (e) {}
    }
  }
};
