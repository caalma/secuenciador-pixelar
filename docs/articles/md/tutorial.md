# Secuenciador pixelar: tutorial para hacer música con código

*Dibujás puntos, suenan. Escribís palabras, cambian. No hace falta saber programar.*

## Para empezar

1. Descargá el repositorio `https://github.com/caalma/secuenciador-pixelar` y descomprimilo.
2. Abrí `docs/index.html` con doble clic (funciona en el navegador, sin instalar nada).
3. Apretá **+** para crear una pista, pintá algunos puntos y apretá **Play**, o **|>**.

> Usá auriculares o parlantes, con el volumen bajo al principio.

## La idea

Cada **pista** es una grilla de puntos. El secuenciador la recorre de izquierda a derecha y de arriba abajo, un punto por vez.

- Un punto **blanco** suena fuerte.
- Un punto **gris** suena más suave.
- Un punto **negro** es silencio.

Podés tener muchas pistas sonando juntas, cada una con su sonido y su velocidad.

## La interfaz

### Barra de arriba

| Control              | Qué hace                                                           |
|----------------------|--------------------------------------------------------------------|
| +                    | Crea una pista.                                                    |
| Alt + +              | Crea una pista (también escribiendo en el código).                  |
| All Play / All Pause | Arranca o pausa todas las secuencias.                              |
| SYNC                 | Mantiene las secuencias empezando juntas.                          |
| VOL (perilla)        | Volumen general.                                                   |
| REC                  | Graba lo que suena y descarga un WAV al detener                    |
| Selector de rate     | Calidad del WAV (menos Hz suena más “gastado”)                     |
| ♫                    | Carga tus propias muestras. Acepta: wav, flac, mp3, m4a, ogg, opus |
| Flecha hacia abajo   | Importar tu proyecto. En formato json.                             |
| Flecha hacia arriba  | Exportar tu proyecto. En formato json.                             |
| PilaCode             | Muestra u oculta el panel de código                                |
| ZenMode              | Deja solo las grillas, para mirar las secuencias                   |
| ?                    | Ayuda general                                                      |
| Guías                | Abre este tutorial y otras guías en otra pestaña                   |
| Piezas               | Catálogo de composiciones para cargar y escuchar                   |

### En cada secuencia

- Arriba: el **puntito** (ámbar en la pista elegida), el **nombre** (se puede cambiar), play/pausa, **M** (silenciar), **S** (escuchar sola) y el menú **⋯**.
- En **⋯**: Detener, Invertir (al revés), Compactar / abrir, Ajustar grilla, Duplicar y Borrar.
- En la grilla, el clic o el dedo pintan y el clic derecho borra.
- Pestaña **Sonido:** tipo de sonido (ONDA), altura (FREQ), deslizamiento (GLIS), segundos por fila (CICLO), suavidad (FADE), volumen (AMP), izquierda o derecha (PAN) y, con audios propios, INICIO.
- Pestaña **FX:** filtro (FILTRO, CUT, Q) y eco (TIME, FDBK, MIX). Cada pestaña se muestra u oculta por separado, así podés ver las que quieras a la vez.
- Pestaña **Matriz:** tamaño, zoom, gris y grosor del pincel, limpiar y rellenar.
- Las **perillas** se arrastran hacia arriba o abajo (con Shift, más fino). Doble clic para escribir el número.
- La vista **compacta** muestra solo la grilla y el nombre. Los botones aparecen arriba de la grilla, sin taparla, al pasar el mouse o tocar la etiqueta del nombre. Cada tarjeta compacta toma el tamaño de su matriz.
- Si cambiás el ZOOM, la grilla queda de ese tamaño. **Ajustar grilla** la vuelve a acomodar.

## Tu primer código

Abrí el panel con **PilaCode**. Escribí esto:

```
bombo NVO
8x1 MAT  1.6 CICLO
sine ONDA  55 FREC  80 FADE
"255,0,0,0,180,0,0,0" DATOS
1 PLAY
```

Poné el cursor en cualquiera de esas líneas y apretá **Alt+Enter** (en Mac, Option+Enter). Tenés un bombo.

La regla principal: **primero el valor, después la palabra**. `55 FREC` quiere decir “frecuencia 55”.

