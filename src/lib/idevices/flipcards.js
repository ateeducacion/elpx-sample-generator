import { newIdeviceId } from '../ids.js';

/**
 * Mirrors the `flipcards` iDevice (Pattern 2 — URI-encoded JSON in
 * hidden div), per doc/elpx-format/idevices/patterns.md and
 * doc/elpx-format/idevices/catalog.md of upstream eXeLearning.
 * Game data lives inside <div class="flipcards-DataGame js-hidden">.
 *
 * Vendored from /Users/ernesto/Downloads/git/h5p2elpx
 * packages/core/src/exe/idevices/flipcards.ts.
 *
 * @param {{
 *   pageId: string, blockId: string, order: number,
 *   cards: Array<{ front: { text?: string, image?: string }, back: { text?: string, image?: string } }>,
 *   title?: string, instructions?: string
 * }} input
 */
export function buildFlipcardsIdevice(input) {
  const id = newIdeviceId();
  const gameData = { id, typeGame: 'Flipcards', cards: input.cards };
  const dataEncoded = encodeURIComponent(JSON.stringify(gameData));

  const cardList = input.cards
    .map(
      (c, i) =>
        `    <li class="flipcard" data-card="${i}">` +
        `<div class="front">${renderSide(c.front)}</div>` +
        `<div class="back">${renderSide(c.back)}</div>` +
        `</li>`
    )
    .join('\n');

  const htmlView = [
    `<div class="flipcards-Container" id="${id}-container">`,
    `  <div class="flipcards-DataGame js-hidden" data-id="${id}">${dataEncoded}</div>`,
    input.instructions
      ? `  <div class="flipcards-Instructions">${input.instructions}</div>`
      : '',
    '  <ul class="flipcards-Cards">',
    cardList,
    '  </ul>',
    '</div>',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    id,
    pageId: input.pageId,
    blockId: input.blockId,
    typeName: 'flipcards',
    title: input.title ?? 'Memory cards',
    htmlView,
    jsonProperties: { ideviceId: id, dataGame: dataEncoded },
    order: input.order,
    visibility: true,
  };
}

function renderSide(side) {
  const text = side.text ?? '';
  if (side.image) {
    return `<img src="${escapeAttr(side.image)}" alt="${escapeAttr(text)}" />${text ? `<p>${text}</p>` : ''}`;
  }
  return text;
}

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}
