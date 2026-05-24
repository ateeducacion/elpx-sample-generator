import { buildTextIdevice } from './text.js';

/**
 * Fallback iDevice for content the wizard doesn't have a mapping for.
 * Renders as a `text` iDevice with a "Unsupported content" warning box.
 *
 * Vendored from /Users/ernesto/Downloads/git/h5p2elpx
 * packages/core/src/exe/idevices/unsupported.ts.
 *
 * @param {{ pageId: string, blockId: string, order: number, label: string, reason?: string, title?: string }} input
 */
export function buildUnsupportedIdevice(input) {
  const html = [
    '<div class="exe-unsupported">',
    '  <h2>Unsupported content</h2>',
    `  <p><strong>Type:</strong> ${escapeHtml(input.label)}</p>`,
    `  <p>${escapeHtml(input.reason ?? 'This content type is not yet supported by the generator.')}</p>`,
    '</div>',
  ].join('\n');
  return buildTextIdevice({
    pageId: input.pageId,
    blockId: input.blockId,
    order: input.order,
    title: input.title ?? `Unsupported: ${input.label}`,
    html,
  });
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