- Las palabras van en MAYÚSCULAS y se separan con espacios.
- `bombo NVO` crea la secuencia llamada bombo. Si ya existe, la elige.
- Lo que escribís afecta a la pista elegida. Para cambiar de pista: `bombo FOC`.
- `"255,0,0,0" DATOS` pinta la grilla con esos grises, de 0 a 255. Si faltan números, se repiten.

Ahora cambiá `55` por `90` y volvé a apretar Alt+Enter.

## Bloques y atajos

Un **bloque** son líneas seguidas, sin líneas vacías en el medio. Así podés armar una pieza por partes y lanzarlas cuando quieras.

| Atajo           | Qué hace                               |
|-----------------|----------------------------------------|
| Alt+Enter       | Ejecuta el bloque donde está el cursor |
| Alt+Shift+Enter | Ejecuta todo                           |
| Alt+G           | Escribe el código de la pista elegida  |
| Alt+E           | Muestra u oculta el panel              |
| Alt+P           | Lleva el cursor al código (abre el panel si hace falta) |
| Alt+H           | Abre la ayuda en su buscador; otra vez, la cierra y vuelve al código |
| Ctrl+/          | Activa o desactiva líneas              |

**Atajos de las pistas** (fuera del panel de código, salvo los de compactar):

- Flechas arriba y abajo cambian de pista.
- **P** play/pausa, **R** invertir, **S** detener, **M** silenciar y **Delete** borrar.
- Los números pintan más fácil: **1** a **9** eligen un gris del 10 % al 90 %, y **0** el blanco.
- Una letra elige un control: **G** gris, **B** pincel, **Z** zoom, **D** tamaño, **O** onda, **F** frecuencia, **C** ciclo, **E** fade, **A** volumen, **L** paneo, **H** glis, **J** inicio, **I** filtro, **U** corte, **Q** resonancia, **T** eco (tiempo), **K** repeticiones, **X** mezcla.
- Con un control elegido, los números fijan un porcentaje y las flechas lo ajustan (con Shift, de a más). **Esc** o **Enter** lo sueltan. Funciona también en compacta y en zen.
- En tamaño (**D**), izquierda y derecha cambian las columnas; arriba y abajo, las filas.
- **Alt+C** compacta o abre la pista elegida y **Alt+Shift+C** todas.

### Arrastrar archivos desde el exterior

Soltá sobre la ventana un audio (o varios) para cargarlo, un `.json` para abrir un proyecto, o un texto o `.pila` para reemplazar el código del panel (Ctrl+Z lo recupera).

### Guardar tu trabajo

- El botón de exportar (flecha hacia arriba) guarda las pistas en un `.json`.
- **Guardar** en el panel de código (o **Ctrl+S**) descarga el código en un `.pila`, y **Abrir** lo vuelve a cargar.
- En los dos casos se pide un nombre: **Enter** acepta el que aparece y **Esc** cancela.

Para no perder nada, guardá las dos cosas: el proyecto y el código.

Para anotar o apagar cosas sin borrarlas:

```
| esto es un comentario de una línea
|- esto puede ocupar
   varias líneas -|
```

El panel puede estar acoplado (arrastrá su borde para ensancharlo), flotando o en otra ventana. Abajo aparecen los mensajes y errores. El botón **?** del panel lista todas las palabras.

El botón **✓ Ajuste** del panel decide si las líneas largas bajan al renglón siguiente.

### Modo zen

Con **ZenMode**, **Alt+Z** o `1 ZEN` desaparecen el título y la barra, y quedan solo las grillas moviéndose. Para volver: **Alt+Z**, **Esc**, **✕ zen** o `0 ZEN`.

**El mejor truco:** pintá una pista a mano, escribí `GET` y ejecutá. Aparece todo su código para que lo estudies o lo cambies. Si cambiás el nombre en la línea `NVO`, creás una copia.

## Palabras para cada pista

