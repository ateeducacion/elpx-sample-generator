import { newIdeviceId } from '../ids.js';

/**
 * Mirrors `MultichoiceHandler.extractProperties` and
 * `FillHandler.extractProperties` in the upstream eXeLearning v4 repo
 * (src/shared/import/legacy-handlers/{Multichoice,Fill}Handler.ts) plus
 * the schema in doc/elpx-format/idevices/snippets.md.
 *
 * One writer covers all three activity types — eXeLearning's `form`
 * iDevice picks the renderer per `activityType` field in each question:
 *   - "selection" → single/multi choice. answers: [isCorrect, text, feedback?]
 *   - "fill"      → cloze. baseText uses <u>answer</u> markers.
 *   - "true-false" → legacy form variant (not the trueorfalse game).
 *
 * Vendored from /Users/ernesto/Downloads/git/h5p2elpx
 * packages/core/src/exe/idevices/form.ts.
 *
 * @param {{
 *   pageId: string, blockId: string, order: number,
 *   questions: Array<object>,
 *   instructions?: string, feedbackAfter?: string,
 *   ignoreCaps?: boolean, strictMarking?: boolean, instantMarking?: boolean,
 *   title?: string
 * }} input
 */
export function buildFormIdevice(input) {
  const id = newIdeviceId();
  const jsonProperties = {
    ideviceId: id,
    id,
    evaluation: false,
    evaluationID: '',
    repeatActivity: true,
    isScorm: 0,
    textButtonScorm: 'Save score',
    weighted: 100,
    msgs: {
      msgCheck: 'Check',
      msgReset: 'Reset',
      msgShowAnswers: 'Show answers',
    },
    questionsRandom: false,
    percentageQuestions: '100',
    time: '0',
    questionsData: input.questions,
    passRate: 50,
    addBtnAnswers: true,
    eXeIdeviceTextAfter: input.feedbackAfter ?? '',
  };
  if (input.instructions?.trim()) {
    jsonProperties.eXeFormInstructions = input.instructions;
  }
  if (input.ignoreCaps !== undefined) jsonProperties.ignoreCaps = input.ignoreCaps;
  if (input.strictMarking !== undefined) jsonProperties.strictMarking = input.strictMarking;
  if (input.instantMarking !== undefined) jsonProperties.instantMarking = input.instantMarking;

  const htmlView = [
    `<div class="exe-form-template" id="${id}-form">`,
    input.instructions ? `  <div class="exe-form-instructions">${input.instructions}</div>` : '',
    `  <div class="exe-form-questions" data-questions="${input.questions.length}"></div>`,
    '</div>',
  ]
    .filter(Boolean)
    .join('\n');

  return {
    id,
    pageId: input.pageId,
    blockId: input.blockId,
    typeName: 'form',
    title: input.title ?? 'Form',
    htmlView,
    jsonProperties,
    order: input.order,
    visibility: true,
  };
}

/**
 * Convert an H5P.Blanks-style HTML with *answer* markers into the
 * <u>answer</u> markers eXe's form/fill renderer expects, plus an
 * `answers` array. The first `/` inside `*…*` separates accept-alts.
 */
export function blanksToFill(blanksHtml) {
  const answers = [];
  const baseText = blanksHtml.replace(/\*([^*]+)\*/g, (_m, inside) => {
    const primary = inside.split('/')[0] ?? '';
    answers.push(primary.trim());
    return `<u>${primary.trim()}</u>`;
  });
  return { activityType: 'fill', baseText, answers };
}
