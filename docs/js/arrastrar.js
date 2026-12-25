// Soltar archivos sobre la app: audio → se carga · .json → importa proyecto · texto → panel de código
const Arrastrar = {
  init(doc = document) {
    const conArchivos = e => [...(e.dataTransfer?.types || [])].includes('Files');
    doc.addEventListener('dragover', e => {
      if (conArchivos(e)) { e.preventDefault(); doc.body.classList.add('soltando'); }
    });
    doc.addEventListener('dragleave', e => { if (!e.relatedTarget) doc.body.classList.remove('soltando'); });
    doc.addEventListener('drop', e => {
      doc.body.classList.remove('soltando');
      if (!conArchivos(e)) return;
      e.preventDefault();
      this.recibir([...e.dataTransfer.files]);
    });
  },

  async recibir(archivos) {
    const esAudio = f => /\.(mp3|m4a|flac|wav|opus|oga|ogg|aac)$/i.test(f.name) || f.type.startsWith('audio/');
    const esJson = f => /\.json$/i.test(f.name);
    const esTexto = f => /\.(pila|txt|md)$/i.test(f.name) || f.type.startsWith('text/');
    const audios = archivos.filter(esAudio);
    const json = archivos.find(esJson);
    const texto = archivos.find(f => !esAudio(f) && !esJson(f) && esTexto(f));
    if (audios.length) await Muestras.cargar(audios);
    if (json) App.importProject(json);
    if (texto) {
      Archivos.nombre('pila', texto.name);
      PanelCodigo.reemplazar(await texto.text(), texto.name);
    }
    if (!audios.length && !json && !texto) alert('Formato no reconocido: ' + archivos.map(f => f.name).join(', '));
  }
};