| Ejemplo                             | Qué hace                                                                        |
|-------------------------------------|---------------------------------------------------------------------------------|
| `16x4 MAT`                          | 16 columnas y 4 filas. El dibujo se reacomoda en orden                          |
| `square ONDA`                       | Tipo de sonido: sine, triangle, square, sawtooth, white, pink, brown o tu audio |
| `220 FREC`                          | Altura: número más grande, más agudo                                            |
| `2 CICLO`                           | Segundos por fila                                                               |
| `0.8 AMP`                           | Volumen de la secuencia (0 a 2)                                                 |
| `60 FADE`                           | Suavidad (0 a 100)                                                              |
| `-1 PAN`                            | De -1 (izquierda) a 1 (derecha)                                                 |
| `lp FILTRO  800 CUT  5 Q`           | Filtro: off, lp, hp o bp, con su corte y resonancia                             |
| `0.3 TIME  0.5 FDBK  0.4 MIX`       | Eco: demora, repeticiones y cantidad                                            |
| `1 PLAY` / `0 PLAY`                 | Arranca o pausa                                                                 |
| `STOP`, `1 REV`, `1 MUTE`, `1 SOLO` | Detener, al revés, silenciar, sola                                              |
| `LIMPIAR`, `200 GRIS RELLENAR`      | Vaciar o llenar la grilla                                                       |
| `3 255 PIX`                         | Pinta un punto (se cuenta desde 0)                                              |
| `1 ROTAR`                           | Corre el dibujo un lugar                                                        |
| `16 AZARS DATOS`                    | Dibujo al azar                                                                  |
| `40 ZOOM`, `0 CTRL`                 | Agranda los puntos, esconde controles                                           |
| `0 CAB`                             | Oculta la cabeza lectora (útil en matrices usadas como memoria); `1 CAB` la muestra |
| `"toma-1" RECNAME`               | Nombre del archivo WAV que graba REC                                            |
| `LC`                                | Borra todo el código del panel (Ctrl+Z lo recupera)                             |
| `GETT`                              | Inserta palabras definidas, ajustes globales y todas las pistas                 |
| `DEL`                               | Borra la secuencia                                                              |

Para todo el proyecto: `0.7 VOL`, `1 TPLAY` (todas), `CERO` (alinear), `1 REC` y `0 REC` (grabar y detener), `DELT` (borra todas las pistas).

## Saber qué pistas hay: IDS y _IDS

`IDS` deja en la pila un texto con los nombres de todas las pistas, en su orden:

```
IDS DECIR                      | muestra, por ejemplo, uno,melo,bombo,10,memo
IDS "," SPLIT                  | deja cada nombre por separado en la pila
4 [ IDS N ELEG FOC  200 800 AZAR FREC ] turno CADA    | cada 4 pasos cambia la altura de otra pista
```

`_IDS` escribe esa lista en el código. Ponelo donde la quieras, dejá el cursor justo después y apretá **Alt+Enter**: la palabra `_IDS` se reemplaza por los nombres. Se ejecuta todo el bloque, como siempre. Si algún nombre tiene espacios, la lista se escribe entre comillas.

## Notas musicales

En vez de frecuencias podés usar notas con número: `60 NOTA FREC` es un Do.

| Do | Re | Mi | Fa | Sol | La | Si | Do |
|----|----|----|----|-----|----|----|----|
| 60 | 62 | 64 | 65 | 67  | 69 | 71 | 72 |

Sumá 12 para subir una octava y restá 12 para bajarla.

## Matemáticas

Además de `SUM`, `RES`, `MUL`, `DIV` y `MOD`, hay funciones para dibujar curvas con los números.

| Ejemplo      | Deja en la pila | Qué hace                                    |
|--------------|-----------------|---------------------------------------------|
| `1 FSIN`     | 0.8414…         | Seno                                        |
| `0 FCOS`     | 1               | Coseno                                      |
| `1 FTAN`     | 1.5574…         | Tangente                                    |
| `10 FLOG`    | 2.3025…         | Logaritmo natural (solo mayores que 0)      |
| `1 FEXP`     | 2.7182…         | El número e elevado a ese valor             |
| `2 10 FPOW`  | 1024            | Potencia: 2 elevado a 10                    |
| `16 4 FROOT` | 2               | Raíz: la raíz cuarta de 16 (`2` es cuadrada) |
| `-5 FABS`    | 5               | Valor absoluto: quita el signo              |

