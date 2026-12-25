// Audios propios usados como "onda". Se guardan en el navegador (IndexedDB); no hace falta servidor.
const Muestras = {
  buffers: new Map(),

  es(nombre) { const o = WAVE_OPTIONS.find(x => x.value === nombre); return !!(o && o.muestra); },

  // agrega el nombre a todos los selectores de onda
  registrar(nombre) {
    if (WAVE_OPTIONS.some(o => o.value === nombre)) return;
    const op = { value: nombre, label: '♪ ' + nombre, muestra: true };
    WAVE_OPTIONS.push(op);
    App.sequencers.forEach(s => s.view.waveSelect.append(new Option(op.label, nombre)));
  },

  base() {
    return new Promise((ok, mal) => {
      const r = indexedDB.open('pixelar', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('audios');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => mal(r.error);
    });
  },

  async almacen(modo) { return (await this.base()).transaction('audios', modo).objectStore('audios'); },

  async decodificar(nombre, datos) {
    AudioEngine.init();
    this.buffers.set(nombre, await AudioEngine.ctx.decodeAudioData(datos));
    this.registrar(nombre);
    App.sequencers.forEach(s => s.view.verPos());
  },

  elegir() {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'audio/*'; input.multiple = true;
    input.onchange = () => this.cargar([...input.files]);
    input.click();
  },

  async cargar(archivos) {
    for (const f of archivos) {
      let n = f.name.replace(/\.[^.]*$/, '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'audio';
      if (WAVE_OPTIONS.some(o => o.value === n && !o.muestra)) n += '-mio';
      const datos = await f.arrayBuffer();
      try { await this.decodificar(n, datos.slice(0)); }
      catch { alert('No pude leer el audio ' + f.name); continue; }
      vm.decir('audio listo: ' + n + '   (usalo con  ' + n + ' ONDA)');
      try { (await this.almacen('readwrite')).put(datos, n); }
      catch { vm.decir(n + ' cargado, pero el navegador no permitió guardarlo'); }
    }
  },

  async olvidar(nombre) {
    this.buffers.delete(nombre);
    try { (await this.almacen('readwrite')).delete(nombre); } catch {}
  },

  async restaurar() {
    try {
      const a = await this.almacen('readonly'), claves = a.getAllKeys(), valores = a.getAll();
      valores.onsuccess = () => claves.result.forEach((n, i) => this.decodificar(n, valores.result[i]).catch(() => {}));
    } catch {}
  },

  // FREC 440 = velocidad original. ini < 0: sigue corriendo aunque el patrón corte; 0..1: arranca siempre ahí
  fuente(nombre, freq, ini) {
    const ctx = AudioEngine.ctx, buffer = this.buffers.get(nombre);
    if (!buffer) return null;
    const src = ctx.createBufferSource(), vel = (freq || 440) / 440;
    src.buffer = buffer;
    src.loop = true;
    src.playbackRate.value = vel;
    const desde = ini >= 0 ? (ini * buffer.duration) % buffer.duration : (ctx.currentTime * vel) % buffer.duration;
    return {
      out: src,
      start: t => src.start(t, desde),
      stop: t => { try { src.stop(t); } catch {} }
    };
  }
};
