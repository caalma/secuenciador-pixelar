# Secuenciador pixelar

Sintetizador y secuenciador basado en matrices de píxeles: cada píxel es un paso y su brillo es el volumen. Se puede tocar con el mouse o escribiendo código.

Disponible online en: <https://caalma.github.io/secuenciador-pixelar/>

**¿Primera vez?** El [tutorial](tutorial.md) explica la interfaz y el código desde cero, sin necesidad de saber programar.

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

En la carpeta `exploraciones/` hay piezas para importar arrastrandolas sobre la aplicación o copiando y pegando el código en el panel de PilaCode. Generalmente son para evaluar por bloques.

## Ampliarlo

- Un parámetro nuevo de pista se define en `js/params.js`.
- Una palabra nueva del lenguaje se agrega con `vm.usar({ nombre, palabras, ayuda })`, como en `js/pila/palabras.js`.
