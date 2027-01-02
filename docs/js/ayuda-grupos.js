// Orden de la ayuda del panel. Una palabra nueva que no figure acá aparece en "Otras".
const GRUPOS_AYUDA = {
  'Pistas': 'NVO COPY FOC ID DEL DELT MOV POS IDS _IDS',
  'Reproducción y reloj': 'PLAY STOP REV MUTE SOLO PLAYT CERO SYNC RELOJ REC RATE RECNAME',
  'Sonido': 'ONDA FREC NOTA GLIS CICLO FADE ATQ CAI AMP PAN INI VOL',
  'Efectos': 'SAT CMPUMB CMPPRO FLTR CUT Q TIME FDBK MIX SALA COLA',
  'Matriz': 'MAT COL FIL DATOS PIX CLRGRI RELLENAR ROTAR AZARS GRIS PINCEL ZOOM',
  'Audios': 'CARGAR SLURP SLURPLIST BANCO AUDIOS CLRAUD CLRAUDT',
  'Bucles y tiempo': 'WAIT CADA NOCADA NOCADAT PARAR N P LUEGO HACIA',
  'Condiciones y lógica': 'SI SINO . = <> < > <= >= ,= ,# LAND LOR LNOT',
  'Números y bits': 'SUM RES MUL DIV MOD AZAR AND OR XOR NAND NOT SHL SHR FSIN FCOS FTAN FLOG FEXP FPOW FROOT FABS',
  'Pila, textos y datos': 'DUP DRP SWP ROT OVR , SPLIT ELEG EJEC ENV ENVSET VAL VALSET DECIR :',
  'Apariencia': 'TEMA APARIENCIA TONO SATURA FONDO TEXTO ACENTO ACENTOS ACENTOL TINTE ETONO ELUZ CTONO CLUZ HTONO HLUZ LETRAC LETRAUI REDONDO AIRE',
  'Interfaz': 'MENUG MENUC PRJNAME CODNAME LIB LIBLS _LIBLS _LIBINC LIBRESET :: CODLOAD PRJLOAD CTRL CTRLT CTRLA CAB ZEN _GET _GETT _LC AYU',
  'Sintaxis y teclas': '| |--| [] "..." Teclas Panel'
};

// la ayuda del sistema más las palabras "::", un grupo por librería y "Propias"
function ayudaCompleta(alfabetico) {
  const grupos = new Map();
  for (const [nombre, d] of vm.docs) {
    if (!grupos.has(d.grupo)) grupos.set(d.grupo, []);
    grupos.get(d.grupo).push([nombre, d.texto]);
  }
  const sistema = agruparAyuda(vm.ayuda, alfabetico);
  if (!alfabetico) return [...grupos, ...sistema];
  return [['', [...sistema[0][1], ...[...grupos.values()].flat()].sort((a, b) => a[0].localeCompare(b[0]))]];
}

// devuelve [título, [[palabra, explicación]]] por grupo, o un solo grupo alfabético
function agruparAyuda(ayuda, alfabetico) {
  const todas = [...ayuda];
  if (alfabetico) return [['', todas.sort((a, b) => a[0].localeCompare(b[0]))]];
  const resto = new Map(todas);
  const grupos = Object.entries(GRUPOS_AYUDA).map(([titulo, nombres]) => {
    const claves = nombres.split(' ').map(n => ({ '|--|': '|- -|', '[]': '[ ]' }[n] || n));
    return [titulo, claves.filter(k => resto.has(k)).map(k => { const t = resto.get(k); resto.delete(k); return [k, t]; })];
  });
  return grupos.concat([['Otras', [...resto]]]);
}
