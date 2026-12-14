# ¡Salvá a Pepe! — notas de desarrollo

## Publicarlo en GitHub Pages
El código ya está en https://github.com/rpelaezg87/salva-a-pepe. Para publicarlo:

1. En el repositorio, andá a **Settings → Pages**.
2. En *Source* elegí **Deploy from a branch**, rama **main** y carpeta **/ (root)**, y guardá.
3. En uno o dos minutos el juego queda en `https://rpelaezg87.github.io/salva-a-pepe/`.

## Actualizar el juego
Subí los archivos cambiados y, en `sw.js`, subí en uno el número de `VERSION` (hoy va por `'pepe-v27'`, la próxima sería `'pepe-v28'`). El juego busca primero en internet el código y los textos, así que los teléfonos con conexión ven la versión nueva enseguida; cambiar la versión hace que también se renueve la copia guardada para jugar sin conexión.

## Sobre el modo online
El modo online usa PeerJS: conecta los dos teléfonos directamente con WebRTC, y el código de sala sirve para que se encuentren. Usa el servidor público gratuito de PeerJS (0.peerjs.com) y sus servidores de reenvío para redes móviles. No necesita cuentas ni que pagues nada, pero es un servicio comunitario sin garantía. Si algún día deja de responder, se puede usar un servidor propio de PeerJS. Para probar con un servidor propio, agregá `?peer=host:puerto` a la dirección del juego.

Solo funciona en la versión publicada (por ejemplo, GitHub Pages), no abriendo `index.html` como archivo local.

