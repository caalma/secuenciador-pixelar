// pila-web (adaptado): lenguaje de pila. Script clásico, funciona abriendo index.html.
// Separador: espacios/saltos de línea. "texto" = dato literal. // comentario.
// Ampliar: vm.usar({ nombre, palabras:{NOM(vm){}}, ayuda:{NOM:'...'} })
// o desde el código:  : NOM ... ;
function Maquina() { this.pila = []; this.palabras = new Map(); this.ayuda = new Map(); this.usuario = new Map(); this.avisadas = new Set();
  this.notas = new Map(); this.docs = new Map(); this.grupo = ''; }
// el comentario que acompaña en la misma línea a ":: NOMBRE" es su ayuda
Maquina.prototype.anotar = function (codigo) {
  const texto = String(codigo);
  const partes = [...texto.matchAll(/"[^"]*"|\|-[\s\S]*?(?:-\||$)|\|[^\n]*|[\[\]]|[^\s"\[\]]+|"/g)];
  partes.forEach((p, i) => {
    const nombre = partes[i + 1];
    if (p[0] !== '::' || !nombre) return;
    let nota = '';
    for (const q of partes.slice(i + 2)) {
      if (texto.slice(nombre.index, q.index).includes('\n')) break;
      if (q[0].startsWith('|')) { nota = q[0].replace(/^\|-?|-\|$/g, '').trim(); break; }
    }
    this.notas.set(nombre[0], nota);
  });
};
Maquina.prototype.documentar = function (nombre) {
  this.docs.set(nombre, { grupo: this.grupo || 'Propias', texto: this.notas.get(nombre) || '' });
  this.alDocumentar?.();
};
Maquina.prototype.usar = function (m) {
  for (const n in m.palabras) this.palabras.set(n, m.palabras[n]);
  for (const n in m.ayuda || {}) this.ayuda.set(n, m.ayuda[n]);
  return this;
};
Maquina.prototype.push = function (v) { this.pila.push(v); };
Maquina.prototype.pop = function () {
  if (!this.pila.length) throw new Error('pila vacía');
  return this.pila.pop();
};
Maquina.prototype.num = function (v = this.pop()) {
  const s = String(v);
  const n = s[0] === '~' ? parseInt(s.slice(1), 16) : Number(s.replace('_', '.'));
  if (s === '' || !Number.isFinite(n)) throw new Error('no es número: ' + s);
  return n;
};
Maquina.prototype.bloque = function () {
  const q = this.pop();
  if (!q || !q.b) throw new Error('se esperaba un bloque [ ... ]');
  return q.b;
};
Maquina.prototype.tokenizar = function (codigo) {
  return (String(codigo).match(/"[^"]*"|\|-[\s\S]*?(?:-\||$)|\|[^\n]*|[\[\]]|[^\s"\[\]]+|"/g) || []).filter(t => !t.startsWith('|'));
};
// ejecución pausable: un generador que entrega los milisegundos que pide cada WAIT
Maquina.prototype.pasos = function* (tokens, nivel = 0) {
  if (nivel > 50) throw new Error('demasiada recursión');
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t === '"') throw new Error('falta cerrar comillas');
    if (t[0] === '"') { this.push(t.slice(1, -1)); continue; }
    if (t === '[') {
      let j = i, p = 1;
      while (p && ++j < tokens.length) p += tokens[j] === '[' ? 1 : tokens[j] === ']' ? -1 : 0;
      if (p) throw new Error('falta ]');
      const b = tokens.slice(i + 1, j);
      this.push({ b, toString: () => '[ ' + b.join(' ') + ' ]' });
      i = j; continue;
    }
    if (t === ']') throw new Error('sobra ]');
    if (t === ':' || t === '::') {
      const fin = tokens.indexOf(';', i), nombre = tokens[i + 1];
      if (fin < i + 2) throw new Error('definición incompleta, se espera  : NOMBRE ... ;');
      this.usuario.set(nombre, tokens.slice(i + 2, fin));
      if (t === '::') this.documentar(nombre);
      i = fin; continue;
    }
    if (t === '.') throw { salir: true };       // sale de la palabra en curso
    try {
      if (this.usuario.has(t)) yield* this.tarea(this.usuario.get(t), nivel + 1);
      else if (this.palabras.has(t)) {
        this.previo = tokens[i - 1];
        // una palabra que ejecuta código o espera devuelve un generador
        const r = this.palabras.get(t)(this);
        if (r && typeof r.next === 'function') yield* r;
      } else {
        this.push(t);
        this.avisar(t);
      }
    } catch (e) { throw e.marcado || e.salir ? e : Object.assign(new Error(t + ': ' + e.message), { marcado: true }); }
  }
};
// pasos que terminan sin error al encontrar "." (una palabra, un CADA, el código entero)
Maquina.prototype.tarea = function* (tokens, nivel = 0) {
  try { yield* this.pasos(tokens, nivel); }
  catch (e) { if (!e.salir) throw e; }
};
// nombres anteriores, para avisar al ejecutar código viejo
const RENOMBRADAS = { GET: '_GET', GETT: '_GETT', LIBINC: '_LIBINC', LC: '_LC', TPLAY: 'PLAYT', TCTRL: 'CTRLA', CLEART: 'CLRAUDT',
  CLEAR: 'CLRAUD', LIMPIAR: 'CLRGRI', NO: 'LNOT', Y: 'LAND', O: 'LOR', 'T=': ',=', 'T#': ',#', PUT: 'VALSET', FILTRO: 'FLTR' };
// algo en MAYÚSCULAS que no es palabra suele ser un error de tipeo: se avisa una vez
Maquina.prototype.avisar = function (t) {
  if (RENOMBRADAS[t] && !this.avisadas.has(t)) {
    this.avisadas.add(t);
    this.aviso('⚠ ' + t + ' ahora es ' + RENOMBRADAS[t] + ' (queda como texto; ver utils/renombrar.py)');
    return;
  }
  if (!/^[A-ZÁÉÍÓÚÑ_]{2,}[0-9]*$/.test(t) || this.avisadas.has(t)) return;
  this.avisadas.add(t);
  this.aviso('⚠ ' + t + ': no es una palabra conocida (queda como texto)');
};
// durante una ejecución los mensajes se juntan, para que el "ok" final no los tape
Maquina.prototype.aviso = function (t) {
  if (this.mensajes) this.mensajes.push(t); else this.decir?.(t);
};
Maquina.prototype.eval = function (codigo) {
  this.avisadas.clear();
  this.anotar(codigo);
  this.pila = [];
  this.pendiente = false;
  try {
    const tarea = this.tarea(this.tokenizar(codigo)), r = tarea.next();
    if (!r.done) { this.pendiente = true; Esperas.agendar(tarea, r.value); }
    return null;
  } catch (e) { return e.message; }
};
