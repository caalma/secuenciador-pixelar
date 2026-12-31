// Permite que el catálogo de piezas cargue una en esta pestaña, sin recargarla.
window.name = 'pixelar';
window.Enlace = {
  id: Math.random().toString(36).slice(2),
  init() {
    if (!window.BroadcastChannel) return;
    const canal = new BroadcastChannel('pixelar-piezas');
    canal.onmessage = ({ data }) => {
      if (data.tipo === 'hay') canal.postMessage({ tipo: 'aqui', id: this.id, pistas: App.sequencers.length });
      // solo piezas de la carpeta propia; como siempre, se carga sin ejecutar
      else if (data.tipo === 'abrir' && data.id === this.id && /^exploraciones\/(?!.*\.\.)[^?#:]+\.(pila|json)$/.test(data.ruta))
        Remoto.traer(data.ruta.endsWith('.json') ? 'json' : 'pila', data.ruta);
    };
  }
};
document.addEventListener('DOMContentLoaded', () => Enlace.init());
