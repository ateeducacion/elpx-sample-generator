export function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function keyValue(tag, key, value, depth = 0) {
  const indent = '  '.repeat(depth);
  return `${indent}<${tag}>\n${indent}  <key>${escapeXml(key)}</key>\n${indent}  <value>${escapeXml(value)}</value>\n${indent}</${tag}>`;
}

function makeHtmlView(html, jsonProperties) {
  return [
    `          <htmlView><![CDATA[${html}]]></htmlView>`,
    `          <jsonProperties><![CDATA[${JSON.stringify(jsonProperties || {})}]]></jsonProperties>`,
  ].join('\n');
}

export async function buildContentXml(config, project, onPageProgress) {
  const meta = project.meta;
  // Stream page XML straight into Uint8Array chunks: with very large
  // projects (e.g. depth=4, children=8, blocks=8, components=5) the
  // joined XML string exceeds V8's per-string length cap and throws
  // `RangeError: Invalid string length`. A Uint8Array has no such cap.
  const encoder = new TextEncoder();
  const chunks = [];
  let totalLen = 0;
  const pushStr = (s) => {
    const u8 = encoder.encode(s);
    chunks.push(u8);
    totalLen += u8.length;
  };

  const header = [];
  header.push('<?xml version="1.0" encoding="UTF-8"?>');
  header.push('<!DOCTYPE ode SYSTEM "content.dtd">');
  header.push('<ode xmlns="http://www.intef.es/xsd/ode" version="2.0">');
  header.push('  <userPreferences>');
  header.push(keyValue('userPreference', 'theme', meta.theme, 2));
  header.push('  </userPreferences>');
  // odeResources — v4 emits exactly three entries, in this order, via
  // generateOdeResourcesXml() (OdeXmlGenerator.ts:97). The legacy keys
  // odeVersionName, isDownload, and the misspelling eXeVersion are accepted
  // by the importer for backward compatibility but are no longer produced.
  header.push('  <odeResources>');
  header.push(keyValue('odeResource', 'odeId', project.odeId, 2));
  header.push(keyValue('odeResource', 'odeVersionId', project.odeVersionId, 2));
  header.push(keyValue('odeResource', 'exe_version', '3.0', 2));
  header.push('  </odeResources>');
  // odeProperties — keys come from metadata-properties.ts. License lives
  // under pp_license (not the bare "license" used by v3 fixtures).
  header.push('  <odeProperties>');
  header.push(keyValue('odeProperty', 'pp_title', meta.title, 2));
  header.push(keyValue('odeProperty', 'pp_subtitle', meta.subtitle || '', 2));
  header.push(keyValue('odeProperty', 'pp_lang', meta.language, 2));
  header.push(keyValue('odeProperty', 'pp_author', meta.author, 2));
  header.push(keyValue('odeProperty', 'pp_license', meta.license || 'creative commons: attribution - share alike 4.0', 2));
  header.push(keyValue('odeProperty', 'pp_description', meta.description || '', 2));
  header.push(keyValue('odeProperty', 'exportSource', String(meta.exportSource), 2));
  header.push(keyValue('odeProperty', 'pp_addExeLink', String(meta.exeLink), 2));
  header.push(keyValue('odeProperty', 'pp_addPagination', String(meta.pagination), 2));
  header.push(keyValue('odeProperty', 'pp_addSearchBox', String(meta.searchBox), 2));
  header.push(keyValue('odeProperty', 'pp_addAccessibilityToolbar', String(meta.accessibility), 2));
  header.push(keyValue('odeProperty', 'pp_addMathJax', String(meta.mathjax), 2));
  // pp_theme must mirror <userPreferences>.theme — eXeLearning reads
  // both on import and uses pp_theme as the runtime hint. If they
  // disagree, eXe loads a theme whose files we didn't ship.
  header.push(keyValue('odeProperty', 'pp_theme', meta.theme, 2));
  header.push(keyValue('odeProperty', 'pp_globalFont', 'default', 2));
  header.push(keyValue('odeProperty', 'pp_extraHeadContent', meta.extraHeadContent, 2));
  header.push(keyValue('odeProperty', 'footer', meta.footerHtml || '', 2));
  header.push('  </odeProperties>');
  header.push('  <odeNavStructures>');
  pushStr(`${header.join('\n')}\n`);

  const total = project.pages.length;
  for (let i = 0; i < total; i++) {
    pushStr(`${generatePageXml(project.pages[i], 2)}\n`);
    if (onPageProgress && (i % 32 === 0 || i === total - 1)) {
      // Yield to the event loop so the UI (button progress) can repaint.
      await onPageProgress(i + 1, total);
    }
  }

  pushStr('  </odeNavStructures>\n</ode>\n');

  const out = new Uint8Array(totalLen);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.length;
  }
  return out;
}

