import { newIdeviceId } from '../ids.js';
import { TRUEORFALSE_MSGS_EN } from './i18n/trueorfalse-en.js';

/**
 * Mirrors `TrueFalseHandler.extractProperties` in the upstream
 * eXeLearning v4 repo (src/shared/import/legacy-handlers/TrueFalseHandler.ts):
 * htmlView is the game scaffold, jsonProperties carries the i18n msg
 * bundle + questionsGame array.
 *
 * Vendored from /Users/ernesto/Downloads/git/h5p2elpx
 * packages/core/src/exe/idevices/trueorfalse.ts.
 *
 * @param {{
 *   pageId: string, blockId: string, order: number,
 *   questions: Array<{ question: string, feedback?: string, suggestion?: string, solution: 0|1 }>,
 *   instructions?: string, title?: string
 * }} input
 */
export function buildTrueOrFalseIdevice(input) {
  const id = newIdeviceId();
  const jsonProperties = {
    id,
    typeGame: 'TrueOrFalse',
    eXeGameInstructions: input.instructions ?? '',
    eXeIdeviceTextAfter: '',
    msgs: { ...TRUEORFALSE_MSGS_EN },
    questionsRandom: false,
    percentageQuestions: 100,
    isTest: false,
    time: 0,
    questionsGame: input.questions,
    isScorm: 0,
    textButtonScorm: 'Save score',
    repeatActivity: true,
    weighted: 100,
    evaluation: false,
    evaluationID: '',
    showSlider: false,
    ideviceId: id,
  };
  const htmlView = [
    `<div class="trueorfalse-Container" data-game="trueorfalse" id="${id}-container">`,
    input.instructions
      ? `  <div class="trueorfalse-Instructions">${input.instructions}</div>`
      : '',
    `  <div class="trueorfalse-Game" id="${id}-game"></div>`,
    '</div>',
  ]
    .filter(Boolean)
    .join('\n');
  return {
    id,
    pageId: input.pageId,
    blockId: input.blockId,
    typeName: 'trueorfalse',
    title: input.title ?? TRUEORFALSE_MSGS_EN.msgTypeGame,
    htmlView,
    jsonProperties,
    order: input.order,
    visibility: true,
  };
}