- Los ángulos van en **radianes**: una vuelta completa es `6.2832`. Para usar grados: `90 3.14159265 MUL 180 DIV FSIN`.
- Si el resultado no existe o es enorme (`0 FLOG`, `-4 2 FROOT`), aparece un error.
- Los decimales se guardan con la precisión habitual de una computadora: algo que debería dar 0 puede dar un número diminuto.

El seno sube y baja suavemente entre -1 y 1, ideal para que un valor oscile solo. Con una pista `melodia` sonando, este filtro se abre y se cierra entre 300 y 1500:

```
melodia FOC  lp FILTRO
1 [ N 0.4 MUL FSIN 600 MUL 900 SUM CUT ] ola CADA
```

## Que la música cambie sola

### Repetir: CADA

Lo que va entre `[ ]` se guarda para después. `CADA` lo repite cada tantos puntos, mientras la pista suena. `N` cuenta las repeticiones y `ELEG` elige de una lista. Juntos hacen una melodía:

```
melodia NVO
8x1 MAT  2.4 CICLO  square ONDA  0.4 AMP
"255" DATOS  60 NOTA FREC
1 [ "60,62,64,67,69,67,64,62" N ELEG NOTA FREC ] CADA
1 PLAY
```

Cada secuencia tiene un solo `CADA`: si ponés otro, reemplaza al anterior. Para frenarlo: `NOCADA` (esa pista) o `PARAR` (todo).

### Azar

`200 800 AZAR` da un número cualquiera entre 200 y 800:

```
melodia FOC
8 [ 300 3000 AZAR CUT  lp FILTRO ] CADA
```

### Cambios graduales y esperas

```
melodia FOC
200 CUT  lp FILTRO
4000 10 [ CUT ] HACIA
12 [ 0 PLAY ] LUEGO
```

`HACIA` lleva el filtro hasta 4000 a lo largo de 10 segundos. `LUEGO` espera 12 segundos y pausa la pista.

### Decisiones

`P` es el punto que está sonando, empezando por 0. `SI` hace algo solo cuando se cumple una condición:

```
bombo FOC
1 [ P 0 = [ -80 80 AZAR 100 DIV PAN ] SI ] CADA
```

Cada vez que el bombo pasa por el principio, cambia de lado.

### Inventar tus palabras

```
: eco 0.3 TIME 0.6 FDBK 0.5 MIX ;
melodia FOC eco
```

Entre `:` y `;` le ponés nombre a una receta. Después la usás como cualquier otra palabra.

Con `EJEC` un texto se ejecuta como si lo escribieras. Junto con `ELEG` sirve para elegir qué receta usar:

```
: seco off FILTRO 0 MIX ;
: lejos lp FILTRO 700 CUT 0.6 MIX ;
melodia FOC
8 [ "seco,lejos" N ELEG EJEC ] CADA
```

### Deslizar la altura: GLIS

Normalmente cada punto suena a una altura fija. Con `GLIS`, la altura sube o baja mientras el punto suena. El número está en semitonos: `12 GLIS` sube una octava, `-12 GLIS` la baja y `0 GLIS` la deja quieta. Va de -36 a 36.

Con sonidos cortos parece un pájaro:

```
pajaro NVO
8x1 MAT  0.8 CICLO  triangle ONDA  0.4 AMP  30 FADE
"255,0,200,0,0,0,0,0" DATOS  2500 FREC  5 GLIS
1 [ -8 8 AZAR GLIS  2500 4000 AZAR FREC ] CADA
1 PLAY
```

### Leer y escribir valores: VAL y PUT

Cada valor de una pista tiene una ruta: `pista,parametro`. `VAL` lo lee y `PUT` lo cambia.

```
bombo,amp VAL DECIR
bombo,amp 0.9 PUT
melodia,frec  bombo,frec VAL 3 SUM  PUT
bombo,datos,3 VAL DECIR
melodia,onda VAL DECIR
```

Con la coma suelta se unen dos valores para armar textos:

```
"volumen " bombo,amp VAL , DECIR
```

### Leer valores de entorno: ENV

