# YouTube ReVanced 20.40.45 (parches 6.2.1): videos que se paran en 1:00

## El problema

- El video se queda cargando justo en el minuto **1:00**. A veces sigue tras un momento y a veces se queda parado.
- También hay una pausa corta cuando el video **cambia de capítulo** en la barra roja.

Es un fallo conocido de la versión 20.40.45 parcheada
([discusión #1481](https://github.com/orgs/ReVanced/discussions/1481),
[discusión #1397](https://github.com/orgs/ReVanced/discussions/1397)).
YouTube deja de enviar el video al primer minuto cuando el "cliente" que ReVanced finge ser
no le convence. El equipo de ReVanced no ha publicado una causa oficial: todo lo de abajo son
soluciones que han funcionado a otros usuarios.

## Solución 1 (la más eficaz): cambiar el cliente falso a Android VR

1. Abre YouTube → tu foto de perfil → **Ajustes** → **ReVanced** → **Misceláneo** (Miscellaneous).
2. Abre **Spoof video streams** (falsificar flujos de video) y **actívalo**.
   - Si ya estaba activado, desactívalo y vuelve a activarlo.
3. En **Default client** (cliente por defecto) elige **Android VR**.
4. **Cierra la app del todo** (deslízala fuera de recientes) y vuelve a abrirla.

Si sigue fallando, prueba en el mismo menú con otro cliente, reiniciando la app cada vez:
- **Android Studio**: envía el video en VP9 en lugar de AV1, y según un usuario así evita el corte.
- **visionOS**.

## Solución 2: revisar la red

- Si usas **VPN**, apágala o no cambies de país con la app abierta. Cambiar de país provoca el corte en 1:00.
- **DNS privado**: en Ajustes de Android → Redes → **DNS privado**, ponlo en *Automático* o *Desactivado*.
- A varios usuarios les funcionó la app **1.1.1.1 (Cloudflare WARP)**.

## Solución 3: borrar los datos de la app (sin perder tus ajustes)

1. Ajustes → ReVanced → **Importar/Exportar** → exporta tus ajustes y copia el texto.
2. Ajustes de Android → Apps → YouTube ReVanced → Almacenamiento → **Borrar caché** y **Borrar datos**.
3. Abre la app, importa tus ajustes y repite la **Solución 1**.

## Solución 4 (la más fiable): volver a parchear la versión recomendada

La 20.40.45 está *soportada*, pero la versión **recomendada** por ReVanced es la **20.37.48**,
y con ella a varios usuarios se les quitó el corte. Hazlo con **ReVanced Manager** (la app oficial):

1. Exporta tus ajustes de ReVanced (paso 1 de la Solución 3).
2. Instala/actualiza **ReVanced Manager** desde <https://revanced.app> (es el único sitio oficial).
3. En Manager, actualiza los parches a la **última versión** (Ajustes → buscar actualizaciones).
4. Pulsa **Parchear** → YouTube. Manager te dice qué versión de YouTube recomienda.
   Descarga **ese APK exacto** (formato *APK*, no *bundle*, arquitectura de tu móvil) desde APKMirror.
5. Deja seleccionados los parches por defecto. Ahí van ya los anuncios, SponsorBlock, el
   reproductor en segundo plano y **Spoof video streams**. Después pulsa Parchear → Instalar.
6. Si Android no deja instalarla encima, desinstala antes la versión vieja (por eso exportaste los ajustes).
7. Importa tus ajustes y aplica la **Solución 1** (Android VR).

## Actualización (diciembre 2026): pausas al azar y al adelantar el video

Si antes funcionaba con Android VR y ahora el video se pausa en sitios al azar o al adelantar mucho,
lo más probable es que YouTube haya vuelto a cambiar algo y **Android VR haya dejado de ir bien**.
En diciembre de 2026 un usuario probó todos los clientes con los parches 6.2.1
([discusión #1502](https://github.com/orgs/ReVanced/discussions/1502)): Android VR, visionOS y
Android Reel con sesión iniciada se paraban, y **Android Studio** y **Android Reel sin sesión** no.

Al adelantar, la app tiene que pedir a YouTube un trozo nuevo del video. Si el cliente falso ya
no funciona bien, esa petición tarda o falla, y por eso se nota más al saltar lejos.

Qué hacer, en este orden:

1. Ajustes → ReVanced → Misceláneo → Spoof video streams → **Default client: Android Studio**.
   Cierra la app del todo y ábrela de nuevo.
   - Con este cliente pierdes el menú de pista de audio, el volumen estable, el AV1 y el modo VR 360°.
2. Si sigue fallando, prueba **Android Reel** y, en las opciones de ese cliente, desactiva usar tu cuenta (sin sesión).
3. Fija la **calidad** en un valor concreto (por ejemplo 720p o 1080p) en lugar de "Auto".
4. Exporta tus ajustes, **borra los datos** de la app, impórtalos y vuelve al paso 1.
5. En ReVanced Manager, busca **parches más nuevos que la 6.2.1** y vuelve a parchear. Cambiar de
   cliente es un parche temporal: la solución de verdad llega con una actualización de los parches.

### Si ningún cliente funciona (finales de diciembre 2026)

Desde mediados de diciembre hay usuarios a los que **ya no les funciona ningún cliente**: el video
se para hacia el 0:59 y salen errores como "Could not fetch any client streams" o "400 Bad request"
([issue #3467](https://github.com/ReVanced/revanced-manager/issues/3467), abierto y sin respuesta
oficial). Esto no se arregla con ajustes: hay que esperar a que ReVanced publique parches nuevos.

- Revisa en ReVanced Manager cada pocos días si hay parches nuevos y vuelve a parchear en cuanto salgan.
- Mientras tanto, para ver YouTube sin anuncios: **NewPipe** o **Tubular** (desde F-Droid), o el
  navegador **Firefox** con la extensión **uBlock Origin** en youtube.com.

## La pausa al cambiar de capítulo

Nadie lo ha reportado aparte del corte en 1:00. Lo más probable es que tenga **la misma causa**:
el video se descarga por trozos, y si uno de esos trozos falla se nota justo en un salto de capítulo.
Por eso debería desaparecer con las soluciones 1–4. Si sigue pasando:

- Ajustes → ReVanced → **SponsorBlock**: comprueba que no tengas "saltar automáticamente" en
  categorías que coinciden con los capítulos (intro, recordatorio, etc.). Un salto ahí parece una pausa.
- Prueba a fijar una **calidad de video** concreta en lugar de "Auto"
  (Ajustes → ReVanced → Video → Calidad por defecto).
