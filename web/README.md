# Consola de bolsillo

Reproductor de juegos de Game Boy Advance para el navegador. Abre `index.html`
(no necesita servidor) y elige un archivo `.gba` de tu propio cartucho.

- No incluye ni descarga juegos. El archivo se lee en local y no se sube.
- La partida se guarda en el `localStorage` del navegador.
- Emulador: [gbajs](https://github.com/endrift/gbajs) en `vendor/gbajs`, sin
  modificar, licencia BSD de 2 cláusulas (`COPYING.txt`), con su BIOS libre.
