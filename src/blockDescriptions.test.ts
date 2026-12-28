import * as fs from 'node:fs/promises';

import type { Block } from 'bingo-stratum';
import { describe, expect, test } from 'vitest';

const blocks = await loadBlocks();

// This test ensures every block has a description, including internal ones that aren't exported.
//
// If this fails, add an `about.description` to the block: one sentence on what it does.
describe('block descriptions', () => {
  test('blocks are found', () => {
    expect(blocks).not.toHaveLength(0);
  });

  test.each(blocks)('$file', ({ block }) => {
    expect(block.about?.description).toBeTruthy();
  });
});

async function loadBlocks() {
  const directory = new URL('blocks/', import.meta.url);
  const files = (await fs.readdir(directory)).filter(
    (file) => file.endsWith('.ts') && !file.endsWith('.test.ts') && file !== 'index.ts',
  );

  const loaded = await Promise.all(
    files.map(async (file) => {
      const exported = (await import(new URL(file, directory).href)) as Record<string, unknown>;

      return Object.values(exported)
        .filter(isBlock)
        .map((block) => ({ block, file }));
    }),
  );

  return loaded.flat();
}

function isBlock(value: unknown): value is Block {
  return typeof value === 'function' && 'produce' in value;
}
