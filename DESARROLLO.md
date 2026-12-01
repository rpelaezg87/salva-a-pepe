# ¡Salvá a Pepe! — notas de desarrollo

## Publicarlo en GitHub Pages
El código ya está en https://github.com/rpelaezg87/salva-a-pepe. Para publicarlo:

1. En el repositorio, andá a **Settings → Pages**.
2. En *Source* elegí **Deploy from a branch**, rama **main** y carpeta **/ (root)**, y guardá.
3. En uno o dos minutos el juego queda en `https://rpelaezg87.github.io/salva-a-pepe/`.

## Actualizar el juego
Subí los archivos cambiados y, en `sw.js`, cambiá `VERSION = 'pepe-v2'` por `'pepe-v3'` (y así cada vez). Los teléfonos reciben la versión nueva la siguiente vez que abran el juego. Si no cambiás la versión, siguen mostrando la vieja.

## Sobre el modo online
El modo online usa PeerJS: conecta los dos teléfonos directamente con WebRTC, y el código de sala sirve para que se encuentren. Usa el servidor público gratuito de PeerJS (0.peerjs.com) y sus servidores de reenvío para redes móviles. No necesita cuentas ni que pagues nada, pero es un servicio comunitario sin garantía. Si algún día deja de responder, se puede usar un servidor propio de PeerJS. Para probar con un servidor propio, agregá `?peer=host:puerto` a la dirección del juego.

Solo funciona en la versión publicada (por ejemplo, GitHub Pages), no abriendo `index.html` como archivo local.

## Agregar o cambiar palabras
`words.json` es una lista de textos con el formato `PALABRA|Categoría|Pista`. La dificultad sale sola según el largo: hasta 5 letras es fácil, de 6 a 8 es media y de 9 en adelante es difícil. Usá mayúsculas, tildes y Ñ, sin espacios. Si agregás una palabra, sumale su cuento en `stories.json` con el formato `"PALABRA": ["cuento", "moraleja"]`. Si no tiene cuento, simplemente no se muestra.

## Cómo está organizado el código (para sumar modos)
Todo está en `index.html`, en cinco bloques:
1. **Datos**: niveles, tiempos y frases de Pepe.
2. **Servicios**: guardado local, sonido (ZzFX) y banco de palabras.
3. **Motor**: reglas puras del ahorcado, sin pantalla. Lo reutiliza cualquier modo.
4. **Modos**: objetos con `start`, `wordFor`, `timeFor`, `onWin` y `onLose`. Para sumar *Jugador vs jugador* o *Varios vs IA* se agrega otro objeto en `MODES`.
5. **Interfaz**: dibujo a lápiz, teclado, marcador y ventanas de resultado.
