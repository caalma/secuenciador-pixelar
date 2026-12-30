// Registro único de parámetros de una pista. De acá salen los controles, el estado,
// las palabras de pila-web, GET, HACIA y la ayuda del panel. Para sumar uno: agregar una entrada.
const fmtHz = v => { v = Math.round(v); return v >= 1000 ? (v / 1000).toFixed(1) + 'k' : String(v); };
const fmtPct = v => Math.round(v * 100) + '%';
const alFx = metodo => (vista, v) => vista.sequencer.fx[metodo](v);

// clave: nombre en el JSON · ctl: propiedad en la vista · alCargar: se aplica al crear la pista
const Params = [
    /* Panel MATRIZ */
  { grupo: 'matriz', clave: 'zoom', atajo: 'z', palabra: 'ZOOM', etiqueta: 'ZOOM', ctl: 'zoomSlider', min: 1, max: 50, step: 1,
    fmt: v => Math.round(v) + 'x', aplicar: (vista, v) => {
      if (Math.round(v) !== vista.zoom) vista.element.classList.add('manual'); // zoom a mano
      vista.zoom = Math.round(v); vista.markDirty();
    }, ayuda: '1..50' },
  { grupo: 'matriz', clave: 'gray', atajo: 'g', palabra: 'GRIS', etiqueta: 'GRIS', ctl: 'graySlider', min: 0, max: 255, step: 1, def: 255, entero: true,
    fmt: v => String(Math.round(v)), ayuda: '0..255' },
  { grupo: 'matriz', clave: 'brush', atajo: 'b', palabra: 'PINCEL', etiqueta: 'PINCEL', ctl: 'brushSlider', min: 1, max: 10, step: 1, def: 1, entero: true,
    fmt: v => String(Math.round(v)), ayuda: '1..10' },
    /* Panel SONIDO */
  { grupo: 'sonido', clave: 'wave', atajo: 'o', palabra: 'ONDA', etiqueta: 'ONDA', ctl: 'waveSelect', def: 'sine', opciones: () => WAVE_OPTIONS,
    aplicar: (vista, v) => { if (Muestras.es(v)) vista.freqSlider.setValue(440, true); vista.verPos(); } },
  { grupo: 'sonido', clave: 'freq', atajo: 'f', palabra: 'FREC', etiqueta: 'FREQ', ctl: 'freqSlider', min: 20, max: 20000, step: 1, log: true, def: 220,
    fmt: fmtHz, ayuda: '20..20000 Hz' },
  { grupo: 'sonido', clave: 'glis', atajo: 'h', palabra: 'GLIS', etiqueta: 'GLIS', ctl: 'glisSlider', min: -36, max: 36, step: 0.5, def: 0,
    fmt: v => (v > 0 ? '+' : '') + v, ayuda: '-36..36 semitonos que desliza cada paso' },
  { grupo: 'sonido', clave: 'cycle', atajo: 'c', palabra: 'CICLO', etiqueta: 'CICLO', ctl: 'cycleSlider', min: 0.01, max: 20, step: 0.01, def: 2,
    fmt: v => v.toFixed(2) + 's', aplicar: vista => vista.updateStepDurationFromCycle(), ayuda: '0.01..20 s por fila' },
  { grupo: 'sonido', clave: 'fade', atajo: 'e', palabra: 'FADE', etiqueta: 'FADE', ctl: 'fadeSlider', min: 0, max: 100, step: 1, def: 50, entero: true,
    fmt: v => Math.round(v) + '%', ayuda: '0..100' },
  { grupo: 'sonido', clave: 'attack', atajo: 'v', palabra: 'ATQ', etiqueta: 'ATAQUE', ctl: 'atqSlider', min: -1, max: 1, step: 0.01, def: -1,
    fmt: v => v < 0 ? 'fade' : fmtPct(v), ayuda: 'ataque: 0..1 del paso · -1 según FADE' },
  { grupo: 'sonido', clave: 'decay', atajo: 'w', palabra: 'CAI', etiqueta: 'CAIDA', ctl: 'caiSlider', min: -1, max: 1, step: 0.01, def: -1,
    fmt: v => v < 0 ? 'fade' : fmtPct(v), ayuda: 'caída: 0..1 del paso · -1 según FADE' },
  { grupo: 'sonido', clave: 'vol', atajo: 'a', palabra: 'AMP', etiqueta: 'AMP', ctl: 'volSlider', min: 0, max: 2, step: 0.01, def: 1,
    fmt: fmtPct, aplicar: alFx('setVolume'), alCargar: true, ayuda: '0..2 volumen de la pista' },
  { grupo: 'sonido', clave: 'pan', atajo: 'l', palabra: 'PAN', etiqueta: 'PAN', ctl: 'panSlider', min: -1, max: 1, step: 0.01, def: 0,
    fmt: v => v.toFixed(2), aplicar: alFx('setPan'), alCargar: true, ayuda: '-1..1' },
  { grupo: 'sonido', clave: 'pos', atajo: 'j', palabra: 'INI', etiqueta: 'INICIO', ctl: 'posSlider', min: -1, max: 1, step: 0.01, def: -1,
    fmt: v => v < 0 ? 'sigue' : fmtPct(v), ayuda: 'solo audios: -1 sigue · 0..1 punto de arranque' },
    /* Panel FX */
  { grupo: 'fx', clave: 'filterMode', atajo: 'i', palabra: 'FILTRO', etiqueta: 'FILTRO', ctl: 'filterSelect', def: 'off', opciones: () => FILTER_OPTIONS,
    aplicar: (vista, v) => {
      const fx = vista.sequencer.fx;
      fx.setFilterMode(v);
      if (v !== 'off') { fx.setCutoff(vista.cutSlider.value); fx.setQ(vista.qSlider.value); }
    }, alCargar: true },
  { grupo: 'fx', clave: 'cutoff', atajo: 'u', palabra: 'CUT', etiqueta: 'CUT', ctl: 'cutSlider', min: 20, max: 20000, step: 1, log: true, def: 1000,
    fmt: fmtHz, aplicar: alFx('setCutoff'), alCargar: true, ayuda: '20..20000 Hz' },
  { grupo: 'fx', clave: 'q', atajo: 'q', palabra: 'Q', etiqueta: 'Q', ctl: 'qSlider', min: 0.1, max: 20, step: 0.1, log: true, def: 1,
    fmt: v => v.toFixed(1), aplicar: alFx('setQ'), alCargar: true, ayuda: '0.1..20' },
  { grupo: 'fx', clave: 'delayTime', atajo: 't', palabra: 'TIME', etiqueta: 'TIME', ctl: 'timeSlider', min: 0.01, max: 1.8, step: 0.01, def: 0.25,
    fmt: v => v.toFixed(2) + 's', aplicar: alFx('setDelayTime'), alCargar: true, ayuda: '0.01..1.8 s' },
  { grupo: 'fx', clave: 'feedback', atajo: 'k', palabra: 'FDBK', etiqueta: 'FDBK', ctl: 'fdbkSlider', min: 0, max: 0.95, step: 0.01, def: 0.3,
    fmt: fmtPct, aplicar: alFx('setFeedback'), alCargar: true, ayuda: '0..0.95' },
  { grupo: 'fx', clave: 'delayMix', atajo: 'x', palabra: 'MIX', etiqueta: 'MIX', ctl: 'mixSlider', min: 0, max: 1, step: 0.01, def: 0,
    fmt: fmtPct, aplicar: alFx('setMix'), alCargar: true, ayuda: '0..1' },
  { grupo: 'fx', clave: 'reverb', atajo: 'y', palabra: 'SALA', etiqueta: 'SALA', ctl: 'salaSlider', min: 0, max: 1, step: 0.01, def: 0,
    fmt: fmtPct, aplicar: alFx('setReverb'), alCargar: true, ayuda: '0..1 reverberación' },
  { grupo: 'fx', clave: 'reverbTime', atajo: 'n', palabra: 'COLA', etiqueta: 'COLA', ctl: 'colaSlider', min: 0.1, max: 10, step: 0.1, def: 2.5,
    fmt: v => v.toFixed(1) + 's', aplicar: alFx('setCola'), alCargar: true, ayuda: '0.1..10 s que dura la sala' },
  { grupo: 'fx', clave: 'sat', palabra: 'SAT', etiqueta: 'SAT', ctl: 'satSlider', min: 0, max: 1, step: 0.01, def: 0,
    fmt: fmtPct, aplicar: alFx('setSat'), alCargar: true, ayuda: '0..1 saturación: calidez y distorsión' }
];

function leerParam(vista, p) {
  if (p.clave === 'zoom') return vista ? vista.zoom : 15;
  if (!vista) return p.def;
  const v = vista[p.ctl].value;
  if (p.opciones) return p.opciones().some(o => o.value === v) ? v : p.def;
  return p.entero ? Math.round(v) : v;
}
