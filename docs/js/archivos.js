// Guardar con nombre. El nombre actual es el último guardado o abierto: Enter lo acepta.
const Archivos = {
  // Ctrl+Shift+E exporta, Ctrl+Shift+I importa (Alt+Shift si el navegador los reserva)
  atajos(doc) {
    doc.addEventListener('keydown', e => {
      const boton = { KeyE: 'export-btn', KeyI: 'import-btn' }[e.code];
      if (!boton || !e.shiftKey || !(e.ctrlKey || e.metaKey || e.altKey) || e.getModifierState('AltGraph')) return;
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat && !document.querySelector('dialog.nombre')) document.getElementById(boton).click();
    }, true);
  },

  nombre(tipo, nuevo) {
    const clave = 'pixelar.nombre.' + tipo;
    try {
      if (nuevo !== undefined) localStorage.setItem(clave, nuevo.replace(/\.[^.]*$/, ''));
      return localStorage.getItem(clave) || (tipo === 'json' ? 'secuenciador-pixelar' : 'composicion');
    } catch { return tipo === 'json' ? 'secuenciador-pixelar' : 'composicion'; }
  },

  // doc: la ventana donde mostrar el pedido (el panel puede estar en una ventana propia)
  guardar(tipo, contenido, titulo, doc = document) {
    if (doc.querySelector('dialog.nombre')) return;
    const d = doc.createElement('dialog');
    d.className = 'nombre';
    d.innerHTML = `<form method="dialog"><label>${titulo}<span><input autocomplete="off" spellcheck="false"><b>.${tipo}</b></span></label>
      <menu><button value="no" type="button">Cancelar</button><button value="si">Guardar</button></menu></form>`;
    const input = d.querySelector('input');
    input.value = this.nombre(tipo);
    d.addEventListener('keydown', e => e.stopPropagation()); // que no lleguen a los atajos
    d.querySelector('[value=no]').onclick = () => d.close();
    d.addEventListener('close', () => {
      d.remove();
      if (d.returnValue !== 'si') return;
      const n = input.value.trim().replace(/[\\/:*?"<>|]+/g, '-').replace(new RegExp('\\.' + tipo + '$', 'i'), '') || this.nombre(tipo);
      this.nombre(tipo, n);
      const mime = tipo === 'json' ? 'application/json' : 'text/plain';
      downloadBlob(new Blob([contenido], { type: mime }), n + '.' + tipo);
    });
    doc.body.append(d);
    d.showModal();
    input.select();
  },

  abrirCodigo(doc = document) {
    const i = doc.createElement('input');
    i.type = 'file';
    i.accept = '.pila,.txt,.md,text/plain';
    i.onchange = async () => {
      const f = i.files[0];
      if (!f) return;
      this.nombre('pila', f.name);
      PanelCodigo.reemplazar(await f.text(), f.name);
    };
    i.click();
  }
};
