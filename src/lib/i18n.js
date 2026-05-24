// Minimal i18n module: en/es dictionaries, browser detection, localStorage override.
// Applies translations to elements via [data-i18n] (text) and [data-i18n-attr] (attribute map).

const SUPPORTED = ['en', 'es'];
const DEFAULT_LANG = 'en';
const STORAGE_KEY = 'elpx.uiLang';

const dictionaries = {
  en: {
    'meta.title': 'ELPX Generator',
    'meta.description': 'Static .elpx file generator for eXeLearning',
    'header.title': 'ELPX Generator',
    'header.subtitle': 'Generate random .elpx projects from your browser',
    'header.uiLanguage': 'Interface language',

    'stepper.aria': 'Wizard progress',
    'stepper.step1': 'Project',
    'stepper.step2': 'Content',

    'step1.title': 'Project data',
    'step1.subtitle': 'Package metadata and export options.',
    'step1.fields.title': 'Title',
    'step1.fields.author': 'Author',
    'step1.fields.language': 'Language',
    'step1.fields.theme': 'Theme',
    'step1.fields.titleDefault': 'Random eXeLearning project',
    'step1.fields.authorDefault': 'ELPX Generator',

    'options.heading': 'Options',
    'options.searchBox': 'Search box',
    'options.searchBox.tip': 'Include a search field in the exported project',
    'options.pagination': 'Pagination',
    'options.pagination.tip': 'Show Previous/Next buttons to navigate between pages',
    'options.pageCounter': 'Counter',
    'options.pageCounter.tip': 'Show the current page number and total',
    'options.exeLink': 'eXe link',
    'options.exeLink.tip': 'Add a link to eXeLearning in the project footer',
    'options.accessibility': 'Accessibility',
    'options.accessibility.tip': 'Include the eXeLearning accessibility bar',
    'options.mathjax': 'MathJax',
    'options.mathjax.tip': 'Load MathJax to render LaTeX formulas',
    'options.footer': 'Footer',
    'options.footer.tip': 'Add a project footer with generator text',
    'options.exportSource': 'Source',
    'options.exportSource.tip': 'Include the project source files inside the package',
    'options.timing': 'Timing',
    'options.timing.tip': 'Add duration and grouping to each iDevice',

    'step2.title': 'Structure and content',
    'step2.subtitle': 'Define pages, blocks, content types and images.',

    'structure.heading': 'Structure',
    'structure.rootPages': 'Root pages',
    'structure.depth': 'Depth',
    'structure.childrenPerPage': 'Children per page',
    'structure.blocksPerPage': 'Blocks per page',
    'structure.idevicesPerBlock': 'iDevices per block',
    'structure.icons': 'Icons',

    'content.heading': 'Content types',
    'content.text': 'Text',
    'content.quote': 'Quote',
    'content.list': 'List',
    'content.table': 'Table',
    'content.image': 'Image',
    'content.mermaid': 'Mermaid',
    'content.latex': 'LaTeX',
    'content.callout': 'Callout',
    'content.trueorfalse': 'T/F',
    'content.multichoice': 'Multiple choice',
    'content.cloze': 'Fill in the blanks',
    'content.flipcards': 'Flashcards',

    'text.base': 'Base text',

    'images.heading': 'Images',
    'images.add': 'Add',
    'images.alt': 'Image',
    'images.remove': 'Remove image',
    'images.error': 'Error',

    'generate.button': 'Generate .elpx',
    'generate.progress': 'Generating {pct}%',

    'wizard.prev': 'Previous',
    'wizard.next': 'Next',
    'wizard.step': 'Step {current} of {total}',

    'footer.madeWithBefore': 'Made with ',
    'footer.madeWithMiddle': ' by ',
    'footer.author': 'Área de Tecnología Educativa',
    'footer.licenseLink': 'AGPL-3.0',
    'footer.sourceCode': 'Source Code',

    'status.generated.title': 'File generated',
    'status.generated.description': '{filename} ready to download.',

    'github.fork': 'Fork me on GitHub',

    'experimental.warning': 'Notice: this feature is in experimental phase. Generated files may contain errors, so reviewing them before use is recommended.',
    'experimental.dismiss': 'Dismiss warning',
  },
  es: {
    'meta.title': 'Generador ELPX',
    'meta.description': 'Generador estático de archivos .elpx para eXeLearning',
    'header.title': 'Generador ELPX',
    'header.subtitle': 'Genera proyectos .elpx aleatorios desde el navegador',
    'header.uiLanguage': 'Idioma de la interfaz',

    'stepper.aria': 'Progreso del asistente',
    'stepper.step1': 'Proyecto',
    'stepper.step2': 'Contenido',

    'step1.title': 'Datos del proyecto',
    'step1.subtitle': 'Metadatos y opciones de exportación del paquete.',
    'step1.fields.title': 'Título',
    'step1.fields.author': 'Autor',
    'step1.fields.language': 'Idioma',
    'step1.fields.theme': 'Tema',
    'step1.fields.titleDefault': 'Proyecto eXeLearning aleatorio',
    'step1.fields.authorDefault': 'Generador ELPX',

    'options.heading': 'Opciones',
    'options.searchBox': 'Buscador',
    'options.searchBox.tip': 'Incluye un campo de búsqueda en el proyecto exportado',
    'options.pagination': 'Paginación',
    'options.pagination.tip': 'Muestra botones Anterior/Siguiente para navegar entre páginas',
    'options.pageCounter': 'Contador',
    'options.pageCounter.tip': 'Muestra el número de página actual y el total',
    'options.exeLink': 'Enlace eXe',
    'options.exeLink.tip': 'Añade un enlace a eXeLearning en el pie del proyecto',
    'options.accessibility': 'Accesibilidad',
    'options.accessibility.tip': 'Incluye la barra de accesibilidad de eXeLearning',
    'options.mathjax': 'MathJax',
    'options.mathjax.tip': 'Carga MathJax para renderizar fórmulas LaTeX',
    'options.footer': 'Pie',
    'options.footer.tip': 'Añade un pie de página al proyecto con texto del generador',
    'options.exportSource': 'Fuente',
    'options.exportSource.tip': 'Incluye los archivos fuente del proyecto dentro del paquete',
    'options.timing': 'Tiempos',
    'options.timing.tip': 'Añade duración y agrupamiento a cada iDevice',

    'step2.title': 'Estructura y contenido',
    'step2.subtitle': 'Define páginas, bloques, tipos de contenido e imágenes.',

    'structure.heading': 'Estructura',
    'structure.rootPages': 'Páginas raíz',
    'structure.depth': 'Profundidad',
    'structure.childrenPerPage': 'Hijos por página',
    'structure.blocksPerPage': 'Bloques por página',
    'structure.idevicesPerBlock': 'iDevices por bloque',
    'structure.icons': 'Iconos',

    'content.heading': 'Tipos de contenido',
    'content.text': 'Texto',
    'content.quote': 'Cita',
    'content.list': 'Lista',
    'content.table': 'Tabla',
    'content.image': 'Imagen',
    'content.mermaid': 'Mermaid',
    'content.latex': 'LaTeX',
    'content.callout': 'Aviso',
    'content.trueorfalse': 'V/F',
    'content.multichoice': 'Opción múltiple',
    'content.cloze': 'Rellenar huecos',
    'content.flipcards': 'Tarjetas',

    'text.base': 'Texto base',

    'images.heading': 'Imágenes',
    'images.add': 'Agregar',
    'images.alt': 'Imagen',
    'images.remove': 'Quitar imagen',
    'images.error': 'Error',

    'generate.button': 'Generar .elpx',
    'generate.progress': 'Generando {pct}%',

    'wizard.prev': 'Anterior',
    'wizard.next': 'Siguiente',
    'wizard.step': 'Paso {current} de {total}',

    'footer.madeWithBefore': 'Hecho con ',
    'footer.madeWithMiddle': ' por ',
    'footer.author': 'Área de Tecnología Educativa',
    'footer.licenseLink': 'AGPL-3.0',
    'footer.sourceCode': 'Código',

    'status.generated.title': 'Archivo generado',
    'status.generated.description': '{filename} listo para descargar.',

    'github.fork': 'Hazme un fork en GitHub',

    'experimental.warning': 'Aviso: esta funcionalidad está en fase experimental. Los archivos generados pueden contener errores, por lo que se recomienda revisarlos antes de utilizarlos.',
    'experimental.dismiss': 'Descartar aviso',
  },
};