function generatePageXml(page, depth = 0) {
  const indent = '  '.repeat(depth);
  const childIndent = '  '.repeat(depth + 1);
  const grandChildIndent = '  '.repeat(depth + 2);
  const lines = [];

  lines.push(`${indent}<odeNavStructure>`);
  lines.push(`${childIndent}<odePageId>${escapeXml(page.id)}</odePageId>`);
  lines.push(`${childIndent}<odeParentPageId>${escapeXml(page.parentId || '')}</odeParentPageId>`);
  lines.push(`${childIndent}<pageName>${escapeXml(page.title)}</pageName>`);
  lines.push(`${childIndent}<odeNavStructureOrder>${page.order}</odeNavStructureOrder>`);
  lines.push(`${childIndent}<odeNavStructureProperties>`);
  lines.push(keyValue('odeNavStructureProperty', 'titlePage', page.title, depth + 2));
  lines.push(keyValue('odeNavStructureProperty', 'hidePageTitle', 'false', depth + 2));
  lines.push(keyValue('odeNavStructureProperty', 'editableInPage', 'false', depth + 2));
  lines.push(keyValue('odeNavStructureProperty', 'visibility', 'true', depth + 2));
  lines.push(keyValue('odeNavStructureProperty', 'highlight', 'false', depth + 2));
  lines.push(keyValue('odeNavStructureProperty', 'description', page.description || '', depth + 2));
  lines.push(`${childIndent}</odeNavStructureProperties>`);
  lines.push(`${childIndent}<odePagStructures>`);

  for (const block of page.blocks) {
    lines.push(`${grandChildIndent}<odePagStructure>`);
    lines.push(`${grandChildIndent}  <odePageId>${escapeXml(page.id)}</odePageId>`);
    lines.push(`${grandChildIndent}  <odeBlockId>${escapeXml(block.id)}</odeBlockId>`);
    lines.push(`${grandChildIndent}  <blockName>${escapeXml(block.name)}</blockName>`);
    lines.push(`${grandChildIndent}  <iconName>${escapeXml(block.iconName || '')}</iconName>`);
    lines.push(`${grandChildIndent}  <odePagStructureOrder>${block.order}</odePagStructureOrder>`);
    // Block-level properties — match the keys emitted by the v4 generator
    // (OdeXmlGenerator.ts:213): visibility, teacherOnly, allowToggle,
    // minimized, cssClass. The legacy "identifier" key is no longer emitted.
    lines.push(`${grandChildIndent}  <odePagStructureProperties>`);
    lines.push(keyValue('odePagStructureProperty', 'visibility', 'true', depth + 3));
    lines.push(keyValue('odePagStructureProperty', 'teacherOnly', 'false', depth + 3));
    lines.push(keyValue('odePagStructureProperty', 'allowToggle', 'true', depth + 3));
    lines.push(keyValue('odePagStructureProperty', 'minimized', 'false', depth + 3));
    lines.push(keyValue('odePagStructureProperty', 'cssClass', '', depth + 3));
    lines.push(`${grandChildIndent}  </odePagStructureProperties>`);
    lines.push(`${grandChildIndent}  <odeComponents>`);

    for (const component of block.components) {
      lines.push(`${grandChildIndent}    <odeComponent>`);
      lines.push(`${grandChildIndent}      <odePageId>${escapeXml(page.id)}</odePageId>`);
      lines.push(`${grandChildIndent}      <odeBlockId>${escapeXml(block.id)}</odeBlockId>`);
      lines.push(`${grandChildIndent}      <odeIdeviceId>${escapeXml(component.id)}</odeIdeviceId>`);
      lines.push(`${grandChildIndent}      <odeIdeviceTypeName>${escapeXml(component.type)}</odeIdeviceTypeName>`);
      lines.push(`${grandChildIndent}${makeHtmlView(component.htmlView, component.jsonProperties)}`);
      lines.push(`${grandChildIndent}      <odeComponentsOrder>${component.order}</odeComponentsOrder>`);
      // Component-level properties — match the keys emitted by the v4
      // generator (OdeXmlGenerator.ts:285): visibility, teacherOnly,
      // cssClass. The legacy "identifier" key is no longer emitted.
      lines.push(`${grandChildIndent}      <odeComponentsProperties>`);
      lines.push(keyValue('odeComponentsProperty', 'visibility', 'true', depth + 4));
      lines.push(keyValue('odeComponentsProperty', 'teacherOnly', 'false', depth + 4));
      lines.push(keyValue('odeComponentsProperty', 'cssClass', '', depth + 4));
      lines.push(`${grandChildIndent}      </odeComponentsProperties>`);
      lines.push(`${grandChildIndent}    </odeComponent>`);
    }

    lines.push(`${grandChildIndent}  </odeComponents>`);
    lines.push(`${grandChildIndent}</odePagStructure>`);
  }

  lines.push(`${childIndent}</odePagStructures>`);
  lines.push(`${indent}</odeNavStructure>`);
  return lines.join('\n');
}

