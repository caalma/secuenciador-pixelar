function Sequencer(grid) {
  this.grid = grid;
  this.view = null;
  this.fx = new TrackFX();

  this.isPlaying = false;
  this.isReversed = false;
  this.cabeza = true;
  this.currentIndex = 0;
  this.stepDuration = 100;
  this.timeout = null;
  this.activeIndex = -1;
  this.currentVoice = null;

  this.mute = false;
  this.solo = false;
}

Sequencer.prototype.attachView = function (view) {
  this.view = view;
};

Sequencer.prototype.getTotal = function () {
  return this.grid.getLength();
};

Sequencer.prototype.setStepDuration = function (ms) {
  this.stepDuration = Math.max(10, ms);
};

Sequencer.prototype._killCurrent = function () {
  if (!this.currentVoice) return;

  var voice = this.currentVoice;
  this.currentVoice = null;

  try {
    voice.src.stop(AudioEngine.now() + 0.001);
  } catch (e) {}

  try {
    voice.src.out.disconnect();
  } catch (e) {}

  try {
    voice.gain.disconnect();
  } catch (e) {}
};

Sequencer.prototype.playStep = function (index, cuando) {
  if (index < 0 || index >= this.getTotal()) return;

  AudioEngine.resume();
  var gray = this.grid.get(index);
  var volume = Math.max(gray / 255, 0.0001);

  var freq = this.view ? this.view.getFreq() : 440;
  var type = this.view ? this.view.getWave() : 'sine';
  var fadePct = this.view ? this.view.getFade() : 50;
  var fade = clamp(fadePct / 100, 0, 1);

  var stepSecs = Math.max(this.stepDuration / 1000, 0.01);
  var now = cuando || AudioEngine.now() + 0.005;
  var stepEnd = now + stepSecs;

  var src = AudioEngine.createSource(type, freq, this.view ? this.view.posSlider.value : -1);
  if (!src) return;

  var gain = AudioEngine.createGain();
  if (!gain) return;

  src.out.connect(gain);

  if (this.fx.input) {
    gain.connect(this.fx.input);
  } else if (AudioEngine.ctx) {
    gain.connect(AudioEngine.ctx.destination);
  }

  var attack = Math.max(stepSecs * fade * 0.5, 0.002);
  var release = Math.max(stepSecs * fade * 0.5, 0.005);

  // ATQ y CAI: fracción del paso; en -1 manda FADE
  var atq = this.view ? this.view.atqSlider.value : -1;
  var cai = this.view ? this.view.caiSlider.value : -1;
  if (atq >= 0 || cai >= 0) {
    if (atq >= 0) attack = Math.max(stepSecs * atq, 0.002);
    if (cai >= 0) release = Math.max(stepSecs * cai, 0.005);
    var total = (attack + release) / (stepSecs * 0.99);
    if (total > 1) { attack /= total; release /= total; }
  }

  var attackEnd = now + attack;
  var releaseStart = stepEnd - release;
  var minValue = 0.0001;

  var g = gain.gain;

  g.setValueAtTime(minValue, now);

  if (releaseStart > attackEnd) {
    g.exponentialRampToValueAtTime(volume, attackEnd);
    g.setValueAtTime(volume, releaseStart);
    g.exponentialRampToValueAtTime(minValue, stepEnd);
  } else {
    var peakTime = now + stepSecs * 0.3;
    g.exponentialRampToValueAtTime(volume, peakTime);
    g.exponentialRampToValueAtTime(minValue, stepEnd);
  }

  // GLIS: la altura se desliza esos semitonos a lo largo del paso
  var glis = this.view ? this.view.glisSlider.value : 0;
  var altura = src.out.frequency || src.out.playbackRate;
  if (glis && altura) {
    altura.setValueAtTime(altura.value, now);
    altura.exponentialRampToValueAtTime(altura.value * Math.pow(2, glis / 12), stepEnd);
  }

  this.fx.despertar(stepEnd);

  // cada voz termina sola y ahí se suelta, sin esperar al recolector del navegador
  src.nodo.onended = function () {
    src.nodo.disconnect();
    src.out.disconnect();
    gain.disconnect();
  };

  src.start(now);
  src.stop(stepEnd);

  this.currentVoice = {
    src: src,
    gain: gain
  };

  this.activeIndex = index;
  if (this.cadas) vm.alPaso(this);

  if (this.view) {
    this.view.updateStepIndicator();
    this.view.markDirty();
  }
};

