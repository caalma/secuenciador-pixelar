function SequencerView(container, sequencer, state) {
  this.container = container;
  this.sequencer = sequencer;

  sequencer.attachView(this);

  this.element = null;
  this.canvas = null;
  this.ctx = null;
  this.dirty = true;
  this.sliders = [];

  this.zoom = state && state.zoom ? state.zoom : 15;

  this._buildDOM(state);
  this._bindEvents();
  this.applyAudioSettings();
  this.updateTransportUI();
  this.updateStepIndicator();
  this.markDirty();
}

SequencerView.prototype._el = function (tag, className, text) {
  var el = document.createElement(tag);

  if (className) {
    el.className = className;
  }

  if (text !== undefined) {
    el.textContent = text;
  }

  return el;
};

SequencerView.prototype.getFreq = function () {
  return this.freqSlider.value;
};

SequencerView.prototype.getWave = function () {
  var v = this.waveSelect.value;

  for (var i = 0; i < WAVE_OPTIONS.length; i++) {
    if (WAVE_OPTIONS[i].value === v) return v;
  }

  return 'sine';
};

SequencerView.prototype.getCycle = function () {
  return this.cycleSlider.value;
};

SequencerView.prototype.getGray = function () {
  return Math.round(this.graySlider.value);
};

SequencerView.prototype.getBrush = function () {
  return Math.round(this.brushSlider.value);
};

SequencerView.prototype.getFade = function () {
  return Math.round(this.fadeSlider.value);
};

SequencerView.prototype.getPan = function () {
  return this.panSlider.value;
};

SequencerView.prototype.getFilterMode = function () {
  var v = this.filterSelect.value;

  for (var i = 0; i < FILTER_OPTIONS.length; i++) {
    if (FILTER_OPTIONS[i].value === v) return v;
  }

  return 'off';
};

SequencerView.prototype.getCutoff = function () {
  return this.cutSlider.value;
};

SequencerView.prototype.getQ = function () {
  return this.qSlider.value;
};

SequencerView.prototype.getDelayTime = function () {
  return this.timeSlider.value;
};

SequencerView.prototype.getFeedback = function () {
  return this.fdbkSlider.value;
};

SequencerView.prototype.getDelayMix = function () {
  return this.mixSlider.value;
};

SequencerView.prototype.ctrlHidden = function () {
  return this.controlsDiv.classList.contains('hidden');
};

// INICIO solo se muestra cuando la onda es un audio propio
SequencerView.prototype.verPos = function () {
  this.posGroup.style.display = Muestras.es(this.waveSelect.value) ? '' : 'none';
};

SequencerView.prototype.setId = function (id) {
  id = String(id).trim();
  var seq = this.sequencer;
  if (!id || id.indexOf('"') >= 0) throw new Error('id inválido');
  if (App.sequencers.some(function (s) { return s !== seq && s.id === id; })) {
    throw new Error('el id ' + id + ' ya está en uso');
  }
  seq.id = id;
  this.idInput.value = id;
  this.tagNombre.textContent = id;
};

SequencerView.prototype.markDirty = function () {
  this.dirty = true;
  RenderLoop.pedir();
};

SequencerView.prototype.updateStepDurationFromCycle = function () {
  var cycle = this.getCycle();
  var width = this.sequencer.grid.width;
  var ms = width > 0 ? (cycle / width) * 1000 : 100;

  this.sequencer.setStepDuration(ms);
};

SequencerView.prototype.applyAudioSettings = function () {
  this.updateStepDurationFromCycle();

  var self = this;
  Params.forEach(function (p) {
    if (p.alCargar) p.aplicar(self, self[p.ctl].value);
  });
};

SequencerView.prototype._makeSliderGroup = function (labelText, options) {
  var group = this._el('div', 'control-group');
  group.appendChild(this._el('label', '', labelText));

  var slider = new Knob(options);
  this.sliders.push(slider);

  group.appendChild(slider.getElement());

  return {
    group: group,
    slider: slider
  };
};