```
vol ENV      | volumen general
reloj ENV    | estado de actividad del reloj en modo audio
codname ENV  | nombre del código actual
tinte ENV    | tinte de los píxeles
```

### Ordenar las pistas

Arrastrá el puntito o la etiqueta de una pista sobre otra, usá el menú **⋯** o **Shift + flechas** izquierda y derecha. En código, `0 MOV` la lleva al primer lugar y `POS` dice dónde está.

### El editor

- El texto que evaluás hace un destello verde, o rojo si hubo un error.
- **Insert** (o el botón **INS/SOB**) alterna entre insertar y sobrescribir.
- **Ctrl+A/E** inicio y fin de línea, **Ctrl+M** salto, **Ctrl+K** corta hasta el final y lo copia.
- **Ctrl+F** busca en el código: las flechas recorren las coincidencias y **Enter** elige la marcada.

### Guardar el proyecto entero

El `.json` exportado incluye las pistas, los ajustes generales y el código. Los audios no van dentro: al importar se avisa cuáles hay que cargar.

### Más palabras para la pila

`1,col VAL` y `1,fil VAL` dan las columnas y filas de una pista (y con `PUT` se cambian). `SPLIT` divide un texto: `2x6 x SPLIT` deja `2` y `6`. `ROT` convierte `a b c` en `b c a`, y `OVR` convierte `a b` en `a b a`.

### Forma del sonido, sala y reloj

- `ATQ` y `CAI` fijan cuánto tarda en aparecer y en apagarse cada punto, como parte del paso (`0.5 ATQ`). Con `-1` manda `FADE`.
- `SALA` (0 a 1) suma reverberación y `4 COLA` hace que la de esa pista dure 4 segundos.
- La casilla **RELOJ**, o `1 RELOJ`, usa el reloj de audio: las pistas no se corren entre sí. `0 RELOJ` vuelve al modo clásico.
- Cada `CADA` puede llevar nombre: `4 [ 1 ROTAR ] gira CADA`. `gira NOCADA` quita ese y `NOCADAT` todos los de la pista.
- `"url" SLURP` carga un audio desde la red; `"url.json" SLURPLIST` carga una lista entera y `metal 3 BANCO ONDA` elige uno por banco; `nombre CLEAR` lo borra y `CLEART` los borra todos.
- Operadores de bits: `AND OR XOR NAND NOT SHL SHR`.

**Ctrl+Shift+E** exporta el proyecto y **Ctrl+Shift+I** importa uno. Si el navegador los reserva, usá **Alt+Shift+E** y **Alt+Shift+I**.

### Apariencia

El botón **◐** abre temas, colores por zona, tamaños de letra y tinte de los píxeles. Cada control tiene su palabra: `"marea" TEMA`, `200 TONO`, `16 LETRAC`. El tema viaja en el `.json`.

```
foco NVO 1x1 MAT "255" DATOS 0.5 CICLO 0 AMP 1 PLAY
1 [ N 3 MUL 360 MOD TONO ] girar CADA
```

### Abrir desde internet y usar el celular

**Importar** y **Abrir** aceptan un archivo o una URL. Para compartir una pieza, agregá a la dirección `?codigo=URL` o `?proyecto=URL`: se carga, y se ejecuta recién al apretar **▶▶ Todo**.

En el celular el panel de código va abajo y empieza cerrado; se abre con **PilaCode**.

El ícono de la barra recarga la página. El panel **◐** se mueve arrastrando su título.

### Menús, carga remota y copias

```
0 MENUG  0 MENUC                      | oculta los dos menús (con 1 vuelven)
"https://.../pieza.pila" CODLOAD      | trae código, sin ejecutarlo
"https://.../proyecto.json" PRJLOAD   | reemplaza pistas y código
bombo bombo2 COPY                     | duplica la pista
```
### Setear nombre de projecto y código: PRJNAME y CODNAME

```
tema-variante-1 PRJNAME
automatizacio-2 CODNAME
```


### Esperas: WAIT

```
1 PLAY  2000 WAIT  square ONDA  2000 WAIT  STOP
```

`WAIT` pausa el código los milisegundos indicados, sin frenar el sonido ni la pantalla. El panel muestra el avance. Lo que sigue se aplica a la pista que estaba en foco al pausar. `PARAR` (o ■) cancela. Un `CADA` que está esperando no se vuelve a lanzar hasta terminar.