## CrazyGames
El juego está preparado para publicarse en CrazyGames con su SDK v3 (documentación: https://docs.crazygames.com/sdk/intro/). Todo el código está en el objeto `CG`, al principio del script de `index.html`.

**Cuándo se carga.** El SDK (`https://sdk.crazygames.com/crazygames-sdk-v3.js`) se descarga solo si el juego corre dentro de un marco (iframe) o en un dominio de CrazyGames. Abierto directamente, como en GitHub Pages, no se descarga nada. Si se carga en otro sitio que no es CrazyGames, el SDK informa el entorno `disabled` y el juego deja de usarlo: fuera de CrazyGames sus funciones dan error, por eso todas las llamadas están protegidas y no cortan el juego si algo falla.

**Qué le avisa el juego a la plataforma.**
- `gameplayStart()` cuando empieza una ronda (en `nextRound`), en cualquier modo.
- `gameplayStop()` cuando termina la ronda (en `end`) y cada vez que se sale de la pantalla de juego (en `screen`). CrazyGames pide no llamarlo cuando el jugador cambia de pestaña; eso lo manejan ellos.
- `happytime()` solo al llegar a una zona nueva del mapa después de ganar. Lo piden usar con moderación.
- **Silencio**: si la plataforma pide silencio (`settings.muteAudio`), se apagan los efectos y la música, por encima del ajuste del juego (variable `platMute`). Cuando lo levanta, vuelve la música que estaba sonando.

No se usan anuncios, cuentas ni otras funciones del SDK. Si algún día se agregan anuncios, hay que silenciar el juego mientras se muestran.

**Probarlo en la computadora.** Serví la carpeta con un servidor local y abrí el juego dentro de un iframe desde otra dirección (por ejemplo, una página en `localhost` que muestre `http://127.0.0.1:<puerto>/`). En `localhost` y `127.0.0.1` el SDK funciona en modo `local`: no muestra anuncios y sirve para ver que no haya errores. Para forzar ese modo en otra dirección, agregá `?useLocalSdk=true`.

**Qué subir.** Un ZIP con `index.html`, `i18n.js`, `sw.js`, `manifest.webmanifest`, `confetti.browser.js` y las carpetas `data`, `icons`, `sounds` y `vendor`. No hacen falta `README.md`, `DESARROLLO.md` ni `tools`. Subilo **como archivos, no como iframe**: el progreso se guarda en LocalStorage, y el guardado automático de CrazyGames no funciona con juegos en iframe (en ese caso habría que usar el Data Module del SDK). En el formulario, a "Does your game save progress?" respondé **"Yes, using LocalStorage"**.

**Cosas a tener en cuenta.**
- El modo online usa el servidor público de PeerJS (ver abajo): necesita conexión y depende de un servicio externo.
- Dentro de CrazyGames el botón "Instalar" no aparece; el juego se instala solo desde su propia dirección (GitHub Pages).
- Antes de enviarlo, CrazyGames pide que otra persona lo juegue de principio a fin.

## Idiomas
- Inglés es el idioma por defecto. El español va por país: `es-UY` (Uruguay), `es-AR` (Argentina), `es-MX` (México), `es-ES` (España), `es-VE` (Venezuela), `es-CU` (Cuba) y `es-419` (Latinoamérica neutro).
- Los textos de la interfaz están en `i18n.js`. Hay un diccionario base en voseo (`es`, para Uruguay y Argentina), una capa de cambios en tuteo (`es_tu`, para México, Venezuela, Cuba y Latinoamérica), otra para España (`es_ES`) y detalles propios de Venezuela (`es_VE`) y Cuba (`es_CU`). Para cambiar un texto, buscá su clave en ese archivo.
- La elección se guarda en el teléfono. Para probar un idioma sin tocar nada, agregá `?lang=es-MX` (u otro código) a la dirección.
- El online usa las palabras del idioma de quien crea la sala. Si la palabra tiene Ñ y el rival juega en inglés, a su teclado se le agrega la Ñ.

## Agregar o cambiar palabras
Cada idioma tiene dos archivos en la carpeta `data/`:
- `data/words.<idioma>.json`: una lista de textos con el formato `PALABRA|Categoría|Pista`.
- `data/stories.<idioma>.json`: los cuentos, con el formato `"PALABRA": ["cuento", "moraleja"]`.

La dificultad es el cuarto dato de cada línea (`PALABRA|Categoría|Pista|0`, `1` o `2`) y la calcula `tools/dificultad.py`: simula jugadores y mide cuántos errores cuesta cada palabra (las cortas o con letras raras son las más difíciles). **Después de agregar o cambiar palabras, corré `python3 tools/dificultad.py`.** Si una línea no tiene ese dato, el juego usa el largo (hasta 5 letras fácil, de 6 a 8 media, 9 o más difícil). En español usá mayúsculas, tildes y Ñ; en inglés, solo A–Z. Sin espacios. El cuento tiene que incluir la palabra, porque el juego la resalta. Si una palabra no tiene cuento, simplemente no se muestra.

Si agregás un archivo de datos nuevo, sumalo también a la lista `APP` de `sw.js` para que funcione sin conexión.

## Cómo está organizado el código (para sumar modos)
Todo está en `index.html`, en cinco bloques:
1. **Datos**: niveles, tiempos y frases de Pepe.
2. **Servicios**: guardado local, sonido (ZzFX) y banco de palabras.
3. **Motor**: reglas puras del ahorcado, sin pantalla. Lo reutiliza cualquier modo.
4. **Modos**: objetos con `start`, `wordFor`, `timeFor`, `onWin` y `onLose` (1 jugador, desafío del día y duelo). Para sumar un modo nuevo se agrega otro objeto en `MODES`.
5. **Interfaz**: dibujo a lápiz, teclado, marcador, ventanas de resultado, vidas (`Lives`: 3, una nueva cada 5 minutos), el mapa por páginas (`drawPage` y `mapRun`, con las uniones entre zonas) y el duelo (`Duel`).

## Navidad
La temporada va del 1 de diciembre al 6 de enero (variable `XMAS`, en el `<head>` de `index.html`). En esas fechas Pepe usa gorrito en el mapa, aparecen los adornos y la pestaña del navegador muestra el ícono navideño. Para probarlo fuera de fecha, agregá `?xmas=1` a la dirección (`?xmas=0` lo apaga).

El ícono de la app instalada sale de `manifest.webmanifest`, que no puede cambiar solo por fecha. En diciembre apuntá sus íconos a `icons/navidad/`; después del 6 de enero volvé a poner `icons/` y subí la `VERSION` de `sw.js`.
