// Resaltado de sintaxis: capa coloreada detrás del textarea (transparente).
const Resaltado = {
  RE: /("[^"]*"?|\|-[\s\S]*?(?:-\||$)|\|[^\n]*|[\[\]]|[^\s"\[\]]+)/g,

  crear(area) {
    const caja = document.createElement('div'), capa = document.createElement('div'), texto = document.createElement('code');
    caja.className = 'editor';
    capa.className = 'capa';
    capa.setAttribute('aria-hidden', 'true');
    area.replaceWith(caja);
    capa.append(texto);
    caja.append(capa, area);
    const mover = () => {
      // la capa mide lo mismo que el área visible (sin barras), así el ajuste de línea coincide
      if (area.clientWidth) { capa.style.width = area.clientWidth + 2 + 'px'; capa.style.height = area.clientHeight + 2 + 'px'; }
      texto.style.transform = `translate(${-area.scrollLeft}px, ${-area.scrollTop}px)`; };
    area.addEventListener('scroll', mover);
    if (window.ResizeObserver) new ResizeObserver(mover).observe(area);
    return () => { texto.innerHTML = this.html(area.value); mover(); };
  },

    clase(t, anterior, propias) {
    if (t.startsWith('|')) return 'com';
    if (t[0] === '"') return 'str';
    if (anterior === ':' || anterior === '::') return 'def';
    if ('[]:;'.includes(t) || t === '::' || t === '.') return 'sig';
    if (propias.has(t) || vm.usuario.has(t)) return 'def';
    if (vm.palabras.has(t)) return 'pal';
    if (/^-?\d*[._]?\d+$|^\d+x\d+$|^~[0-9a-f]+$/i.test(t)) return 'num';
    return '';
  },

  html(codigo) {
    const partes = codigo.split(this.RE);   // pares: hueco · impares: token
    const propias = new Set(partes.filter((t, i) => i % 2 && i > 1 && (partes[i - 2] === ':' || partes[i - 2] === '::')));
    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let anterior = '';
    return partes.map((t, i) => {
      if (!(i % 2)) return esc(t);
      const c = this.clase(t, anterior, propias);
      if (c !== 'com') anterior = t;
      return c ? `<span class="s-${c}">${esc(t)}</span>` : esc(t);
    }).join('') + '\n ';
  }
};
