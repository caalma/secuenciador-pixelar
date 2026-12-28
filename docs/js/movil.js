// Pantallas chicas: el panel de código va abajo, empieza cerrado y sus botones quedan siempre a la vista
const Movil = {
  consulta: '(max-width: 800px), (pointer: coarse) and (max-height: 500px)',
  activo() { return !!window.matchMedia?.(this.consulta).matches; },

  init() {
    // en el código importan las mayúsculas: sin correcciones automáticas del teclado
    const a = PanelCodigo.area;
    for (const [k, v] of [['autocapitalize', 'off'], ['autocorrect', 'off'], ['autocomplete', 'off']]) a.setAttribute(k, v);
    const poner = () => {
      document.documentElement.classList.toggle('movil', this.activo());
      if (this.activo()) PanelCodigo.modo('dock');
    };
    window.matchMedia?.(this.consulta).addEventListener('change', poner);
    poner();
    if (this.activo()) PanelCodigo.alternar(); // cerrado al entrar; se abre con PilaCode
    // el teclado en pantalla no tiene que tapar el panel
    const vv = window.visualViewport;
    const ajustar = () => document.documentElement.style.setProperty('--teclado', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px');
    vv?.addEventListener('resize', ajustar);
    vv?.addEventListener('scroll', ajustar);
  }
};
