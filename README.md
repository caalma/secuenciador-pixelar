# Secuenciador pixelar

Sintetizador y secuenciador basado en matrices de píxeles: cada píxel es un paso y su brillo es el volumen. Se puede tocar con el mouse o escribiendo código.

Disponible online en: <https://caalma.github.io/secuenciador-pixelar/>

**¿Primera vez?** El [tutorial](docs/articles/md/tutorial.md) explica la interfaz y el código desde cero, sin necesidad de saber programar.

## Qué permite

- Varias pistas a la vez, cada una con su matriz, velocidad, sonido y efectos (filtro y eco).
- Ondas, ruidos y tus propias grabaciones como fuente de sonido.
- Control por código con **pila-web**, un pequeño lenguaje de pila ampliable.
- Vista compacta y modo zen, para usarlo como visual.
- Guardar y abrir proyectos (JSON) y grabar la salida en WAV.

## Primeros pasos

Abrí el [enlace online](https://caalma.github.io/secuenciador-pixelar/), o descargá el proyecto y abrí `index.html` en el navegador. No necesita instalación ni servidor.

Para probar el código, abrí el panel **PilaCode**, pegá esto y apretá **Alt+Enter**:

```
bombo NVO
8x1 MAT  1.6 CICLO
sine ONDA  55 FREC  80 FADE
"255,0,0,0,180,0,0,0" DATOS
1 PLAY
```

## Servidor local (opcional)

Las librerías (`LIB`) necesitan un servidor. Con Python 3.7 o más, en Linux, macOS o Windows:

```
python3 activar.py          (en Windows: py activar.py)
```

| Opción | Para qué |
|---|---|
| `--audios CARPETA` | Sirve tus audios para `SLURP` y `SLURPLIST` en el puerto 8000 |
| `--puerto N` | Cambia el puerto (9500). El navegador guarda código y audios por separado en cada puerto |
| `--sin-navegador` | No abre el navegador |
| `--red` | Permite entrar desde otros equipos de tu red (solo en redes de confianza) |
| `--registro` | Muestra cada pedido |

Por defecto solo responde a tu propia máquina. Se detiene con Ctrl+C.

## Atajos principales

| Atajo           | Acción                                        |
|-----------------|-----------------------------------------------|
| Alt+Enter       | Evaluar el bloque bajo el cursor              |
| Alt+Shift+Enter | Evaluar todo el código                        |
| Alt+E           | Mostrar u ocultar el panel de código          |
| Alt+Shift+E     | Expotar el proyecto completo                  |
| Alt+Shift+I     | Importar un proyecto                          |
| Alt+C           | Compactar la pista en foco (con Shift, todas) |
| Alt+Z           | Modo zen                                      |

La lista completa de palabras está en el botón `?` del panel de código.

## Ejemplos

En `docs/exploraciones/` hay piezas, y el botón **Piezas** abre su catálogo. Al elegir una se carga sin ejecutarse; generalmente son para evaluar por bloques.

Para sumar una, guardá el `.pila` o `.json` en esa carpeta y corré `python3 activar.py` (o `python3 activar.py --solo-catalogo`): actualiza `docs/catalog/index.json`, que hay que incluir al publicar. El título y la descripción salen del primer comentario: `| Título · descripción`.

## Ampliarlo

- Si cambia el nombre de una palabra, `python3 utils/renombrar.py` muestra qué cambiaría en piezas y librerías, y con `--aplicar` lo escribe. Acepta también otras rutas (`.pila`, `.json`, `.md`).

- Una guía nueva: guardar `nombre.md` en `docs/articles/md/` y sumarla en `indice.json` (nombre con letras sin tilde, números, `-` o `_`). Se lee desde el botón **Guías**; entre guías se enlazan con `[texto](otra.md)`.
- Un parámetro nuevo de pista se define en `js/params.js`.
- Una palabra nueva del lenguaje se agrega con `vm.usar({ nombre, palabras, ayuda })`, como en `js/pila/palabras.js`.