SequencerView.prototype._createSelectGroup = function (labelText, options, selected) {
  var group = this._el('div', 'control-group');
  group.appendChild(this._el('label', '', labelText));

  var select = document.createElement('select');

  for (var i = 0; i < options.length; i++) {
    var opt = document.createElement('option');
    opt.value = options[i].value;
    opt.textContent = options[i].label;

    if (options[i].value === selected) {
      opt.selected = true;
    }

    select.appendChild(opt);
  }

  group.appendChild(select);

  return {
    group: group,
    select: select
  };
};

SequencerView.prototype._buildDOM = function (state) {
  var self = this;
  var grid = this.sequencer.grid;

  var dimsValue = grid.width + 'x' + grid.height;

  this.element = this._el('div', 'pista');
  this.element.classList.add('v-sonido');
  this.element.tabIndex = -1;

  var header = this._el('header');
  var boton = function (padre, texto, titulo) {
    var b = self._el('button', '', texto);
    b.type = 'button';
    b.title = titulo;
    padre.appendChild(b);
    return b;
  };
  header.appendChild(this._el('i', 'dot'));
  this.idInput = this._el('input', 'id-input');
  this.idInput.value = this.sequencer.id;
  this.idInput.title = 'Identificador de la pista';
  this.idInput.addEventListener('change', function () {
    try { self.setId(self.idInput.value); }
    catch (e) { alert(e.message); self.idInput.value = self.sequencer.id; }
  });
  header.appendChild(this.idInput);
  this.playPauseBtn = boton(header, '|>', 'Play/Pause');
  this.muteBtn = boton(header, 'M', 'Silenciar');
  this.soloBtn = boton(header, 'S', 'Solo');
  var mas = this._el('details', 'mas');
  var resumen = this._el('summary', '', '⋯');
  resumen.title = 'Más acciones';
  var menu = this._el('div');
  mas.appendChild(resumen);
  mas.appendChild(menu);
  header.appendChild(mas);
  this.stopBtn = boton(menu, 'Detener', 'Detener y volver al inicio');
  this.reverseBtn = boton(menu, 'Invertir', 'Invertir dirección');
  this.ctrlShowBtn = boton(menu, 'Compactar / abrir', 'Mostrar u ocultar controles (Alt+C)');
  boton(menu, 'Ajustar grilla', 'La grilla vuelve a ocupar el ancho').addEventListener('click', function () {
    self.element.classList.remove('manual');
    self.markDirty();
  });
  boton(menu, 'Duplicar', 'Crear una copia').addEventListener('click', function (e) {
    e.stopPropagation();
    var copia = self.sequencer.getState();
    delete copia.id;
    App.addSequencer(copia);
  });
  [['← Mover', -1], ['Mover →', 1]].forEach(function (m) {
    boton(menu, m[0], 'Reubicar la pista (Shift + flecha)').addEventListener('click', function () {
      var i = App.views.indexOf(self);
      Proyecto.mover(i, i + m[1]);
    });
  });
  this.deleteBtn = boton(menu, 'Borrar', 'Eliminar pista');
  menu.addEventListener('click', function () { mas.open = false; });
  this.element.addEventListener('focusout', function (e) { if (!mas.contains(e.relatedTarget)) mas.open = false; });
  this.miniPlayBtn = this._el('button'); // ya no se muestra: el header cumple su función

  this.controlsDiv = this._el('div', 'card-body');
  if (state && state.ctrlHidden) {
    this.controlsDiv.classList.add('hidden');
    this.element.classList.add('minimized');
  }

  /* Matrix controls */

  var matrixControls = this._el('div', 'card-controls');

  var dimsGroup = this._el('div', 'control-group');
  dimsGroup.appendChild(this._el('label', '', 'WxH'));

  this.dimsInput = document.createElement('input');
  this.dimsInput.type = 'text';
  this.dimsInput.value = dimsValue;
  dimsGroup.appendChild(this.dimsInput);

  var matrixButtonsGroup = this._el('div', 'control-group');
  matrixButtonsGroup.appendChild(this._el('label', '', 'MATRIZ'));

  var matrixRow = this._el('div', 'btn-row');

  this.clearBtn = this._el('button', 'small-btn', 'Limpiar');
  this.clearBtn.title = 'Pintar todo de negro';

  this.fillBtn = this._el('button', 'small-btn', 'Rellenar');
  this.fillBtn.title = 'Rellenar con el gris actual';

  matrixRow.appendChild(this.clearBtn);
  matrixRow.appendChild(this.fillBtn);

  this.cabBtn = this._el('button', 'small-btn', 'Cabeza');
  this.cabBtn.title = 'Mostrar u ocultar la cabeza lectora (CAB)';
  matrixRow.appendChild(this.cabBtn);
  matrixButtonsGroup.appendChild(matrixRow);

  matrixControls.appendChild(dimsGroup);
  matrixControls.appendChild(matrixButtonsGroup);
  this._grupo(matrixControls, 'matriz', state);

  /* Sound controls */

  var soundControls = this._el('div', 'card-controls');

  this._grupo(soundControls, 'sonido', state);
  /* FX controls */

  var fxControls = this._el('div', 'card-controls');

  this._grupo(fxControls, 'fx', state);

  this.statusLine = this._el('div', 'status-line', '');

  var nav = this._el('nav');
  var paneles = this._el('div', 'paneles');
  [['sonido', 'Sonido', soundControls], ['fx', 'FX', fxControls], ['matriz', 'Matriz', matrixControls]].forEach(function (t) {
    var b = boton(nav, t[1], t[1]);
    b.dataset.t = t[0];
    b.title = 'Mostrar u ocultar ' + t[1];
    b.addEventListener('click', function () {
      var cl = self.element.classList;
      cl.toggle('v-' + t[0]);
    });
    t[2].classList.add('p-' + t[0]);
    paneles.appendChild(t[2]);
  });
  dimsGroup.classList.add('ancho');
  matrixButtonsGroup.classList.add('ancho');
  this.controlsDiv.appendChild(nav);
  this.controlsDiv.appendChild(paneles);

  var canvasDiv = this._el('div', 'lienzo');
  this.canvas = document.createElement('canvas');
  canvasDiv.appendChild(this.canvas);
  this.ctx = this.canvas.getContext('2d');
  // si el navegador pierde el lienzo, se repinta entero
  this.canvas.addEventListener('contextrestored', function () { self.forma = null; self.markDirty(); });

  this.tag = this._el('div', 'tag');
  this.tag.appendChild(this._el('i', 'dot'));
  this.tagNombre = this._el('span', '', this.sequencer.id);
  this.tag.appendChild(this.tagNombre);

  this.element.appendChild(header);
  // si el menú flotante se sale por la derecha de la ventana, se corre hacia adentro
  var acomodar = function () {
    requestAnimationFrame(function () {
      header.style.marginLeft = '';
      var sobra = header.getBoundingClientRect().right - document.documentElement.clientWidth + 4;
      if (sobra > 4) header.style.marginLeft = -sobra + 'px';
    });
  };
  this.element.addEventListener('pointerover', acomodar);
  this.element.addEventListener('focusin', acomodar);
  this.element.appendChild(canvasDiv);
  this.tag.title = 'Doble clic: abrir o compactar';
  this.tag.tabIndex = 0;
  this.tag.addEventListener('dblclick', function () { self.toggleControls(); });
  this.element.appendChild(this.tag);
  this.element.appendChild(this.controlsDiv);
  this.element.appendChild(this.statusLine);
  this.container.appendChild(this.element);
};

