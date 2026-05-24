import { newIdeviceId } from '../ids.js';

/**
 * Mirrors the `text` iDevice shape documented in
 * doc/elpx-format/idevices/snippets.md of upstream eXeLearning (Pattern 1,
 * Standard JSON). htmlView is wrapped in the canonical
 * exe-text-template/textIdeviceContent/exe-text-activity/exe-text tree;
 * jsonProperties carries the boilerplate eXe expects in the editor form.
 *
 * Vendored from /Users/ernesto/Downloads/git/h5p2elpx
 * packages/core/src/exe/idevices/text.ts.
 *
 * @param {{ pageId: string, blockId: string, order: number, title?: string, html: string }} input
 * @returns {{ id: string, pageId: string, blockId: string, typeName: string, title: string, htmlView: string, jsonProperties: object, order: number, visibility: boolean }}
 */
export function buildTextIdevice(input) {
  const id = newIdeviceId();
  const html = input.html ?? '';
  const htmlView = [
    '<div class="exe-text-template">',
    '  <div class="textIdeviceContent">',
    '    <div class="exe-text-activity">',
    `      <div><div class="exe-text">${html}</div></div>`,
    '    </div>',
    '  </div>',
    '</div>',
  ].join('\n');
  return {
    id,
    pageId: input.pageId,
    blockId: input.blockId,
    typeName: 'text',
    title: input.title ?? 'Texto',
    htmlView,
    jsonProperties: {
      ideviceId: id,
      textInfoDurationInput: '',
      textInfoDurationTextInput: 'Duración',
      textInfoParticipantsInput: '',
      textInfoParticipantsTextInput: 'Agrupamiento',
      textTextarea: html,
      textFeedbackInput: 'Mostrar retroalimentación',
      textFeedbackTextarea: '',
    },
    order: input.order,
    visibility: true,
  };
}
