// Proyecto completo (pistas, ajustes globales y código) y orden de las pistas
const Proyecto = {
  GRUPOS: ['sonido', 'fx', 'matriz'],

  estado() {
    const P = PanelCodigo, caja = P.caja, r = caja.getBoundingClientRect();
    return {
      formato: 'secuenciador-pixelar',
      version: 2,
      global: {
        volumen: App.globalVolSlider.value,
        compUmb: Compresor.umbral,
        compPro: Compresor.proporcion,
        sync: App.autoSync,
        tema: { ...Tema.valores },
        reloj: Reloj.audio,
        rate: +document.getElementById('rec-rate').value,
        foco: App.focusedIndex,
        zen: document.body.classList.contains('zen'),
        menus: { global: Menus.global, codigo: Menus.codigo },
        panel: {
          modo: P.ventana ? 'ventana' : caja.classList.contains('flot') ? 'flot' : 'dock',
          visible: !caja.classList.contains('hidden'),
          ancho: document.documentElement.style.getPropertyValue('--dock'),
          caja: caja.classList.contains('flot') ? [r.left, r.top, r.width, r.height].map(Math.round) : null,
          ajuste: !P.area.parentElement.classList.contains('sin-wrap'),
          ayuda: caja.classList.contains('con-ayuda'),
          sobrescribir: Editor.sobre
        }
      },
      pistas: App.sequencers.map(s => ({
        ...s.getState(),
        vistas: this.GRUPOS.filter(g => s.view.element.classList.contains('v-' + g)),
        zoomManual: s.view.element.classList.contains('manual')
      })),
      codigo: P.area.value
    };
  },

  // acepta también los proyectos viejos (solo la lista de pistas)
  cargar(datos, archivo) {
    const pistas = Array.isArray(datos) ? datos : datos.pistas;
    if (!Array.isArray(pistas)) throw new Error('Formato invalido');
    Zen.poner(false);
    App.clearAll();
    Archivos.nombre('json', archivo);
    for (const p of pistas) {
      if (p.reverbTime === undefined && datos.global?.cola) p.reverbTime = datos.global.cola;
      const v = App.addSequencer(p, true).view;
      if (p.vistas) this.GRUPOS.forEach(g => v.element.classList.toggle('v-' + g, p.vistas.includes(g)));
      v.element.classList.toggle('manual', !!p.zoomManual);
      v.render();
    }
    this.globales(datos.global || {}, datos.codigo, archivo);
    if (App.autoSync) App.alignAllToZero();
    App.updateTrackAudibilityAll();
    App.refreshGlobalTransport();
    this.faltantes();
  },

  globales(g, codigo, archivo) {
    const P = PanelCodigo, p = g.panel;
    // proyectos viejos: un solo valor "comp" (0..1) movía las dos cosas
    const viejo = g.comp || 0;
    Compresor.perillas.umbral.setValue(g.compUmb ?? (viejo ? -36 * viejo : -24), true);
    Compresor.perillas.proporcion.setValue(g.compPro ?? 1 + 11 * viejo, true);
    if (g.volumen !== undefined) App.globalVolSlider.setValue(g.volumen, true);
    if (g.sync !== undefined) document.getElementById('sync-switch').checked = App.autoSync = !!g.sync;
    if (g.reloj !== undefined) Reloj.usar(!!g.reloj);
    if (g.tema) Tema.poner(g.tema, true);
    if (g.rate !== undefined) document.getElementById('rec-rate').value = g.rate;
    if (typeof codigo === 'string') P.reemplazar(codigo, archivo);
    if (p) {
      if (p.modo === 'ventana') P.separar(); // el navegador puede bloquearla: queda acoplado
      else {
        P.modo(p.modo);
        if (p.caja) ['left', 'top', 'width', 'height'].forEach((k, i) => { P.caja.style[k] = p.caja[i] + 'px'; });
        if (p.caja) P.caja.style.right = 'auto';
      }
      if (p.ancho) document.documentElement.style.setProperty('--dock', p.ancho);
      P.ajustar(p.ajuste);
      P.verAyuda(p.ayuda);
      Editor.alternarModo(!!p.sobrescribir);
      if (!p.visible && !P.ventana) P.alternar();
    }
    App.setFocused(g.foco || 0);
    if (g.zen) Zen.poner(true);
    if (g.menus) { Menus.poner('global', g.menus.global); Menus.poner('codigo', g.menus.codigo); }
  },

  faltantes() {
    const faltan = [...new Set(App.sequencers.map(s => s.view.waveSelect.value)
      .filter(n => Muestras.es(n) && !Muestras.buffers.has(n)))];
    if (!faltan.length) return;
    const t = 'El proyecto usa audios que no están cargados: ' + faltan.join(', ') +
      '.\nCargalos con ♫ (o arrastralos) usando archivos con esos nombres.';
    vm.decir(t);
    alert(t);
  },

  mover(desde, hasta) {
    const n = App.views.length;
    hasta = clamp(Math.round(hasta), 0, n - 1);
    if (desde < 0 || desde === hasta) return;
    const foco = App.views[App.focusedIndex];
    for (const lista of [App.sequencers, App.views]) lista.splice(hasta, 0, lista.splice(desde, 1)[0]);
    App.views.forEach(v => App.container.append(v.element));
    App.setFocused(App.views.indexOf(foco));
  },

  // reubicar con el mouse: arrastrar el puntito o la etiqueta sobre otra pista
  init() {
    const pista = e => App.views.findIndex(v => v.element === e.target.closest?.('.pista'));
    const c = App.container;
    let desde = -1;
    c.addEventListener('pointerover', e => { const h = e.target.closest('.dot, .tag'); if (h) h.draggable = true; });
    c.addEventListener('dragstart', e => {
      if (!e.target.closest?.('.dot, .tag')) return;
      desde = pista(e);
      e.dataTransfer.setData('text/plain', '');
    });
    c.addEventListener('dragover', e => { if (desde >= 0 && pista(e) >= 0) e.preventDefault(); });
    c.addEventListener('drop', e => {
      if (desde < 0) return;
      e.preventDefault();
      this.mover(desde, pista(e));
    });
    c.addEventListener('dragend', () => { desde = -1; });
  }
};

(() => {
  const indice = () => App.sequencers.indexOf(foco());
  vm.usar({
    nombre: 'orden',
    palabras: {
      MOV: m => Proyecto.mover(indice(), m.num()),
      POS: m => m.push(indice())
    },
    ayuda: { MOV: 'n →  mueve la pista al lugar n (desde 0); las demás se corren', POS: '→ n  lugar de la pista en la grilla' }
  });
})();
