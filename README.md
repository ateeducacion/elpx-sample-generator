# Generador ELPX

Genera proyectos `.elpx` aleatorios para [eXeLearning](https://exelearning.net/)
directamente desde el navegador, sin servidor. Los paquetes salen con la
forma exacta que produce eXeLearning v4: estructura ODE 2.0 correcta,
IDs `YYYYMMDDHHmmss+6`, CDATA siempre envuelto, runtimes oficiales de
iDevices y temas extraidos del release estatico oficial.

## Que hace

- Wizard de 2 pasos: metadatos del proyecto + estructura de contenido.
- Selector visual de tema entre los 6 oficiales: `base`, `flux`, `neo`,
  `nova`, `universal`, `zen`. El nombre se propaga a
  `<userPreferences>.theme` y a `pp_theme` para que eXe lo cargue al
  reimportar.
- Sliders para paginas, profundidad, bloques e iDevices por bloque.
- Galeria de imagenes con thumbnails desde Picsum (los bytes se
  incrustan en el ZIP, no se enlazan).
- Tipos de contenido soportados:
  - **Estaticos** (texto enriquecido): `text`, `quote`, `list`, `table`,
    `image`, `mermaid`, `latex`, `callout`. Todos se emiten como
    iDevices `text` reales (wrapper `exe-text-template`).
  - **Interactivos** (iDevices reales eXeLearning): `trueorfalse`,
    `multichoice` → `form` selection, `cloze` → `form` fill,
    `flipcards` → `flipcards` Pattern 2 (JSON URI-encoded en
    `<div class="flipcards-DataGame js-hidden">`).
- Renderizado de Mermaid + MathJax en las paginas generadas (via CDN
  en tiempo de visualizacion). Al reimportar el `.elpx` en eXe, su
  propia integracion de MathJax toma el relevo si `pp_addMathJax`
  esta activo.
- El primer iDevice de cada bloque coincide con el tipo del bloque,
  asi un bloque llamado "Mermaid 1" siempre contiene un diagrama
  Mermaid y "LaTeX 1" siempre contiene una formula.
- Descarga del `.elpx` instante.
- Publicacion automatica en GitHub Pages.

## De donde salen los assets

Los runtimes (`libs/`, `idevices/<type>/*`, `themes/<name>/*`,
`content/css/*`, `html/*`, `content.dtd`) **no se generan**: el script
`scripts/sync-exelearning.mjs` descarga el ZIP oficial de release
`exelearning-static-vX.Y.Z.zip` desde
`https://github.com/exelearning/exelearning/releases` y desempaqueta
sus bundles internos en `assets/exelearning/` con el layout que
espera un `.elpx` autorizado.

Los esquemas de los iDevices interactivos (`trueorfalse`, `form`,
`flipcards`) son copias vendoreadas zero-deps del repo hermano
`https://github.com/ateeducacion/h5p2elpx`, que a su vez espeja los
legacy handlers oficiales de eXeLearning v4. Ver
`src/lib/idevices/VENDORED.md`.

## Uso local

```bash
make deps        # instala dependencias con bun
make download    # descarga exelearning-static-v4.0.0.zip y unpacka
make up          # sirve la app en localhost
```

Pinea otra release con `EXELEARNING_TAG=v4.1.0 make download`.

Abre el navegador, ajusta los campos del wizard y pulsa **Generar
.elpx**.

## Build

```bash
make build
```

Sincroniza assets, copia la app a `dist/` y deja el sitio listo para
GitHub Pages.

## Estructura del proyecto

```
index.html                       # UI del wizard
src/main.js                      # logica de UI, wizard, galeria
src/lib/generator.js             # arbol de paginas/bloques, render HTML, despacho a iDevices
src/lib/xml.js                   # content.xml (ODE 2.0) y escapado XML
src/lib/zip.js                   # creador de ZIP (fflate)
src/lib/ids.js                   # newOdeId() formato eXeLearning v4
src/lib/idevices/                # writers de iDevices reales (vendoreados)
  ├── text.js
  ├── trueorfalse.js
  ├── form.js
  ├── flipcards.js
  ├── unsupported.js
  ├── i18n/trueorfalse-en.js
  └── VENDORED.md                # commit pinneado + bump procedure
src/lib/params.js                # config por defecto + URL params
src/styles.css                   # estilos del wizard
scripts/sync-exelearning.mjs     # descarga el bundle estatico oficial
scripts/build.mjs                # build de produccion
scripts/dev-server.mjs           # servidor estatico local
.github/workflows/               # deploy a GitHub Pages
```

## Limitaciones conocidas

- Mermaid y MathJax se cargan via CDN; las paginas necesitan red para
  renderizar diagramas y formulas. Para visualizacion offline,
  importar el `.elpx` en eXeLearning v4 (que trae su propia
  integracion empaquetada).
- Tipos nuevos de iDevice (crossword, puzzle, interactive-video,
  ...) aun no estan vendoreados. Anadir uno = portar el writer desde
  h5p2elpx + actualizar `VENDORED.md`.

## Licencia

Made with love by Area de Tecnologia Educativa.
