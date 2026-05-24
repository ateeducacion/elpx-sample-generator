# AGENTS.md - elpx-sample-generator

## Proyecto

Este repositorio genera archivos `.elpx` directamente desde el navegador y publica la web en GitHub Pages.

## Objetivo

- Mantener el frontend simple y estático.
- Generar paquetes `.elpx` importables por eXeLearning **con la forma que
  eXeLearning produce en su propio export** (no inventarlos).
- Evitar dependencias innecesarias.
- Mantener el build reproducible y apto para GitHub Pages.

## Fuentes de verdad

Hay dos:

1. **Documentación del formato `.elpx`** — vive en el repo upstream
   `https://github.com/exelearning/exelearning`, especialmente bajo
   `doc/elpx-format/` (content-xml, ids, assets, idevice patterns,
   catalog, validation).

2. **Esquemas de iDevices** — vienen mirrored del repo hermano
   `https://github.com/ateeducacion/h5p2elpx`, que a su vez espeja los
   legacy handlers oficiales de eXeLearning v4 (`TrueFalseHandler.ts`,
   `MultichoiceHandler.ts`, `FillHandler.ts`). Los writers vivientes
   en `src/lib/idevices/` son copias zero-deps de ese código; ver
   `src/lib/idevices/VENDORED.md` para el commit pinneado y el flujo
   de actualización.

## Cómo obtenemos los assets runtime

`scripts/sync-exelearning.mjs` **descarga** el ZIP oficial de release
`exelearning-static-vX.Y.Z.zip` desde
`https://github.com/exelearning/exelearning/releases`, y desempaqueta los
bundles internos (`idevices.zip`, `libs.zip`, `common.zip`,
`content-css.zip`, `themes/*.zip`) en `assets/exelearning/` con el
layout exacto que un `.elpx` autorizado tiene en su raíz:

```
assets/exelearning/
  idevices/<type>/...     ← desde bundles/idevices.zip
  libs/...                ← desde bundles/libs.zip
  html/<common-js>/...    ← desde bundles/common.zip
  content/css/...         ← desde bundles/content-css.zip
  themes/<name>/...       ← desde bundles/themes/<name>.zip (6 temas: base, flux, neo, nova, universal, zen)
  content.dtd             ← desde el source tree (no va en el bundle)
  manifest.json
  catalog.json
```

El ZIP de release se cachea bajo `.cache/exelearning-static/` para
ahorrar reruns. Pinea otra versión con
`EXELEARNING_TAG=v4.1.0 make download`.

## Reglas

- Usa ASCII salvo que un archivo ya use Unicode o el idioma lo requiera.
- Prefiere HTML, CSS y JavaScript sin framework si no aporta valor claro.
- Usa `apply_patch` para cambios manuales.
- No borres trabajo existente que no sea tuyo.
- Evita dependencias externas si la misma funcionalidad se puede implementar de forma local.
- Usa `bun` para instalar dependencias y ejecutar scripts cuando el flujo de trabajo lo pida.
- **No inventes payloads de iDevice.** Usa siempre los writers vivientes
  en `src/lib/idevices/`. Si necesitas un tipo nuevo, mírrolo desde
  h5p2elpx (`packages/core/src/exe/idevices/<X>.ts`) y registra el
  cambio en `VENDORED.md`.

## Flujo de trabajo

- `make deps` instala dependencias con `bun`.
- `make download` descarga la release estática y unpacka los bundles.
- `make up` sirve la app localmente con `bun`.
- `make build` sincroniza assets y publica el sitio en `dist/`.
- El workflow de GitHub Pages publica `dist/` con `make build`.

## Contrato del generador

- La descarga se produce en el navegador, sin servidor.
- El ZIP debe contener `content.xml`, `content.dtd`, `index.html`,
  `screenshot.png` y los runtimes (`libs/`, `idevices/<types-used>/*`,
  `theme/`, `html/`) necesarios.
- Los recursos de imagen se incrustan dentro del ZIP y no se enlazan
  como URLs remotas.
- La URL debe poder reconstruir el mismo estado mediante parámetros o
  `config=`.
- Los temas y iDevices del paquete proceden del material sincronizado
  desde `assets/exelearning/`. Si la carpeta no existe, el generador
  cae a fallbacks locales (visualmente correctos pero no idénticos).

## Criterios de calidad

- `content.xml` debe ser válido y escapar correctamente HTML/XML.
- `<userPreferences>.theme` y `<odeProperty>pp_theme</odeProperty>`
  deben coincidir con los ficheros que se shipean en `theme/`.
- Los nombres de archivos y rutas dentro del ZIP deben usar `/`.
- Cada `<odeIdeviceTypeName>` debe ser un typeName real eXeLearning
  (`text`, `trueorfalse`, `form`, `flipcards`, etc. — ver
  `doc/elpx-format/idevices/catalog.md` upstream).
- Si una imagen remota falla, se usa un placeholder local.