let currentLang = DEFAULT_LANG;
const listeners = new Set();

export function detectLang() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && SUPPORTED.includes(stored)) return stored;
  } catch {
    // localStorage unavailable
  }
  const candidates = [];
  if (typeof navigator !== 'undefined') {
    if (Array.isArray(navigator.languages)) candidates.push(...navigator.languages);
    if (navigator.language) candidates.push(navigator.language);
  }
  for (const raw of candidates) {
    if (!raw) continue;
    const base = String(raw).toLowerCase().split('-')[0];
    if (SUPPORTED.includes(base)) return base;
  }
  return DEFAULT_LANG;
}

export function getLang() {
  return currentLang;
}

export function getSupportedLangs() {
  return [...SUPPORTED];
}

export function setLang(lang, { persist = true } = {}) {
  const next = SUPPORTED.includes(lang) ? lang : DEFAULT_LANG;
  currentLang = next;
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = next;
  }
  applyTranslations(document);
  for (const fn of listeners) {
    try { fn(next); } catch { /* ignore */ }
  }
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function format(str, vars) {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (_, key) => (vars[key] != null ? String(vars[key]) : `{${key}}`));
}

export function t(key, vars) {
  const dict = dictionaries[currentLang] || dictionaries[DEFAULT_LANG];
  const fallback = dictionaries[DEFAULT_LANG];
  const value = (dict && dict[key]) || (fallback && fallback[key]) || key;
  return format(value, vars);
}

// Apply translations to all [data-i18n] and [data-i18n-attr] elements under root.
export function applyTranslations(root = document) {
  if (!root) return;
  const scope = root === document ? document : root;
  const textNodes = scope.querySelectorAll('[data-i18n]');
  for (const el of textNodes) {
    const key = el.getAttribute('data-i18n');
    if (!key) continue;
    el.textContent = t(key);
  }
  const attrNodes = scope.querySelectorAll('[data-i18n-attr]');
  for (const el of attrNodes) {
    const spec = el.getAttribute('data-i18n-attr');
    if (!spec) continue;
    // Format: "attr:key,attr2:key2"
    for (const pair of spec.split(',')) {
      const [attr, key] = pair.split(':').map(s => s && s.trim());
      if (!attr || !key) continue;
      el.setAttribute(attr, t(key));
    }
  }
  if (scope === document) {
    const titleEl = document.querySelector('title');
    if (titleEl) titleEl.textContent = t('meta.title');
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', t('meta.description'));
  }
}

// Initialise: pick language and apply. Returns the active lang.
export function initI18n() {
  currentLang = detectLang();
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = currentLang;
  }
  applyTranslations(document);
  return currentLang;
}
