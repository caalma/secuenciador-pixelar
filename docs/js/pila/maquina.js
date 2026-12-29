// pila-web (adaptado): lenguaje de pila. Script clásico, funciona abriendo index.html.
// Separador: espacios/saltos de línea. "texto" = dato literal. // comentario.
// Ampliar: vm.usar({ nombre, palabras:{NOM(vm){}}, ayuda:{NOM:'...'} })
// o desde el código:  : NOM ... ;
function Maquina() { this.pila = []; this.palabras = new Map(); this.ayuda = new Map(); this.usuario = new Map(); }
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
  return (String(codigo).match(/"[^"]*"|\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|[\[\]]|[^\s"\[\]]+|"/g) || []).filter(t => !t.startsWith('//') && !t.startsWith('/*'));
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
    if (t === ':') {
      const fin = tokens.indexOf(';', i), nombre = tokens[i + 1];
      if (fin < i + 2) throw new Error('definición incompleta, se espera  : NOMBRE ... ;');
      this.usuario.set(nombre, tokens.slice(i + 2, fin));
      i = fin; continue;
    }
    try {
      if (this.usuario.has(t)) yield* this.pasos(this.usuario.get(t), nivel + 1);
      else if (this.palabras.has(t)) {
        // una palabra que ejecuta código o espera devuelve un generador
        const r = this.palabras.get(t)(this);
        if (r && typeof r.next === 'function') yield* r;
      } else this.push(t);
    } catch (e) { throw e.marcado ? e : Object.assign(new Error(t + ': ' + e.message), { marcado: true }); }
  }
};
Maquina.prototype.eval = function (codigo) {
  this.pila = [];
  this.pendiente = false;
  try {
    const tarea = this.pasos(this.tokenizar(codigo)), r = tarea.next();
    if (!r.done) { this.pendiente = true; Esperas.agendar(tarea, r.value); }
    return null;
  } catch (e) { return e.message; }
};
