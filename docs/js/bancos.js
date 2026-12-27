// SLURPLIST: carga una lista de audios desde una URL. BANCO elige uno por banco y número.
// Formatos: [{bank, n, url}] · ["a.flac", ...] · {"_base": "...", "banco": ["a.flac", ...]}
const Bancos = {
  lista: {},

  entradas(datos, urlLista) {
    const base = new URL(datos._base || '.', urlLista);
    const una = (x, banco, n) => ({ banco: (x.bank || banco || 'audios').toLowerCase(), n: x.n ?? n, url: new URL(x.url || x, base).href });
    if (Array.isArray(datos)) return datos.map((x, i) => una(x, null, i));
    return Object.entries(datos).filter(([k]) => k !== '_base')
      .flatMap(([banco, v]) => [].concat(v).map((x, i) => una(x, banco, i)));
  },

  async cargar(urlLista) {
    try {
      const r = await fetch(urlLista);
      if (!r.ok) throw new Error(r.status);
      const items = this.entradas(await r.json(), new URL(urlLista, location.href));
      const total = items.length;
      let hechos = 0, mal = 0;
      // de a cuatro descargas a la vez
      const obrero = async () => {
        for (let it; (it = items.shift());) {
          const nombre = await Muestras.desdeUrl(it.url);
          if (nombre) (this.lista[it.banco] = this.lista[it.banco] || [])[it.n] = nombre;
          else mal++;
          vm.decir(`SLURPLIST ${++hechos}/${total}` + (mal ? ` (${mal} con error)` : ''));
        }
      };
      await Promise.all([obrero(), obrero(), obrero(), obrero()]);
      try { localStorage.setItem('pixelar.bancos', JSON.stringify(this.lista)); } catch {}
      vm.decir(`lista cargada: ${total - mal} audios · bancos: ${Object.keys(this.lista).join(' ')}` + (mal ? ` · ${mal} fallaron` : ''));
    } catch (e) {
      vm.decir('✗ SLURPLIST ' + urlLista + ': ' + e.message);
    }
  },

  elegir(banco, n) {
    const l = (this.lista[banco] || []).filter(x => x && Muestras.es(x));
    if (!l.length) throw new Error('no hay audios en el banco ' + banco);
    return l[((Math.floor(n) % l.length) + l.length) % l.length];
  }
};
try { Bancos.lista = JSON.parse(localStorage.getItem('pixelar.bancos')) || {}; } catch {}

vm.usar({
  nombre: 'bancos',
  palabras: {
    SLURPLIST: m => { Bancos.cargar(String(m.pop())); },
    BANCO: m => { const n = m.num(); m.push(Bancos.elegir(String(m.pop()).toLowerCase(), n)); }
  },
  ayuda: {
    SLURPLIST: '"url.json" →  carga una lista de audios',
    BANCO: 'banco n → nombre   ej: metal 3 BANCO ONDA'
  }
});
