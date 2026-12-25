# Piso Falso

Simulador no oficial para practicar la dinámica del concurso Ahora Caigo de TVN (Chile): duelos contra diez rivales, reloj, vidas, sobres, huellas y juego final. No tiene relación con TVN ni con el programa. Las preguntas, la música, el conductor y los dibujos son propios.

## Cómo abrirlo

Es una página estática, sin instalación. La voz grabada y la música se cargan con `fetch`, así que hay que servirla, no abrir el archivo directo:

```
python3 -m http.server 8000
```

Luego abre http://localhost:8000.

## Qué hay

- `index.html`: pantallas y estilos, incluido el modo tele.
- `juego.js`: reglas, rivales, reloj y controles.
- `sonido.js`: conductor, música y efectos.
- `oido.js`: respuestas por micrófono.
- `preguntas.js` y `guion.js`: archivos generados, no se editan a mano.
- `voz/`: frases del conductor y música en MP3.
- `fuentes/`: textos de las preguntas, guion del conductor y programas que generan lo anterior.
- `pruebas/`: partidas simuladas con el reloj acelerado.

## Micrófono

En Ajustes, o en «Verlo en la tele», elige «Hablando, me escucha el micrófono». Usa el reconocimiento de voz del navegador, que funciona en Chrome y necesita `https` o `localhost`. Chrome puede enviar el audio a Google para convertirlo en texto. Piso Falso no lo guarda. Si el micrófono no está disponible, la partida sigue y marcas tú si acertaste.

## Cambiar preguntas

1. Edita los textos de `fuentes/banco/`. Cada línea es `dificultad;pregunta;respuesta|variante;pista`.
2. Corre `python3 fuentes/banco/build.py`, que además avisa de repetidas y respuestas que se delatan.
3. Corre `python3 fuentes/render.py` para volver a grabar la voz. Necesita `node`, `ffmpeg` y `pico2wave` (paquete `libttspico-utils`).

La música se genera con `python3 fuentes/musica.py` (necesita `numpy` y `ffmpeg`).

## Pruebas

```
cd pruebas && npm install && npm test
```

## Voz

Los clips se generaron con SVOX Pico (licencia Apache 2.0), con el tono modificado. Si el equipo tiene una voz en español, la página usa esa.
