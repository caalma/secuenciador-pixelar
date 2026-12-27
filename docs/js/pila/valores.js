// VAL y PUT: leer y escribir cualquier valor de cualquier pista con una ruta
//   pista,parametro        1,pan   melodia,onda   ave1.frec
//   pista,datos,indice     bombo,datos,3   (índice desde 0, como PIX)
//   parametro              frec   (la pista en foco)
(() => {
  // lo que no está en Params: cómo se lee (para escribir se usa la palabra del mismo nombre)
  const EXTRAS = {
    datos: (s, i) => {
      const d = s.grid.toJSON();
      if (i === undefined) return d.join(',');
      if (!(i >= 0 && i < d.length)) throw new Error('índice fuera de la matriz: ' + i);
      return d[i];
    },
    mat: s => s.grid.width + 'x' + s.grid.height,
    col: s => s.grid.width,
    fil: s => s.grid.height,
    play: s => +s.isPlaying,
    rev: s => +s.isReversed,
    mute: s => +s.mute,
    solo: s => +s.solo,
    ctrl: s => +s.view.abierta(),
    id: s => s.id,
    mov: s => App.sequencers.indexOf(s),
    p: s => s.isPlaying && s.activeIndex >= 0 ? s.activeIndex : s.currentIndex
  };

  // acepta el nombre de la palabra (frec, amp, onda) o el del archivo JSON (freq, vol, wave)
  const buscar = nombre => {
    const n = nombre.toLowerCase();
    return Params.find(p => p.palabra.toLowerCase() === n || p.clave.toLowerCase() === n) || (n in EXTRAS ? n : null);
  };

  function ruta(texto) {
    const t = String(texto), partes = t.split(t.includes(',') ? ',' : '.');
    let pista = foco(), id;
    if (partes.length > 1) {
      id = partes.shift();
      pista = App.sequencers.find(s => s.id === id);
      if (!pista) throw new Error('no existe la pista ' + id);
    }
    const param = buscar(partes[0]);
    if (!param) throw new Error('parámetro desconocido: ' + partes[0]);
    const indice = partes.length > 1 ? vm.num(partes[1]) : undefined;
    if (indice !== undefined && param !== 'datos') throw new Error('solo datos lleva índice');
    return { pista, param, indice };
  }

  vm.usar({
    nombre: 'valores',
    palabras: {
      VAL: m => {
        const { pista, param, indice } = ruta(m.pop());
        m.push(typeof param === 'string' ? EXTRAS[param](pista, indice) : leerParam(pista.view, param));
      },
      PUT: m => {
        const valor = m.pop(), { pista, param, indice } = ruta(m.pop());
        if (param === 'p') throw new Error('p es de solo lectura');
        // se reutiliza la palabra de siempre, apuntando un momento a esa pista
        const antes = vm.objetivo;
        vm.objetivo = pista;
        try {
          if (indice !== undefined) { m.push(indice); m.push(valor); m.palabras.get('PIX')(m); }
          else {
            m.push(valor);
            m.palabras.get(typeof param === 'string' ? param.toUpperCase() : param.palabra)(m);
          }
        } finally { vm.objetivo = antes; }
      },
      ',': m => { const b = m.pop(), a = m.pop(); m.push(String(a) + String(b)); },
      ROT: m => { const c = m.pop(), b = m.pop(), a = m.pop(); m.push(b); m.push(c); m.push(a); },
      OVR: m => { const b = m.pop(), a = m.pop(); m.push(a); m.push(b); m.push(a); },
      SPLIT: m => {
        const corte = String(m.pop()), texto = String(m.pop());
        if (!corte) throw new Error('falta el separador');
        texto.split(corte).forEach(x => m.push(x));
      },
      COL: m => { const s = foco(); m.palabras.get('MAT')((m.push(Math.round(m.num()) + 'x' + s.grid.height), m)); },
      FIL: m => { const s = foco(); m.palabras.get('MAT')((m.push(s.grid.width + 'x' + Math.round(m.num())), m)); }
    },
    ayuda: {
      VAL: 'ruta → valor   ej: 1,pan VAL · bombo,datos,3 VAL · melodia,onda VAL · frec VAL',
      PUT: 'ruta valor →   ej: bombo,amp 0.9 PUT',
      ',': 'a b → ab   une dos valores:  hola " " , "mundo" , DECIR',
      ROT: 'a b c → b c a', OVR: 'a b → a b a',
      SPLIT: 'texto corte →  partes:  2x6 x SPLIT  deja  2 6',
      COL: 'n →  cambia las columnas · ruta id,col', FIL: 'n →  cambia las filas · ruta id,fil'
    }
  });
})();
