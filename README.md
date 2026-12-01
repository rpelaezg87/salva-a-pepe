# ¡Salvá a Pepe! — el ahorcado con humor

Juego del ahorcado para el celular. Se instala como app desde el navegador, funciona **sin conexión** y no necesita cuentas ni servidores.

## Qué trae

- **1 jugador**: 494 palabras con categoría y pista graciosa, en tres dificultades. Los niveles son infinitos y el tiempo baja de 90 a 30 segundos. Hay multiplicador por racha, hasta 3 estrellas por nivel y mejor puntaje por nivel.
- **Progreso guardado**: los niveles desbloqueados, las estrellas y los puntos se guardan en el teléfono después de cada nivel y siguen ahí aunque cierres la app. Perder no borra nada: reintentás o volvés al mapa. Desde el mapa podés tocar cualquier nivel ganado para repetirlo y mejorar tu marca.
- **Un cuento por palabra**: al adivinar, aparece un cuento corto con humor y una moraleja que usa esa palabra (494 cuentos en `stories.json`). Se puede saltar o desactivar.
- **Jugador vs jugador (duelo de monedas)**: en el mismo teléfono, de 1 a 3 rondas.
  - Cada jugador arranca con 25 monedas, más lo que tenga ahorrado.
  - Elegís y pagás la bolsa de palabras de tu rival: fácil 2, media 4, difícil 6.
  - El que adivina compra su tiempo: 1 moneda cada 5 s. La pista cuesta 3.
  - Sin errores sumás todos los puntos de la bolsa (120/180/300) y cada error resta. Si falla, el que eligió la bolsa gana la mitad.
  - Gana quien suma más y guarda sus monedas sobrantes para la próxima batalla.
  - **Online**: uno toca "Online: crear sala" y le pasa el código de 4 letras al otro, que entra con "Online: unirme". Cada uno juega en su teléfono. Mientras uno adivina, el otro lo mira en vivo. Cada teléfono guarda sus propios ahorros.
- **Desafío del día**: la misma palabra para todos, cambia a medianoche. Tiene un botón para copiar el resultado y compartirlo.
- **Pepe dibujado a lápiz**: cada error dibuja una parte del cuerpo, con raspado de lápiz, y Pepe cambia de cara a medida que se complica.
- **Mapa de niveles**: después de cada victoria, Pepe camina por el mapa hasta el nivel siguiente. Hay cinco zonas: Pradera, Bosque, Montañas, Volcán y Espacio.
- **Música original**: el mapa tiene su tema, y cada zona tiene uno propio mientras jugás:
  - Pradera: marimba y ukelele.
  - Bosque: flauta y pizzicato.
  - Montañas: marcha con metales.
  - Volcán: bajo galopante y batería.
  - Espacio: arpegios y campanas con eco.
  La música siempre suena a su velocidad natural, para acompañar sin estresar. Se puede apagar con el botón de la nota musical en el mapa.
- **Sonidos de error variados**: 8 sonidos distintos que nunca se repiten dos veces seguidas y suenan más urgentes a medida que fallás. El fallo final es un trombón triste inconfundible.
- Sonidos, vibración, confeti, modo oscuro y teclado físico o en pantalla, con Ñ.

## Publicarlo gratis en GitHub Pages (unos 5 minutos)

1. Creá una cuenta en https://github.com (si no tenés).
2. Tocá **New repository**, ponele de nombre `salva-a-pepe`, elegí **Public** y creálo.
3. En el repositorio, tocá **Add file → Upload files** y arrastrá **todo el contenido** de esta carpeta: `index.html`, `words.json`, `stories.json`, `sw.js`, `manifest.webmanifest`, `confetti.browser.js` y las carpetas `icons`, `sounds` y `vendor`. Después tocá **Commit changes**.
4. Andá a **Settings → Pages**. En *Source* elegí **Deploy from a branch**, rama **main** y carpeta **/ (root)**, y guardá.
5. En uno o dos minutos el juego queda en `https://TU-USUARIO.github.io/salva-a-pepe/`.

