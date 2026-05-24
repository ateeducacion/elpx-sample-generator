/**
 * Sync eXeLearning runtime assets into `assets/exelearning/` from the
 * official static-release ZIP published on
 * https://github.com/exelearning/exelearning/releases.
 *
 * Unlike the previous version, which sparse-cloned the source tree, this
 * one downloads `exelearning-static-vX.Y.Z.zip` (which is exactly what
 * eXeLearning publishes for offline use of its export runtime) and
 * unpacks the inner bundles into the layout the generator will inject
 * into the `.elpx`:
 *
 *   assets/exelearning/
 *     idevices/<type>/...        ← from bundles/idevices.zip
 *     libs/...                   ← from bundles/libs.zip
 *     html/<common-js>/...       ← from bundles/common.zip
 *     content/css/...            ← from bundles/content-css.zip
 *     themes/<name>/...          ← from bundles/themes/<name>.zip
 *     content.dtd                ← from the source repo (no DTD in bundle)
 *     manifest.json              ← what we synced + when
 *     catalog.json               ← directory listings
 *
 * Cached release ZIP under `.cache/exelearning-static/` so reruns are fast.
 */
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const cacheDir = path.join(rootDir, '.cache', 'exelearning-static');
const assetsDir = path.join(rootDir, 'assets', 'exelearning');

const REPO = 'exelearning/exelearning';
const RELEASE_TAG = process.env.EXELEARNING_TAG || 'v4.0.0';
const DTD_PATH = 'public/app/schemas/ode/content.dtd';

async function pathExists(target) {
  try { await access(target); return true; } catch { return false; }
}

async function fetchReleaseAssetUrl(tag) {
  const url = `https://api.github.com/repos/${REPO}/releases/tags/${tag}`;
  const r = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!r.ok) throw new Error(`GitHub API ${r.status} for ${url}`);
  const json = await r.json();
  const asset = (json.assets ?? []).find(a => /^exelearning-static-v.*\.zip$/.test(a.name));
  if (!asset) throw new Error(`No exelearning-static-*.zip asset on release ${tag}`);
  return asset.browser_download_url;
}

async function downloadStaticZip(tag) {
  await mkdir(cacheDir, { recursive: true });
  const cachePath = path.join(cacheDir, `${tag}.zip`);
  if (await pathExists(cachePath)) {
    return new Uint8Array(await readFile(cachePath));
  }
  const url = await fetchReleaseAssetUrl(tag);
  console.log(`Downloading ${url}`);
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Failed to download ${url}: ${r.status}`);
  const bytes = new Uint8Array(await r.arrayBuffer());
  await writeFile(cachePath, bytes);
  return bytes;
}

/** Unpack a nested zip file (as Uint8Array bytes) into a destination dir
 *  inside assetsDir. Returns the list of file paths written, relative to
 *  destRel. */
async function unpackBundle(bundleBytes, destRel) {
  const destAbs = path.join(assetsDir, destRel);
  await rm(destAbs, { recursive: true, force: true });
  await mkdir(destAbs, { recursive: true });
  const entries = unzipSync(bundleBytes);
  const written = [];
  for (const [relPath, fileBytes] of Object.entries(entries)) {
    // Skip pure-dir entries (zero-byte entries whose name ends with '/').
    if (relPath.endsWith('/')) continue;
    const target = path.join(destAbs, relPath);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, fileBytes);
    written.push(relPath);
  }
  return written;
}

/** Like unpackBundle but the bundle already nests its files inside the
 *  right top-level segment (e.g. content-css.zip contains content/css/...). */
async function unpackBundleAtRoot(bundleBytes) {
  const entries = unzipSync(bundleBytes);
  const written = [];
  for (const [relPath, fileBytes] of Object.entries(entries)) {
    if (relPath.endsWith('/')) continue;
    const target = path.join(assetsDir, relPath);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, fileBytes);
    written.push(relPath);
  }
  return written;
}

function pickBundle(staticZipEntries, relPath) {
  const bytes = staticZipEntries[`static/bundles/${relPath}`];
  if (!bytes) throw new Error(`Missing bundle in static zip: ${relPath}`);
  return bytes;
}

async function downloadDtd(tag) {
  // The static-release ZIP does not include the DTD, so we fetch it from
  // GitHub raw at the matching tag.
  const url = `https://raw.githubusercontent.com/${REPO}/${tag}/${DTD_PATH}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Failed to fetch DTD: ${r.status} ${url}`);
  const text = await r.text();
  const dest = path.join(assetsDir, 'content.dtd');
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, text);
  return text.length;
}

async function main() {
  await mkdir(assetsDir, { recursive: true });
  console.log(`eXeLearning release: ${RELEASE_TAG}`);

  const staticZipBytes = await downloadStaticZip(RELEASE_TAG);
  const staticEntries = unzipSync(staticZipBytes);

  console.log('Unpacking iDevice runtimes…');
  const ideviceFiles = await unpackBundle(pickBundle(staticEntries, 'idevices.zip'), 'idevices');

  console.log('Unpacking libs…');
  const libFiles = await unpackBundle(pickBundle(staticEntries, 'libs.zip'), 'libs');

  console.log('Unpacking common (html/) …');
  const commonFiles = await unpackBundle(pickBundle(staticEntries, 'common.zip'), 'html');

  console.log('Unpacking content-css…');
  // content-css.zip already contains `content/css/...`, so unpack at root.
  const contentCssFiles = await unpackBundleAtRoot(pickBundle(staticEntries, 'content-css.zip'));

  console.log('Unpacking themes…');
  const themeNames = [];
  for (const [path_, bytes] of Object.entries(staticEntries)) {
    const m = path_.match(/^static\/bundles\/themes\/([^/]+)\.zip$/);
    if (!m) continue;
    const name = m[1];
    themeNames.push(name);
    await unpackBundle(bytes, `themes/${name}`);
  }
  themeNames.sort();
  console.log(`  themes: ${themeNames.join(', ')}`);

  console.log('Fetching content.dtd from source tree…');
  const dtdLength = await downloadDtd(RELEASE_TAG);

  const ideviceTypes = unique(
    ideviceFiles.map(p => p.split('/')[0]).filter(Boolean)
  ).sort();

  const manifest = {
    source: `https://github.com/${REPO}`,
    releaseTag: RELEASE_TAG,
    staticAsset: `exelearning-static-${RELEASE_TAG}.zip`,
    syncedAt: new Date().toISOString(),
    themes: themeNames,
    idevices: ideviceTypes,
    dtd: 'content.dtd',
  };
  await writeFile(
    path.join(assetsDir, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );

  const catalog = {
    themes: themeNames,
    idevices: ideviceTypes,
    ideviceFiles: ideviceFiles.length,
    libFiles: libFiles.length,
    commonFiles: commonFiles.length,
    contentCssFiles: contentCssFiles.length,
    dtdBytes: dtdLength,
  };
  await writeFile(
    path.join(assetsDir, 'catalog.json'),
    `${JSON.stringify(catalog, null, 2)}\n`,
  );

  console.log(`Synced eXeLearning runtime to ${assetsDir}`);
  console.log(`  ${ideviceTypes.length} iDevice types, ${themeNames.length} themes, ${libFiles.length} lib files`);
}

function unique(arr) {
  return Array.from(new Set(arr));
}

await main();
