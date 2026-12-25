# Adivina la Canción

Juego de Android para grupos: una voz recita la letra de una canción popular en
español (de los 80 a hoy) y gana quien la adivine primero. Los puntos se llevan
fuera de la app.

- Elige las décadas y la velocidad de la voz.
- Pausa, repite desde el principio, revela la canción o pasa a la siguiente.
- La letra nunca aparece en pantalla.

## Letras

La app solo incluye la lista de canciones. Cada letra se descarga de
[LRCLIB](https://lrclib.net) la primera vez que sale y se guarda en el teléfono;
sin conexión se juega con las ya guardadas. Son letras aportadas por usuarios y
protegidas por derechos de autor: antes de publicar la app haría falta licencia.

Para añadir canciones, agrega líneas `año|artista|título` a
[`canciones.txt`](src/main/assets/canciones.txt).

## Compilar

```bash
./gradlew :cancion:assembleDebug
# APK en cancion/build/outputs/apk/debug/cancion-debug.apk
```

El teléfono (Android 8.0 o superior) necesita una voz en español en los ajustes
de «Texto a voz».