Sequencer.prototype._advance = function () {
  var total = this.getTotal();
  if (total <= 0) return;

  if (this.isReversed) {
    this.currentIndex = this.currentIndex <= 0 ? total - 1 : this.currentIndex - 1;
  } else {
    this.currentIndex = this.currentIndex >= total - 1 ? 0 : this.currentIndex + 1;
  }
};

Sequencer.prototype._schedule = function () {
  if (!this.isPlaying) return;

  this.playStep(this.currentIndex);
  this._advance();

  var self = this;

  this.timeout = setTimeout(function () {
    self._schedule();
  }, this.stepDuration);
};

Sequencer.prototype.start = function () {
  if (this.isPlaying || this.getTotal() === 0) return;

  AudioEngine.resume();

  this.isPlaying = true;
  this.activeIndex = this.currentIndex;

  if (this.view) {
    this.view.updateTransportUI();
  }

  if (typeof App !== 'undefined' && App.refreshGlobalTransport) {
    App.refreshGlobalTransport();
  }

  this._schedule();
};

Sequencer.prototype.pause = function () {
  if (!this.isPlaying) return;

  this.isPlaying = false;

  if (this.timeout) {
    clearTimeout(this.timeout);
    this.timeout = null;
  }

  this._killCurrent();
  this.activeIndex = -1;

  if (this.view) {
    this.view.updateTransportUI();
    this.view.updateStepIndicator();
    this.view.markDirty();
  }

  if (typeof App !== 'undefined' && App.refreshGlobalTransport) {
    App.refreshGlobalTransport();
  }
};

Sequencer.prototype.togglePlay = function () {
  if (this.isPlaying) {
    this.pause();
  } else {
    this.start();
  }
};

Sequencer.prototype.stop = function () {
  this.pause();

  this.currentIndex = this.isReversed ? this.getTotal() - 1 : 0;

  if (this.view) {
    this.view.updateStepIndicator();
    this.view.markDirty();
  }
};

Sequencer.prototype.toggleReverse = function () {
  this.isReversed = !this.isReversed;

  if (!this.isPlaying) {
    this.currentIndex = this.isReversed ? this.getTotal() - 1 : 0;
  }

  if (this.view) {
    this.view.updateTransportUI();
    this.view.updateStepIndicator();
    this.view.markDirty();
  }
};

Sequencer.prototype.alignToZero = function () {
  var wasPlaying = this.isPlaying;

  if (this.timeout) {
    clearTimeout(this.timeout);
    this.timeout = null;
  }

  this.currentIndex = 0;
  this._killCurrent();

  if (wasPlaying) {
    this.isPlaying = true;
    this.activeIndex = 0;
    this._schedule();
  } else {
    this.activeIndex = -1;
  }

  if (this.view) {
    this.view.updateStepIndicator();
    this.view.updateTransportUI();
    this.view.markDirty();
  }
};

Sequencer.prototype.setCabeza = function (value) {
  this.cabeza = !!value;
  if (this.view) {
    this.view.updateTransportUI();
    this.view.markDirty();
  }
};

Sequencer.prototype.setMute = function (value) {
  this.mute = !!value;

  if (typeof App !== 'undefined' && App.updateTrackAudibilityAll) {
    App.updateTrackAudibilityAll();
  }

  if (this.view) {
    this.view.updateTransportUI();
  }
};

Sequencer.prototype.setSolo = function (value) {
  this.solo = !!value;

  if (typeof App !== 'undefined' && App.updateTrackAudibilityAll) {
    App.updateTrackAudibilityAll();
  }

  if (this.view) {
    this.view.updateTransportUI();
  }
};

Sequencer.prototype.getState = function () {
  var view = this.view;
  var estado = {
    id: this.id,
    width: this.grid.width,
    height: this.grid.height,
    pixelData: this.grid.toJSON(),
    isReversed: this.isReversed,
    cabeza: this.cabeza,
    currentIndex: this.currentIndex,
    mute: this.mute,
    solo: this.solo,
    ctrlHidden: view ? view.ctrlHidden() : false
  };
  Params.forEach(function (p) { estado[p.clave] = leerParam(view, p); });
  return estado;
};
