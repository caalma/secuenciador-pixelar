# Secuenciador pixelar: tutorial para hacer música con código

*Dibujás puntos, suenan. Escribís palabras, cambian.*

El recorrido va de lo más simple a lo más avanzado. Podés quedarte en cualquier parte y volver cuando quieras.

## Para empezar

1. Elegí cómo abrirlo:
   - **En internet**, sin descargar nada: <https://caalma.github.io/secuenciador-pixelar/>
   - **En tu computadora:** descargá el repositorio `https://github.com/caalma/secuenciador-pixelar`, descomprimilo y, dentro de la carpeta, ejecutá `python3 activar.py` (en Windows, `py activar.py`). Necesita Python 3 y abre el navegador solo.
   - **Con doble clic** en `docs/index.html`: sirve para pintar, tocar y escribir código, pero las guías, el catálogo de piezas y las librerías no funcionan.
2. Apretá **+** para crear una pista, pintá algunos puntos y apretá **All Play**, o el botón de play de la pista.

> Usá auriculares o parlantes, con el volumen bajo al principio.

## Parte 1 · Pintar y escuchar

### La idea

Cada **pista** es una grilla de puntos. El secuenciador la recorre de izquierda a derecha y de arriba abajo, un punto por vez.

- Un punto **blanco** suena fuerte.
- Un punto **gris** suena más suave.
- Un punto **negro** es silencio.

Podés tener muchas pistas sonando juntas, cada una con su sonido y su velocidad.

### Barra de arriba

