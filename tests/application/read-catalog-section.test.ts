import { describe, expect, it } from 'vitest';

import { ReadCatalogSection } from '../../src/application/use-cases/read-catalog-section.js';
import type { CatalogCurrentDocumentSection } from '../../src/domain/models/catalog.js';
import {
  createCatalogDocument,
  createCatalogSection,
  createCatalogSource,
} from '../support/catalog-entries.js';

function repositoryWith(entry: CatalogCurrentDocumentSection | undefined) {
  return {
    getCurrentDocumentSectionById: async (sectionId: number) =>
      sectionId === entry?.section.id ? entry : undefined,
  };
}

function entry(section: Parameters<typeof createCatalogSection>[0] = {}) {
  return {
    source: createCatalogSource(),
    document: createCatalogDocument(),
    section: createCatalogSection(section),
  };
}

describe('ReadCatalogSection', () => {
  it('returns the section with its document', async () => {
    const output = await new ReadCatalogSection(repositoryWith(entry())).execute({
      sectionId: 1000,
      maxCharacters: 3_000,
    });

    expect(output).toEqual({
      sectionId: 1000,
      found: true,
      truncated: false,
      characterCount: 43,
      document: {
        id: 10,
        publicId: 'nodejs-fs',
        sourceKey: 'nodejs-docs',
        title: 'File system',
        url: 'https://nodejs.org/api/fs.html',
      },
      heading: 'fs.createReadStream',
      headingPath: 'File system > fs.createReadStream',
      content: 'Creates a readable stream from a file path.',
    });
  });

  it('truncates only beyond the requested number of Unicode characters', async () => {
    const useCase = new ReadCatalogSection(repositoryWith(entry({ content: '🙂'.repeat(201) })));

    const exact = await useCase.execute({ sectionId: 1000, maxCharacters: 201 });
    const shorter = await useCase.execute({ sectionId: 1000, maxCharacters: 200 });

    expect(exact).toMatchObject({ truncated: false, characterCount: 201 });
    expect(shorter).toMatchObject({ truncated: true, characterCount: 200 });
  });

  it('reports an unknown section without failing', async () => {
    const output = await new ReadCatalogSection(repositoryWith(entry())).execute({
      sectionId: 9,
      maxCharacters: 200,
    });

    expect(output).toEqual({
      sectionId: 9,
      found: false,
      truncated: false,
      characterCount: 0,
      document: null,
      heading: null,
      headingPath: null,
      content: '',
    });
  });
});