// crea los controles de un grupo a partir del registro Params
SequencerView.prototype._grupo = function (destino, grupo, state) {
  var self = this;
  Params.filter(function (p) { return p.grupo === grupo; }).forEach(function (p) {
    var def = p.clave === 'zoom' ? self.zoom : p.def;
    var valor = state && state[p.clave] !== undefined ? state[p.clave] : def;
    var g;
    if (p.opciones) {
      g = self._createSelectGroup(p.etiqueta, p.opciones(), valor);
      self[p.ctl] = g.select;
      g.select.title = p.etiqueta;
      g.select.addEventListener('change', function () { p.aplicar(self, g.select.value); });
    } else {
      g = self._makeSliderGroup(p.etiqueta, {
        min: p.min, max: p.max, step: p.step, log: !!p.log, value: valor, format: p.fmt,
        onChange: function (v) { if (p.aplicar) p.aplicar(self, v); }
      });
      self[p.ctl] = g.slider;
    }
    if (p.clave === 'pos') {
      self.posGroup = g.group;
      g.group.style.display = state && Muestras.es(state.wave) ? '' : 'none';
    }
    if (p.opciones) g.group.classList.add('ancho');
    destino.appendChild(g.group);
  });
};

SequencerView.prototype._bindEvents = function () {
  var self = this;
  var drawing = false;
  var erasing = false;

  this.element.addEventListener('click', function () {
    App.focusView(self);
  });

  this.deleteBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    App.removeSequencer(self.sequencer);
  });

  this.ctrlShowBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.toggleControls();
  });

  this.miniPlayBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.sequencer.togglePlay();
  });

  this.dimsInput.addEventListener('keypress', function (e) {
    if (e.key !== 'Enter') return;

    var value = self.dimsInput.value.trim();
    var match = value.match(/^(\d+)x(\d+)$/);

    if (!match) {
      alert('Formato invalido. Usa WxH, por ejemplo 10x10');
      return;
    }

    var w = parseInt(match[1], 10);
    var h = parseInt(match[2], 10);

    if (w < 1 || h < 1 || w > 100 || h > 100) {
      alert('Las dimensiones deben estar entre 1 y 100.');
      return;
    }

    self.applyResize(w, h);
  });

  this.clearBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.sequencer.grid.clear();
    self.markDirty();
  });

  this.fillBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.sequencer.grid.fill(self.getGray());
    self.markDirty();
  });

  this.cabBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.sequencer.setCabeza(!self.sequencer.cabeza);
  });

  this.playPauseBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.sequencer.togglePlay();
  });

  this.reverseBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.sequencer.toggleReverse();
  });

  this.stopBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.sequencer.stop();
  });

  this.muteBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.sequencer.setMute(!self.sequencer.mute);
  });

  this.soloBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    self.sequencer.setSolo(!self.sequencer.solo);
  });

  this.canvas.addEventListener('contextmenu', function (e) {
    e.preventDefault();
  });

  this.canvas.addEventListener('pointerdown', function (e) {
    e.preventDefault();

    App.focusView(self);
    self.element.focus({ preventScroll: true });
    AudioEngine.resume();

    drawing = true;
    erasing = e.button === 2;

    self.paintAtEvent(e, erasing);
  });

  this.canvas.addEventListener('pointermove', function (e) {
    if (!drawing) return;
    self.paintAtEvent(e, erasing);
  });

  window.addEventListener('pointerup', function () {
    drawing = false;
    erasing = false;
  });

  this.canvas.addEventListener('pointerleave', function () {
    drawing = false;
    erasing = false;
  });
};