### Saturador y compresor

- `0.4 SAT` satura la pista (0 a 1): suma armónicos, de cálido a distorsionado.
- El compresor general actúa sobre la mezcla entera y tiene dos controles en la barra, junto a VOL. `-24 CMPUMB` fija el umbral en dB (desde qué nivel comprime) y `4 CMPPRO` la proporción (cuánto reduce lo que lo supera; 1 no hace nada).

El saturador arranca en 0 y el compresor en 1:1: así no cambian el sonido.

## Usar tus propios sonidos

Apretá **♫** y elegí una grabación. Aparece en la lista de sonidos con ♪. Si se llama `Mi lluvia.wav`, en el código es `mi-lluvia ONDA`.

- `440 FREC` es la velocidad original y `220 FREC` la mitad.
- `-1 INI` deja correr la grabación. `0.5 INI` arranca cada punto desde la mitad.

El proyecto exportado guarda el nombre del audio, no el sonido: hay que cargarlo en cada computadora.

## Si algo no suena

1. ¿La secuencia está en Play? Probá `1 PLAY`.
2. ¿La grilla está negra? Probá `255 GRIS RELLENAR`.
3. ¿Hay otra pista en S (solo), o esta está en M?
4. ¿El filtro tapa todo? Probá `off FILTRO`.
5. Leé el mensaje abajo del panel: suele decir qué palabra falló.

## Desafíos

1. Sumá una segunda pista con `white ONDA` y armá un platillo.
2. Hacé que la melodía suene con eco y vaya de un lado al otro.
3. Grabá la lluvia, una canilla o tu voz y convertila en ritmo.
4. Armá una canción en cuatro bloques y grabala con `1 REC`.

No se puede romper nada: probá, escuchá y cambiá.

## Textos y salida anticipada

```
"do" "do" T=     | 1: los textos son iguales (distingue mayúsculas)
"grafito" T#     | 7: cantidad de caracteres
: ver  DUP 0 = [ DRP . ] SI  DECIR ;
```

`.` sale de la palabra en curso, aunque esté dentro de varios bloques, y sigue la palabra que la llamó. No ejecuta nada de lo que quedaba. En un `CADA` termina ese turno, y en el código suelto termina la ejecución. No limpia la pila: sacá antes lo que sobre.

## Librerías

Una librería es un archivo `.pila` dentro de `docs/lib/` con palabras para usar en varios proyectos.

```
"estructura" LIB      | carga docs/lib/estructura.pila
RESET
```

- `docs/lib/inicio.pila` se carga sola al abrir la aplicación. Ahí se listan las librerías de uso permanente.
- Necesita servidor (`activar.py`, `activar.sh` o la versión publicada). Abriendo `index.html` directamente, `LIB` avisa que no está disponible.
- Cada librería se carga una sola vez, aunque varias la pidan. Después de editarla, usá `LIBRESET` y volvé a cargarla.
- Si tiene un error, avisa cuál y no deja definiciones a medias. Lo que ya haya hecho sobre las pistas no se deshace.
- `::` define una palabra pública; `:` una privada, visible solo dentro de esa librería.
- Toda palabra definida con `::` (en una librería o en una pieza) aparece en la ayuda del panel: un grupo por librería y "Propias" para las demás. El comentario en la línea del nombre es su descripción: `:: RESET | deja todo en cero`.
- `LIBLS` inserta las librerías cargadas como `"inicio,estructura"`.
- `"estructura" LIBINC` inserta el contenido de la librería en el código, sin ejecutarlo.
- `LIBRESET` olvida todas las librerías y sus palabras (avisa si un `CADA` las usa). Sirve para volver a cargar una que editaste.
- Los nombres privados no se ven desde un texto ejecutado con `EJEC`: una variable que se reescribe así debe ser pública. Tampoco conviene usar el mismo nombre para una palabra privada y una pista.
- `GETT` anota qué librerías estaban cargadas en lugar de volcar su contenido.
- Al escribir en el panel, el registro sugiere las palabras que empiezan igual.
