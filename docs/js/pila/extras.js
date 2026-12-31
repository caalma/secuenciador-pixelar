// Menús visibles, carga remota y copia de pistas
const Menus = {
  global: true,
  codigo: true,
  // se oculta el elemento mismo: así vale también con el panel en su propia ventana
  poner(cual, ver) {
    this[cual] = ver;
    const barra = cual === 'global' ? document.querySelector('.toolbar') : PanelCodigo.caja.querySelector('header');
    barra.style.display = ver ? '' : 'none';
  }
};

vm.usar({
  nombre: 'extras',
  palabras: {
    MENUG: m => Menus.poner('global', m.num() !== 0),
    MENUC: m => Menus.poner('codigo', m.num() !== 0),
    PRJLOAD: m => { Remoto.traer('json', String(m.pop())); },
    PRJNAME: m => { localStorage.setItem('pixelar.nombre.json', m.pop()); },
    CODLOAD: m => { Remoto.traer('pila', String(m.pop())); },
    CODNAME: m => { localStorage.setItem('pixelar.nombre.pila', m.pop()); },
    // original nueva COPY  (si la nueva ya existe, solo la enfoca)
    COPY: m => {
      const nueva = String(m.pop()), original = String(m.pop());
      const ya = porId(nueva);
      if (ya >= 0) {
        if (vm.objetivo) vm.objetivo = App.sequencers[ya]; else App.setFocused(ya);
        return;
      }
      const i = porId(original);
      if (i < 0) throw new Error('no existe la pista ' + original);
      const s = App.sequencers[i], clases = s.view.element.classList;
      const vistas = ['v-sonido', 'v-fx', 'v-matriz', 'manual'].map(c => clases.contains(c));
      const copia = App.addSequencer({ ...s.getState(), id: nueva }, false);
      ['v-sonido', 'v-fx', 'v-matriz', 'manual'].forEach((c, k) => copia.view.element.classList.toggle(c, vistas[k]));
      copia.view.render();
      if (s.isPlaying) copia.start();
      if (vm.objetivo) vm.objetivo = copia;
    },
    LC: m => { PanelCodigo.reemplazar('',''); },
    RECNAME: m => {
      const n = String(m.pop()).trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\.wav$/i, '');
      Recorder.filename = (n || 'registro') + '.wav';
    }
  },
  ayuda: {
    MENUG: '0|1 →  oculta o muestra la barra general',
    MENUC: '0|1 →  oculta o muestra los botones del panel de código',
    CODLOAD: '"url" →  carga código desde la red (no lo ejecuta; Ctrl+Z recupera)',
    CODNAME: 'a →  Setea el nombre del código con el TOS',
    PRJLOAD: '"url" →  carga un proyecto .json (reemplaza las pistas y el código)',
    PRJNAME: 'a →  Setea el nombre del proyecto con el TOS',
    COPY: 'original nueva →  duplica una pista con otro nombre',
    RECNAME: 'a →  nombre del archivo WAV que graba REC',
    LC: 'Limpia/borra todo el código del panel PilaCode'
  }
});
