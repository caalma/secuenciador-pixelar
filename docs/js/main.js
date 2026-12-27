document.addEventListener('DOMContentLoaded', function () {
  App.init();
  PanelCodigo.init();
  Zen.init();
  Archivos.atajos(document);
  Proyecto.init();
  Reloj.init();
  Arrastrar.init();
  Muestras.restaurar();
});
