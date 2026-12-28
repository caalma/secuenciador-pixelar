// Abrir código o proyectos desde un archivo o desde una URL; y enlaces ?proyecto=URL o ?codigo=URL
const Remoto = {
  // acepta direcciones de páginas de GitHub y las convierte al archivo crudo
  directa(url) {
    return url.trim().replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\//, 'https://raw.githubusercontent.com/$1/');
  },

  async traer(tipo, url) {
    try {
      const u = new URL(this.directa(url), location.href);
      const r = await fetch(u);
      if (!r.ok) throw new Error('respuesta ' + r.status);
      const texto = await r.text(), nombre = decodeURIComponent(u.pathname.split('/').pop()) || 'remoto';
      if (tipo === 'json') App.importProject(new File([texto], nombre));
      else {
        Archivos.nombre('pila', nombre);
        PanelCodigo.reemplazar(texto, nombre);
      }
    } catch (e) {
      alert('No pude cargar ' + url + '\n' + e.message + '\n(el servidor tiene que permitir CORS)');
    }
  },

  // Enter con el campo vacío abre el selector de archivos
  pedir(tipo, doc = document) {
    if (doc.querySelector('dialog.nombre')) return;
    const d = doc.createElement('dialog');
    d.className = 'nombre';
    d.innerHTML = `<form method="dialog"><label>${tipo === 'json' ? 'Importar proyecto (.json)' : 'Abrir código (.pila)'}
      <span><input type="url" placeholder="https://…  (vacío: archivo)" autocapitalize="off" autocomplete="off" spellcheck="false"></span></label>
      <menu><button type="button" data-a="no">Cancelar</button><button type="button" data-a="archivo">Archivo…</button><button value="si" type="submit">Cargar</button></menu></form>`;
    const campo = d.querySelector('input');
    const archivo = () => {
      if (tipo === 'json') document.getElementById('import-file').click();
      else Archivos.abrirCodigo(doc);
    };
    d.addEventListener('keydown', e => e.stopPropagation());
    d.querySelector('[data-a=no]').onclick = () => d.close();
    d.querySelector('[data-a=archivo]').onclick = () => { archivo(); d.close(); };
    d.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const url = campo.value.trim();
      if (url) this.traer(tipo, url);
      else archivo();
      d.close();
    });
    // type=url rechazaría rutas relativas
    d.querySelector('form').noValidate = true;
    d.addEventListener('close', () => d.remove());
    doc.body.append(d);
    d.showModal();
    campo.focus();
  },

  // enlace para compartir: carga, pero no ejecuta nada
  init() {
    const q = new URLSearchParams(location.search);
    if (q.get('proyecto')) this.traer('json', q.get('proyecto'));
    if (q.get('codigo')) this.traer('pila', q.get('codigo'));
  }
};