// en zen se abre solo a la vista: el estado de la pista no cambia
SequencerView.prototype.abierta = function () {
  return document.body.classList.contains('zen') ? this.element.classList.contains('zen-abierta') : !this.ctrlHidden();
};

SequencerView.prototype.toggleControls = function () {
  if (document.body.classList.contains('zen')) {
    this.element.classList.toggle('zen-abierta');
    return;
  }
  this.controlsDiv.classList.toggle('hidden');

  var hidden = this.controlsDiv.classList.contains('hidden');
  this.element.classList.toggle('minimized', hidden);
};

SequencerView.prototype.paintAtEvent = function (e, erase) {
  var rect = this.canvas.getBoundingClientRect();

  if (rect.width === 0 || rect.height === 0) return;

  var scaleX = this.canvas.width / rect.width;
  var scaleY = this.canvas.height / rect.height;

  var displayX = (e.clientX - rect.left) * scaleX;
  var displayY = (e.clientY - rect.top) * scaleY;

  var logicalX = Math.floor(displayX / this.zoom);
  var logicalY = Math.floor(displayY / this.zoom);

  var value = erase ? 0 : this.getGray();

  this.paintAtLogical(logicalX, logicalY, value);
};

SequencerView.prototype.paintAtLogical = function (x, y, value) {
  var grid = this.sequencer.grid;
  var brush = this.getBrush();
  var half = Math.floor(brush / 2);

  for (var dy = -half; dy <= half; dy++) {
    for (var dx = -half; dx <= half; dx++) {
      var nx = x + dx;
      var ny = y + dy;

      if (nx >= 0 && nx < grid.width && ny >= 0 && ny < grid.height) {
        grid.set(ny * grid.width + nx, value);
      }
    }
  }

  this.markDirty();
};

