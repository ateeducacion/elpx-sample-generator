/**
 * eXeLearning v4 IDs are `YYYYMMDDHHmmss` (UTC) followed by 6 uppercase
 * alphanumeric characters — see `doc/elpx-format/ids.md` in the upstream
 * exelearning repo.
 *
 *   Example: `20251217062007ABC001`
 *
 * Same format for project, version, page, block and iDevice ids.
 *
 * Vendored from /Users/ernesto/Downloads/git/h5p2elpx packages/core/src/exe/ids.ts.
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function rand6() {
  let out = '';
  for (let i = 0; i < 6; i += 1) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return out;
}

function timestamp14() {
  const d = new Date();
  const p = (n, w = 2) => String(n).padStart(w, '0');
  return (
    `${d.getUTCFullYear()}` +
    p(d.getUTCMonth() + 1) +
    p(d.getUTCDate()) +
    p(d.getUTCHours()) +
    p(d.getUTCMinutes()) +
    p(d.getUTCSeconds())
  );
}

let collisionCounter = 0;

export function newOdeId() {
  collisionCounter = (collisionCounter + 1) % ALPHABET.length;
  const tail = rand6().slice(0, 5) + ALPHABET[collisionCounter];
  return timestamp14() + tail;
}

export const newProjectId = newOdeId;
export const newVersionId = newOdeId;
export const newPageId = newOdeId;
export const newBlockId = newOdeId;
export const newIdeviceId = newOdeId;
