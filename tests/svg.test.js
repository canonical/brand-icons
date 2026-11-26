import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { createVariant, variants } from '../src/svg.js';

const convert = (source, variant) => createVariant(source, variant, DOMParser, XMLSerializer);

test('all variants preserve geometry and apply the expected paints', async () => {
  const original = await readFile(new URL('../icons/final/people/admin.svg', import.meta.url), 'utf8');
  const originalDocument = new DOMParser().parseFromString(original, 'image/svg+xml');
  const originalPaths = Array.from(originalDocument.getElementsByTagName('path')).map(path => path.getAttribute('d'));
  for (const variant of variants) {
    const result = convert(original, variant);
    assert.equal(result.width, 48);
    assert.equal(result.height, 48);
    const paths = Array.from(new DOMParser().parseFromString(result.source, 'image/svg+xml').getElementsByTagName('path'));
    assert.deepEqual(paths.map(path => path.getAttribute('d')), originalPaths);
    const paints = new Set(paths.map(path => path.getAttribute('fill')));
    assert.ok(paints.has(variant.startsWith('dark') ? '#FFFFFF' : '#000000'));
    assert.equal(paints.has('#E95420'), variant.endsWith('-color'));
    assert.equal(paints.size, variant.endsWith('monochrome') ? 1 : 2);
    assert.match(result.source, /fill="none"/);
  }
});

test('every metadata entry exists and supports all four variants', async () => {
  const metadata = JSON.parse(await readFile(new URL('../src/metadata.json', import.meta.url), 'utf8'));
  const ids = new Set();
  for (const icon of metadata.icons) {
    assert.ok(!ids.has(icon.id), `Duplicate ID: ${icon.id}`);
    ids.add(icon.id);
    const source = await readFile(new URL(`../${icon.filename}`, import.meta.url), 'utf8');
    for (const variant of variants) {
      const result = convert(source, variant);
      assert.ok(result.width > 0 && result.height > 0, icon.id);
    }
  }
  const categories = await readdir(new URL('../icons/final/', import.meta.url), { withFileTypes: true });
  assert.ok(categories.some(category => category.isDirectory()));
});

test('unknown variants are rejected', () => {
  assert.throws(() => convert('<svg/>', 'invalid'), /Unknown color variant/);
});