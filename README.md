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

## Cómo se reparten las preguntas

Los quince temas se turnan y ninguno vuelve hasta que salieron todos. Dentro de cada tema salen primero las que el jugador no ha visto y, cuando se acaban, las que vio hace más tiempo. Los tipos de duelo también se turnan de a cuatro.

## Lo que dicen

`fuentes/guion.py` tiene dos listas: `G`, lo que dice el conductor, y `R`, lo que dicen los concursantes. Agrega variantes al final de cada una y vuelve a grabar. Los concursantes usan la misma voz grabada, y la página les cambia el tono (`VOCES` en `juego.js`). `node pruebas/dialogos.js` muestra en texto lo que se dice en una partida.

## Micrófono

En el inicio o en Ajustes, en «Cómo respondes», elige «Con micrófono». Usa el reconocimiento de voz del navegador, que funciona en Chrome y necesita `https` o `localhost`. Chrome puede enviar el audio a Google para convertirlo en texto. Piso Falso no lo guarda. Si el micrófono no está disponible, la partida sigue y marcas tú si acertaste.

## Cambiar preguntas

1. Edita los textos de `fuentes/banco/`:
   - `p1.txt` a `p4.txt` y `p6.txt`: preguntas sueltas, una por línea, con la forma `dificultad;pregunta;respuesta|variante;pista`.
   - `tablas.txt`: una plantilla y muchas palabras (diminutivos, plurales, verbos, capitales, oficios y más).
   - `cuentas.py`: preguntas de cálculo.
   - `e3.txt`, `ad.txt` y `des.txt`: Entre tres, Adivina y letras desordenadas.
   - Agrega lo nuevo al final de `p6.txt`. Así no cambia el orden y cada jugador conserva qué preguntas ya le salieron.
2. Corre `python3 fuentes/banco/build.py`, que además avisa de repetidas y respuestas que se delatan. Si cambias palabras cortas, corre también `gemelas.py`, que busca otras palabras con las mismas letras (necesita el paquete `wspanish`).
3. Corre `python3 fuentes/render.py` para volver a grabar la voz. Necesita `node`, `ffmpeg` y `pico2wave` (paquete `libttspico-utils`).

4. Corre `python3 fuentes/version.py` antes de subir, para que nadie quede con archivos viejos guardados en el navegador.

La música se genera con `python3 fuentes/musica.py` (necesita `numpy` y `ffmpeg`).

## Pruebas

```
cd pruebas && npm install && npm test
```

## Voz

Los clips se generaron con SVOX Pico (licencia Apache 2.0), con el tono modificado. Si el equipo tiene una voz en español, la página usa esa.
