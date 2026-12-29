import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SAMPLE_PACK, sampleFor } from '../src/audio/audio.js';

test('every recording in the pack ships, and variants take turns', () => {
  for (const f of Object.values(SAMPLE_PACK).flat()) assert.ok(fs.existsSync(path.join(import.meta.dirname, '../public/assets/sfx', f)), f);
  assert.equal(sampleFor(SAMPLE_PACK, 'bat', 0), 'bat-1.wav');
  assert.equal(sampleFor(SAMPLE_PACK, 'bat', 4), 'bat-2.wav');
  assert.equal(sampleFor(SAMPLE_PACK, 'glove', 7), 'glove.wav');
  assert.equal(sampleFor(SAMPLE_PACK, 'stumps'), null);
});