### Instalarlo en el teléfono
- **Android (Chrome)**: abrí el enlace y tocá el botón **Instalar en mi teléfono**, o usá el menú ⋮ → *Instalar app*.
- **iPhone (Safari)**: abrí el enlace, tocá **Compartir** y después **Agregar a inicio**.

Después de abrirlo una vez, funciona sin internet.

## Actualizar el juego
Subí los archivos cambiados y, en `sw.js`, cambiá `VERSION = 'pepe-v2'` por `'pepe-v3'` (y así cada vez). Los teléfonos reciben la versión nueva la siguiente vez que abran el juego.

## Sobre el modo online
El modo online usa PeerJS: conecta los dos teléfonos directamente con WebRTC, y el código de sala sirve para que se encuentren. Usa el servidor público gratuito de PeerJS (0.peerjs.com) y sus servidores de reenvío para redes móviles. No necesita cuentas ni que pagues nada, pero es un servicio comunitario sin garantía. Si algún día deja de responder, se puede usar un servidor propio de PeerJS. Para probar con un servidor propio, agregá `?peer=host:puerto` a la dirección del juego.
Solo funciona en la versión publicada (por ejemplo, GitHub Pages). En la vista previa de Claude aparece un aviso.

## Sobre el progreso guardado
El progreso queda guardado en el navegador o en la app instalada de cada teléfono. Se pierde solo si la persona borra los datos del navegador o desinstala la app. En iPhone, la app instalada y Safari guardan el progreso por separado.

## Agregar o cambiar palabras
`words.json` es una lista de textos con el formato `PALABRA|Categoría|Pista`. La dificultad sale sola según el largo: hasta 5 letras es fácil, de 6 a 8 es media y de 9 en adelante es difícil. Usá mayúsculas, tildes y Ñ, sin espacios. Si agregás una palabra, sumale su cuento en `stories.json` con el formato `"PALABRA": ["cuento", "moraleja"]`. Si no tiene cuento, simplemente no se muestra.

## Cómo está organizado el código (para sumar modos)
Todo está en `index.html`, en cinco bloques:
1. **Datos**: niveles, tiempos y frases de Pepe.
2. **Servicios**: guardado local, sonido (ZzFX) y banco de palabras.
3. **Motor**: reglas puras del ahorcado, sin pantalla. Lo reutiliza cualquier modo.
4. **Modos**: objetos con `start`, `wordFor`, `timeFor`, `onWin` y `onLose`. Para sumar *Jugador vs jugador* o *Varios vs IA* se agrega otro objeto en `MODES`.
5. **Interfaz**: dibujo a lápiz, teclado, marcador y ventanas de resultado.

## Créditos y licencias de terceros
- **canvas-confetti** v1.9.3 — © Kiril Vatev, licencia ISC — https://github.com/catdad/canvas-confetti (archivo `confetti.browser.js`).
- **ZzFX Micro** v1.4.0 — © 2019 Frank Force, licencia MIT — https://github.com/KilledByAPixel/ZzFX (incluido dentro de `index.html`).
- **Interface Sounds** de Kenney (www.kenney.nl) — CC0 (dominio público). Incluye `sounds/error_*.mp3`, `sounds/scratch_*.mp3` y `sounds/drop.mp3`, convertidos a MP3. Ver `sounds/LICENSE-kenney.txt`.
- `sounds/pepe_final.mp3` (trombón triste) `sounds/map_theme.mp3` (música del mapa) y `sounds/zone_*.mp3` (música de cada zona): compuestos y sintetizados especialmente para este juego, liberados como CC0.
- **PeerJS** v1.5.5 — licencia MIT — https://github.com/peers/peerjs (archivo `vendor/peerjs.min.js`).
- Tipografías **Baloo 2** y **Nunito** desde Google Fonts (SIL Open Font License).
