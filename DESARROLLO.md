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
4. **Modos**: objetos con `start`, `wordFor`, `timeFor`, `onWin` y `onLose`. Para sumar *Jugador vs jugador* o *Varios vs IA* se agrega otro objeto en `MODES`.
5. **Interfaz**: dibujo a lápiz, teclado, marcador y ventanas de resultado.