SequencerView.prototype.applyResize = function (newW, newH) {
  var seq = this.sequencer;

  seq.grid.resize(newW, newH);

  var total = seq.getTotal();

  if (total > 0) {
    seq.currentIndex = clamp(seq.currentIndex, 0, total - 1);
  } else {
    seq.currentIndex = 0;
  }

  this.dimsInput.value = newW + 'x' + newH;

  this.updateStepDurationFromCycle();
  this.updateStepIndicator();
  this.markDirty();
};

SequencerView.prototype.updateTransportUI = function () {
  var seq = this.sequencer;
  var text = seq.isPlaying ? '||' : '|>';

  this.playPauseBtn.textContent = text;
  this.miniPlayBtn.textContent = text;

  this.reverseBtn.classList.toggle('active', seq.isReversed);
  this.muteBtn.classList.toggle('active', seq.mute);
  this.soloBtn.classList.toggle('active', seq.solo);
  this.cabBtn.classList.toggle('active', seq.cabeza);
  this.cabBtn.setAttribute('aria-pressed', String(seq.cabeza));
};

SequencerView.prototype.updateStepIndicator = function () {
  var seq = this.sequencer;
  var total = seq.getTotal();
  var current = total > 0 ? seq.currentIndex + 1 : 0;

  this.statusLine.textContent = 'paso ' + current + ' / ' + total;
};

SequencerView.prototype.render = function () {
  var grid = this.sequencer.grid;
  var seq = this.sequencer;

  var w = grid.width;
  var h = grid.height;
  var z = this.zoom;

  var displayWidth = w * z;
  var displayHeight = h * z;

  if (this.canvas.width !== displayWidth) {
    this.canvas.width = displayWidth;
  }

  if (this.canvas.height !== displayHeight) {
    this.canvas.height = displayHeight;
  }

  // píxeles siempre cuadrados: se fija el ancho y el alto sigue la proporción
  var manual = this.element.classList.contains('manual');
  this.canvas.style.setProperty('--w', displayWidth + 'px'); // ancho en modo compacto
  this.canvas.style.width = manual ? displayWidth + 'px' : '100%';
  this.canvas.style.maxWidth = manual ? 'none' : Math.round(360 * w / h) + 'px';

  var ctx = this.ctx;

  // solo se repintan las celdas que cambiaron
  var forma = w + 'x' + h + 'x' + z;
  if (forma !== this.forma) {
    this.forma = forma;
    this.pintado = new Int16Array(w * h).fill(-1);
  }

  var playing = seq.isPlaying;
  var activeIndex = seq.cabeza ? seq.activeIndex : -1;
  var currentIndex = seq.cabeza ? seq.currentIndex : -1;

  for (var y = 0; y < h; y++) {
    for (var x = 0; x < w; x++) {
      var idx = y * w + x;
      var gray = grid.get(idx);

      // 0..255 gris, 256 cabeza sonando, 257 cabeza detenida
      var color = playing && idx === activeIndex ? 256 : !playing && idx === currentIndex ? 257 : gray;
      if (this.pintado[idx] === color) continue;
      this.pintado[idx] = color;

      ctx.fillStyle = color === 256 ? '#0f0' : color === 257 ? '#06f' : 'rgb(' + gray + ',' + gray + ',' + gray + ')';

      ctx.fillRect(x * z, y * z, z, z);
    }
  }
};

SequencerView.prototype.destroy = function () {
  RenderLoop.remove(this);

  for (var i = 0; i < this.sliders.length; i++) {
    this.sliders[i].destroy();
  }

  if (this.element && this.element.parentNode) {
    this.element.parentNode.removeChild(this.element);
  }
};