export function buildContentDtd() {
  // Mirror of the canonical v4 DTD (ODE_DTD_CONTENT in
  // src/shared/export/constants.ts in the upstream eXeLearning repo).
  // Used as a fallback when the synced upstream DTD is not available.
  // The canonical version marks several elements as optional that the
  // older fallback in this file required — match upstream exactly so
  // packages produced offline still validate against the real importer.
  return `<!ELEMENT ode (userPreferences?, odeResources?, odeProperties?, odeNavStructures)>
<!ATTLIST ode
    xmlns CDATA #FIXED "http://www.intef.es/xsd/ode"
    version CDATA #IMPLIED>

<!-- User Preferences -->
<!ELEMENT userPreferences (userPreference*)>
<!ELEMENT userPreference (key, value)>

<!-- ODE Resources -->
<!ELEMENT odeResources (odeResource*)>
<!ELEMENT odeResource (key, value)>

<!-- ODE Properties -->
<!ELEMENT odeProperties (odeProperty*)>
<!ELEMENT odeProperty (key, value)>

<!-- Shared Key-Value Elements -->
<!ELEMENT key (#PCDATA)>
<!ELEMENT value (#PCDATA)>

<!-- Navigation Structures (Pages) -->
<!ELEMENT odeNavStructures (odeNavStructure*)>
<!ELEMENT odeNavStructure (odePageId, odeParentPageId, pageName, odeNavStructureOrder, odeNavStructureProperties?, odePagStructures?)>

<!ELEMENT odePageId (#PCDATA)>
<!ELEMENT odeParentPageId (#PCDATA)>
<!ELEMENT pageName (#PCDATA)>
<!ELEMENT odeNavStructureOrder (#PCDATA)>

<!ELEMENT odeNavStructureProperties (odeNavStructureProperty*)>
<!ELEMENT odeNavStructureProperty (key, value)>

<!-- Block Structures -->
<!ELEMENT odePagStructures (odePagStructure*)>
<!ELEMENT odePagStructure (odePageId, odeBlockId, blockName, iconName?, odePagStructureOrder, odePagStructureProperties?, odeComponents?)>

<!ELEMENT odeBlockId (#PCDATA)>
<!ELEMENT blockName (#PCDATA)>
<!ELEMENT iconName (#PCDATA)>
<!ELEMENT odePagStructureOrder (#PCDATA)>

<!ELEMENT odePagStructureProperties (odePagStructureProperty*)>
<!ELEMENT odePagStructureProperty (key, value)>

<!-- Components (iDevices) -->
<!ELEMENT odeComponents (odeComponent*)>
<!ELEMENT odeComponent (odePageId, odeBlockId, odeIdeviceId, odeIdeviceTypeName, htmlView?, jsonProperties?, odeComponentsOrder, odeComponentsProperties?)>

<!ELEMENT odeIdeviceId (#PCDATA)>
<!ELEMENT odeIdeviceTypeName (#PCDATA)>
<!ELEMENT htmlView (#PCDATA)>
<!ELEMENT jsonProperties (#PCDATA)>
<!ELEMENT odeComponentsOrder (#PCDATA)>

<!ELEMENT odeComponentsProperties (odeComponentsProperty*)>
<!ELEMENT odeComponentsProperty (key, value)>
`;
}

export function buildThemeConfigXml(theme) {
  const normalizedTheme = String(theme || 'base').trim().toLowerCase();
  const themeAliases = {
    default: 'base',
    base: 'base',
    flux: 'flux',
    neo: 'neo',
    nova: 'nova',
    universal: 'universal',
    zen: 'zen',
  };
  const safeTheme = themeAliases[normalizedTheme] || 'base';
  const titles = {
    base: 'Base',
    flux: 'Flux',
    neo: 'Neo',
    nova: 'Nova',
    universal: 'Universal',
    zen: 'Zen',
  };
  const descriptions = {
    base: 'Base eXeLearning theme synced from the upstream repository.',
    flux: 'Bright, energetic theme generated for sample packages.',
    neo: 'Neo theme synced from the upstream repository.',
    nova: 'Nova theme synced from the upstream repository.',
    universal: 'Accessible, high-contrast theme generated for sample packages.',
    zen: 'Zen theme synced from the upstream repository.',
  };
  return `<?xml version="1.0"?>\n<theme>\n  <name>${escapeXml(safeTheme)}</name>\n  <title>${escapeXml(titles[safeTheme] || 'Base')}</title>\n  <version>2026</version>\n  <compatibility>3.0</compatibility>\n  <author>elpx-sample-generator</author>\n  <license>MIT</license>\n  <description>${escapeXml(descriptions[safeTheme] || descriptions.base)}</description>\n  <downloadable>1</downloadable>\n</theme>`;
}
