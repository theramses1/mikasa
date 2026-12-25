# 100 Sinaloenses Dijeron

Juego de fiesta para dos equipos, al estilo de "100 mexicanos dijeron", con
preguntas del norte de Sinaloa y de Nochebuena. Funciona sin internet.

- `src/main/assets/www/preguntas.js`: banco de preguntas (los puntos son estimados, no de una encuesta real).
- `src/main/assets/www/juego.js`: reglas, tablero, duelo, robo y dinero rápido.
- `MainActivity.java`: solo muestra esa página en un WebView.

## Compilar

```bash
./gradlew :cien:assembleDebug   # con el SDK de Android
./cien/compilar.sh              # solo con paquetes de Ubuntu (ver el script)
```

`debug.keystore` es una llave de pruebas con contraseña pública, para que las
versiones nuevas se instalen encima sin borrar las preguntas guardadas. No la
uses para publicar en Play Store.

La fuente Lilita One usa la licencia SIL OFL (`lilita-LICENSE.txt`).
