import { describe, expect, it } from 'vitest';

import type { CatalogDocumentPageQuery } from '../../src/application/ports/catalog-repository.js';
import { ListCatalogDocuments } from '../../src/application/use-cases/list-catalog-documents.js';
import { ResponseTooLargeError } from '../../src/domain/errors/domain-errors.js';
import type { CatalogDocumentEntry } from '../../src/domain/models/catalog.js';
import { createCatalogDocument, createCatalogSource } from '../support/catalog-entries.js';

class PageOnlyCatalogRepository {
  public lastQuery: CatalogDocumentPageQuery | undefined;

  public constructor(
    private readonly items: readonly CatalogDocumentEntry[],
    private readonly total = items.length,
  ) {}

  public async listDocumentsPage(query: CatalogDocumentPageQuery) {
    this.lastQuery = query;
    return { offset: query.offset, limit: query.limit, total: this.total, items: this.items };
  }
}

function entry(id: number, overrides: Parameters<typeof createCatalogDocument>[0] = {}) {
  return { source: createCatalogSource(), document: createCatalogDocument({ id, ...overrides }) };
}

describe('ListCatalogDocuments', () => {
  it('forwards only the provided filters and returns compact metadata', async () => {
    const repository = new PageOnlyCatalogRepository([entry(10)], 3);

    const output = await new ListCatalogDocuments(repository).execute({
      sourceKey: 'nodejs-docs',
      language: undefined,
      limit: 1,
      offset: 1,
    });

    expect(repository.lastQuery).toEqual({ sourceKey: 'nodejs-docs', limit: 1, offset: 1 });
    expect(output).toEqual({
      count: 1,
      total: 3,
      offset: 1,
      limit: 1,
      nextOffset: 2,
      truncated: false,
      documents: [
        {
          id: 10,
          publicId: 'nodejs-fs',
          sourceKey: 'nodejs-docs',
          title: 'File system',
          url: 'https://nodejs.org/api/fs.html',
          language: 'en-US',
          status: 'ACTIVE',
          currentVersionId: 100,
        },
      ],
    });
  });

  it('falls back to stable values when stored metadata is blank', async () => {
    const repository = new PageOnlyCatalogRepository([
      entry(7, { publicId: ' ', title: '', language: '' }),
    ]);

    const output = await new ListCatalogDocuments(repository).execute({ limit: 20, offset: 0 });

    expect(output.documents[0]).toMatchObject({
      publicId: 'document-7',
      title: 'document-7',
      language: 'und',
    });
    expect(output.nextOffset).toBeNull();
  });

  it('truncates the page at the response budget and points to the first omitted document', async () => {
    const canonicalUrl = `https://nodejs.org/${'a'.repeat(3_900)}`;
    const items = Array.from({ length: 10 }, (_, index) => entry(index + 1, { canonicalUrl }));

    const output = await new ListCatalogDocuments(new PageOnlyCatalogRepository(items)).execute({
      limit: 10,
      offset: 0,
    });

    expect(output.truncated).toBe(true);
    expect(output.count).toBeGreaterThan(0);
    expect(output.count).toBeLessThan(10);
    expect(output.nextOffset).toBe(output.count);
    expect(JSON.stringify(output).length).toBeLessThanOrEqual(20_000);
  });

  it('rejects a single document that exceeds the response budget', async () => {
    const canonicalUrl = `https://nodejs.org/${'a'.repeat(20_000)}`;
    const repository = new PageOnlyCatalogRepository([entry(1, { canonicalUrl })]);

    await expect(
      new ListCatalogDocuments(repository).execute({ limit: 1, offset: 0 }),
    ).rejects.toBeInstanceOf(ResponseTooLargeError);
  });
});