| Control              | Qué hace                                                           |
|----------------------|--------------------------------------------------------------------|
| +                    | Crea una pista.                                                    |
| Alt + +              | Crea una pista (también escribiendo en el código).                  |
| All Play / All Pause | Arranca o pausa todas las secuencias.                              |
| SYNC                 | Alinea las pistas al principio ([ver más](#el-ritmo-sync-y-reloj)). |
| RELOJ                | Ritmo preciso ([cuándo usarlo](#el-ritmo-sync-y-reloj)).           |
| COMP (perillas)      | Compresor general.                                                 |
| VOL (perilla)        | Volumen general.                                                   |
| REC                  | Graba lo que suena y descarga un WAV al detener                    |
| Selector de rate     | Calidad del WAV (menos Hz suena más “gastado”)                     |
| ♫                    | Carga tus propias muestras. Acepta: wav, flac, mp3, m4a, ogg, opus |
| Flecha hacia abajo   | Importar tu proyecto. En formato json.                             |
| Flecha hacia arriba  | Exportar tu proyecto. En formato json.                             |
| PilaCode             | Muestra u oculta el panel de código                                |
| TemaVisual           | Temas, colores y tamaños                                           |
| ZenMode              | Deja solo las grillas, para mirar las secuencias                   |
| Ayuda                | Ayuda general                                                      |
| Guías                | Abre este tutorial y otras guías en otra pestaña                   |
| Piezas               | Catálogo de composiciones para cargar y escuchar                   |

### En cada pista

- Arriba: el **puntito** (ámbar en la pista elegida), el **nombre** (se puede cambiar), play/pausa, **M** (silenciar), **S** (escuchar sola) y el menú **⋯**.
- En **⋯**: Detener, Invertir (al revés), Compactar / abrir, Ajustar grilla, Duplicar y Borrar.
- En la grilla, el clic o el dedo pintan y el clic derecho borra.
- Pestaña **Sonido:** tipo de sonido (ONDA), altura (FREQ), deslizamiento (GLIS), segundos por fila (CICLO), suavidad (FADE), volumen (AMP), izquierda o derecha (PAN) y, con audios propios, INICIO.
- Pestaña **FX:** filtro (FLTR, CUT, Q) y eco (TIME, FDBK, MIX). Cada pestaña se muestra u oculta por separado, así podés ver las que quieras a la vez.
- Pestaña **Matriz:** tamaño, zoom, gris y grosor del pincel, limpiar y rellenar.
- Las **perillas** se arrastran hacia arriba o abajo (con Shift, más fino). Doble clic para escribir el número.
- La vista **compacta** muestra solo la grilla y el nombre. Los botones aparecen arriba de la grilla, sin taparla, al pasar el mouse o tocar la etiqueta del nombre. Cada tarjeta compacta toma el tamaño de su matriz.
- Si cambiás el ZOOM, la grilla queda de ese tamaño. **Ajustar grilla** la vuelve a acomodar.

### Guardar y abrir tu trabajo

- El botón de exportar (flecha hacia arriba) guarda las pistas en un `.json`.
- **Guardar** en el panel de código (o **Ctrl+S**) descarga el código en un `.pila`, y **Abrir** lo vuelve a cargar.
- En los dos casos se pide un nombre: **Enter** acepta el que aparece y **Esc** cancela.

Para no perder nada, guardá las dos cosas: el proyecto y el código.

El `.json` exportado incluye las pistas, los ajustes generales y el código. Los audios no van dentro: al importar se avisa cuáles hay que cargar.

Soltá sobre la ventana un audio (o varios) para cargarlo, un `.json` para abrir un proyecto, o un texto o `.pila` para reemplazar el código del panel (Ctrl+Z lo recupera).

**Ctrl+Shift+E** exporta el proyecto y **Ctrl+Shift+I** importa uno. Si el navegador los reserva, usá **Alt+Shift+E** y **Alt+Shift+I**.

**Importar** y **Abrir** aceptan un archivo o una URL. Para compartir una pieza, agregá a la dirección `?codigo=URL` o `?proyecto=URL`: se carga, y se ejecuta recién al apretar **▶▶ Todo**.

## Parte 2 · Tus primeras palabras

### Tu primer código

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

### Bloques y comentarios

Un **bloque** son líneas seguidas, sin líneas vacías en el medio. Así podés armar una pieza por partes y lanzarlas cuando quieras.

Con **Alt+Enter** ejecutás el bloque donde está el cursor, y con **Alt+Shift+Enter** todo el código.

Para anotar o apagar cosas sin borrarlas:

```
| esto es un comentario de una línea
|- esto puede ocupar
   varias líneas -|
```

### El panel de código

El panel puede estar acoplado (arrastrá su borde para ensancharlo), flotando o en otra ventana. Abajo aparecen los mensajes y errores. El botón **?** del panel lista todas las palabras.

El botón **✓ Ajuste** del panel decide si las líneas largas bajan al renglón siguiente.

### Palabras para cada pista

| Ejemplo                             | Qué hace                                                                        |
|-------------------------------------|---------------------------------------------------------------------------------|
| `16x4 MAT`                          | 16 columnas y 4 filas. El dibujo se reacomoda en orden                          |
| `square ONDA`                       | Tipo de sonido: sine, triangle, square, sawtooth, white, pink, brown o tu audio |
| `220 FREC`                          | Altura: número más grande, más agudo                                            |
| `2 CICLO`                           | Segundos por fila                                                               |
| `0.8 AMP`                           | Volumen de la secuencia (0 a 2)                                                 |
| `60 FADE`                           | Suavidad (0 a 100)                                                              |
| `-1 PAN`                            | De -1 (izquierda) a 1 (derecha)                                                 |
| `lp FLTR  800 CUT  5 Q`           | Filtro: off, lp, hp o bp, con su corte y resonancia                             |
| `0.3 TIME  0.5 FDBK  0.4 MIX`       | Eco: demora, repeticiones y cantidad                                            |
| `1 PLAY` / `0 PLAY`                 | Arranca o pausa                                                                 |
| `STOP`, `1 REV`, `1 MUTE`, `1 SOLO` | Detener, al revés, silenciar, sola                                              |
| `CLRGRI`, `200 GRIS RELLENAR`      | Vaciar o llenar la grilla                                                       |
| `3 255 PIX`                         | Pinta un punto (se cuenta desde 0)                                              |
| `1 ROTAR`                           | Corre el dibujo un lugar                                                        |
| `16 AZARS DATOS`                    | Dibujo al azar                                                                  |
| `40 ZOOM`, `0 CTRL`                 | Agranda los puntos, esconde controles                                           |
| `0 CTRLT`, `CTRLA`                  | Esconde los controles de todas las pistas; alterna los de la elegida            |
| `0 CAB`                             | Oculta la cabeza lectora (útil en matrices usadas como memoria); `1 CAB` la muestra |
| `"toma-1" RECNAME`               | Nombre del archivo WAV que graba REC                                            |
| `_LC`                               | Borra todo el código del panel (Ctrl+Z lo recupera)                             |
| `_GETT`                             | Escribe palabras definidas, ajustes globales y todas las pistas                 |
| `DEL`, `bombo DEL`                  | Borra la secuencia elegida, o la que nombres                                                             |

Para todo el proyecto: `0.7 VOL`, `1 PLAYT` (todas las pistas), `CERO` (alinear), `1 REC` y `0 REC` (grabar y detener), `DELT` (borra todas las pistas).

### Forma del sonido: ataque, sala y saturación

- `ATQ` y `CAI` fijan cuánto tarda en aparecer y en apagarse cada punto, como parte del paso (`0.5 ATQ`). Con `-1` manda `FADE`.
- `SALA` (0 a 1) suma reverberación y `4 COLA` hace que la de esa pista dure 4 segundos.
- `0.4 SAT` satura la pista (0 a 1): suma armónicos, de cálido a distorsionado.

### Palabras que escriben código: las que empiezan con _

Las palabras que cambian el texto del panel empiezan con `_`. Al ejecutarlas:

1. Se borra la palabra y, si usó un valor, también el valor.
2. Lo que producen se escribe en una línea nueva, debajo de la línea donde está el cursor.

| Escribís             | Aparece                                                    |
|----------------------|------------------------------------------------------------|
| `_GET`               | El código de la pista elegida                              |
| `bombo _GET`         | El código de la pista bombo                                |
| `_GETT`              | Todo: palabras definidas, ajustes y pistas                 |
| `_IDS`               | Los nombres de las pistas                                  |
| `_LIBLS`             | Las librerías cargadas                                     |
| `"estructura" _LIBINC` | El contenido de esa librería                             |
| `_LC`                | Nada: borra todo el código                                 |

Como siempre, **Alt+Enter** ejecuta el bloque entero. **Ctrl+Z** deshace el cambio. Dentro de un `CADA` no escriben nada.

**El mejor truco:** pintá una pista a mano, escribí `_GET` y ejecutá. Aparece todo su código para que lo estudies o lo cambies. Si cambiás el nombre en la línea `NVO`, creás una copia.

### Notas musicales

En vez de frecuencias podés usar notas con número: `60 NOTA FREC` es un Do.

| Do | Re | Mi | Fa | Sol | La | Si | Do |
|----|----|----|----|-----|----|----|----|
| 60 | 62 | 64 | 65 | 67  | 69 | 71 | 72 |

Sumá 12 para subir una octava y restá 12 para bajarla.

### Usar tus propios sonidos

Apretá **♫** y elegí una grabación. Aparece en la lista de sonidos con ♪. Si se llama `Mi lluvia.wav`, en el código es `mi-lluvia ONDA`.

- `440 FREC` es la velocidad original y `220 FREC` la mitad.
- `-1 INI` deja correr la grabación. `0.5 INI` arranca cada punto desde la mitad.

El proyecto exportado guarda el nombre del audio, no el sonido: hay que cargarlo en cada computadora.

### Si algo no suena

1. ¿La secuencia está en Play? Probá `1 PLAY`.
2. ¿La grilla está negra? Probá `255 GRIS RELLENAR`.
3. ¿Hay otra pista en S (solo), o esta está en M?
4. ¿El filtro tapa todo? Probá `off FLTR`.
5. Leé el mensaje abajo del panel: suele decir qué palabra falló.

## Parte 3 · Que la música cambie sola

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

- Cada `CADA` puede llevar nombre: `4 [ 1 ROTAR ] gira CADA`. `gira NOCADA` quita ese y `NOCADAT` todos los de la pista.

### Azar

`200 800 AZAR` da un número cualquiera entre 200 y 800:

```
melodia FOC
8 [ 300 3000 AZAR CUT  lp FLTR ] CADA
```

### Cambios graduales y esperas

```
melodia FOC
200 CUT  lp FLTR
4000 10 [ CUT ] HACIA
12 [ 0 PLAY ] LUEGO
```

`HACIA` lleva el filtro hasta 4000 a lo largo de 10 segundos. `LUEGO` espera 12 segundos y pausa la pista.

### Pausar el código: WAIT

```
1 PLAY  2000 WAIT  square ONDA  2000 WAIT  STOP
```

`WAIT` pausa el código los milisegundos indicados, sin frenar el sonido ni la pantalla. El panel muestra el avance. Lo que sigue se aplica a la pista que estaba en foco al pausar. `PARAR` (o ■) cancela. Un `CADA` que está esperando no se vuelve a lanzar hasta terminar.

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
: seco off FLTR 0 MIX ;
: lejos lp FLTR 700 CUT 0.6 MIX ;
melodia FOC
8 [ "seco,lejos" N ELEG EJEC ] CADA
```

## Parte 4 · Tocar con soltura

### El ritmo: SYNC y RELOJ

Son dos cosas distintas:

- **SYNC** decide desde dónde arrancan: al activarlo, al crear una pista y al apretar **All Play**, todas vuelven al primer punto. Después cada una sigue por su cuenta. `CERO` hace esa alineación una vez.
- **RELOJ** decide cómo se mide el tiempo mientras suenan.

| | RELOJ apagado (clásico) | RELOJ activado |
|---|---|---|
| Quién marca el tiempo | El temporizador del navegador, cada pista por separado | El reloj de la placa de sonido, el mismo para todas |
| Si la computadora está ocupada | Un paso puede llegar tarde, y los atrasos se acumulan | Los pasos se agendan 0,1 segundos antes, así que las demoras cortas no se notan |
| Al cambiar algo | Se oye en el paso siguiente | Puede tardar hasta 0,1 segundos más en oírse |

**Activalo** si varias pistas tienen que mantenerse juntas, si la pieza es larga, si vas a grabar con **REC**, si vas a dejarla sonando en otra pestaña o si notás el ritmo irregular.

**Dejalo apagado** si tocás una sola pista, o si te gusta que las pistas se vayan desfasando de a poco.

Si dudás, activalo. Se usa la casilla **RELOJ** o `1 RELOJ` (`0 RELOJ` lo apaga). El navegador recuerda la elección, así que también vale para las piezas que cargues después. No resuelve los cortes que aparecen cuando la computadora no da abasto: ahí conviene usar menos pistas.

### Atajos de teclado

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

### El editor

- El texto que evaluás hace un destello verde, o rojo si hubo un error.
- **Insert** (o el botón **INS/SOB**) alterna entre insertar y sobrescribir.
- **Ctrl+A/E** inicio y fin de línea, **Ctrl+M** salto, **Ctrl+K** corta hasta el final y lo copia.
- **Ctrl+F** busca en el código: las flechas recorren las coincidencias y **Enter** elige la marcada.

### Ordenar las pistas

Arrastrá el puntito o la etiqueta de una pista sobre otra, usá el menú **⋯** o **Shift + flechas** izquierda y derecha. En código, `0 MOV` la lleva al primer lugar y `POS` dice dónde está.

### Compresor general

- El compresor general actúa sobre la mezcla entera y tiene dos controles en la barra, junto a VOL. `-24 CMPUMB` fija el umbral en dB (desde qué nivel comprime) y `4 CMPPRO` la proporción (cuánto reduce lo que lo supera; 1 no hace nada).

El saturador de cada pista arranca en 0 y el compresor en 1:1: así no cambian el sonido.

### Apariencia

El botón **TemaVisual** abre temas, colores por zona, tamaños de letra y tinte de los píxeles. Cada control tiene su palabra: `"marea" TEMA`, `200 TONO`, `16 LETRAC`. El tema viaja en el `.json`.

```
foco NVO 1x1 MAT "255" DATOS 0.5 CICLO 0 AMP 1 PLAY
1 [ N 3 MUL 360 MOD TONO ] girar CADA
```

El ícono de la barra recarga la página. El panel de **TemaVisual** se mueve arrastrando su título.

### Modo zen

Con **ZenMode**, **Alt+Z** o `1 ZEN` desaparecen el título y la barra, y quedan solo las grillas moviéndose. Para volver: **Alt+Z**, **Esc**, **✕ zen** o `0 ZEN`.

### En el celular y sin menús

En el celular el panel de código va abajo y empieza cerrado; se abre con **PilaCode**.

```
0 MENUG  0 MENUC                      | oculta los dos menús (con 1 vuelven)
```

## Parte 5 · Para ir más lejos

### Leer y escribir valores: VAL y PUT

Cada valor de una pista tiene una ruta: `pista,parametro`. `VAL` lo lee y `VALSET` lo cambia.

```
bombo,amp VAL DECIR
bombo,amp 0.9 VALSET
melodia,frec  bombo,frec VAL 3 SUM  VALSET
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

`ENVSET` escribe esos valores, con el nombre primero y el valor después:

```
vol 0.5 ENVSET
tinte 40 ENVSET
```

Los nombres van sin distinguir mayúsculas, pero escribilos en minúsculas: `VOL` solo es la palabra `VOL`.

### Más palabras para la pila

La **pila** es donde quedan los valores que escribís hasta que una palabra los usa.

`1,col VAL` y `1,fil VAL` dan las columnas y filas de una pista (y con `VALSET` se cambian). `SPLIT` divide un texto: `2x6 x SPLIT` deja `2` y `6`. `ROT` convierte `a b c` en `b c a`, y `OVR` convierte `a b` en `a b a`.

Operadores de bits: `AND OR XOR NAND NOT SHL SHR`.

### Comparar y combinar

`=` `<>` `<` `>` `<=` `>=` comparan números y dejan 1 (cierto) o 0. Para unir condiciones: `LAND` (las dos), `LOR` (alguna) y `LNOT` (al revés). No confundir con `AND`, `OR` y `NOT`, que operan con bits.

```
P 0 = N 4 > LAND     | 1 solo al principio de la pista y después del cuarto turno
```

### Textos y salida anticipada

```
"do" "do" ,=     | 1: los textos son iguales (distingue mayúsculas)
"grafito" ,#     | 7: cantidad de caracteres
: ver  DUP 0 = [ DRP . ] SI  DECIR ;
```

`.` sale de la palabra en curso, aunque esté dentro de varios bloques, y sigue la palabra que la llamó. No ejecuta nada de lo que quedaba. En un `CADA` termina ese turno, y en el código suelto termina la ejecución. No limpia la pila: sacá antes lo que sobre.

### Saber qué pistas hay: IDS y _IDS

`IDS` deja en la pila un texto con los nombres de todas las pistas, en su orden:

```
IDS DECIR                      | muestra, por ejemplo, uno,melo,bombo,10,memo
IDS "," SPLIT                  | deja cada nombre por separado en la pila
4 [ IDS N ELEG FOC  200 800 AZAR FREC ] turno CADA    | cada 4 pasos cambia la altura de otra pista
```

`_IDS` escribe esa lista en el código ([como las demás palabras con `_`](#palabras-que-escriben-codigo-las-que-empiezan-con)). Si algún nombre tiene espacios, va entre comillas. Del mismo modo, `LIBLS` y `AUDIOS` dejan en la pila las librerías y los audios cargados.

### Matemáticas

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
- Si el resultado no existe o es enorme (`0 FLOG`, `-4 2 FROOT`, o dividir por cero con `DIV` o `MOD`), aparece un error.
- Los decimales se guardan con la precisión habitual de una computadora: algo que debería dar 0 puede dar un número diminuto.

El seno sube y baja suavemente entre -1 y 1, ideal para que un valor oscile solo. Con una pista `melodia` sonando, este filtro se abre y se cierra entre 300 y 1500:

```
melodia FOC  lp FLTR
1 [ N 0.4 MUL FSIN 600 MUL 900 SUM CUT ] ola CADA
```

### Carga remota y copias

```
"https://.../pieza.pila" CODLOAD      | trae código, sin ejecutarlo
"https://.../proyecto.json" PRJLOAD   | reemplaza pistas y código
bombo bombo2 COPY                     | duplica la pista
```

- `"url" SLURP` carga un audio desde la red; `"url.json" SLURPLIST` carga una lista entera y `metal 3 BANCO ONDA` elige uno por banco; `nombre CLRAUD` lo borra y `CLRAUDT` los borra todos.

### Nombre del proyecto y del código: PRJNAME y CODNAME

```
tema-variante-1 PRJNAME
automatizacio-2 CODNAME
```

### Librerías

Una librería es un archivo `.pila` dentro de `docs/lib/` con palabras para usar en varios proyectos.

```
"estructura" LIB      | carga docs/lib/estructura.pila
RESET
```

- `docs/lib/inicio.pila` se carga sola al abrir la aplicación. Ahí se listan las librerías de uso permanente.
- Necesita servidor (`activar.py` o la versión publicada). Abriendo `index.html` directamente, `LIB` avisa que no está disponible.
- Cada librería se carga una sola vez, aunque varias la pidan. Después de editarla, usá `LIBRESET` y volvé a cargarla.
- Si tiene un error, avisa cuál y no deja definiciones a medias. Lo que ya haya hecho sobre las pistas no se deshace.
- `::` define una palabra pública; `:` una privada, visible solo dentro de esa librería.
- Toda palabra definida con `::` (en una librería o en una pieza) aparece en la ayuda del panel: un grupo por librería y "Propias" para las demás. El comentario en la línea del nombre es su descripción: `:: RESET | deja todo en cero`.
- `_LIBLS` inserta las librerías cargadas como `"inicio,estructura"`.
- `"estructura" _LIBINC` inserta el contenido de la librería en el código, sin ejecutarlo.
- `LIBRESET` olvida todas las librerías y sus palabras (avisa si un `CADA` las usa). Sirve para volver a cargar una que editaste.
- Los nombres privados no se ven desde un texto ejecutado con `EJEC`: una variable que se reescribe así debe ser pública. Tampoco conviene usar el mismo nombre para una palabra privada y una pista.
- `_GETT` anota qué librerías estaban cargadas en lugar de volcar su contenido.
- Al escribir en el panel, el registro sugiere las palabras que empiezan igual.

## Desafíos

1. Sumá una segunda pista con `white ONDA` y armá un platillo.
2. Hacé que la melodía suene con eco y vaya de un lado al otro.
3. Grabá la lluvia, una canilla o tu voz y convertila en ritmo.
4. Armá una canción en cuatro bloques y grabala con `1 REC`.

No se puede romper nada: probá, escuchá y cambiá.
