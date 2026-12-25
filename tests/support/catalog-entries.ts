import type {
  CatalogDocument,
  CatalogSource,
  DocumentSection,
} from '../../src/domain/models/catalog.js';

const now = new Date(1_000);

export function createCatalogSource(overrides: Partial<CatalogSource> = {}): CatalogSource {
  return {
    id: 1,
    sourceKey: 'nodejs-docs',
    displayName: 'Node.js Documentation',
    baseUrl: 'https://nodejs.org/api/',
    sourceType: 'api',
    language: 'en-US',
    freshnessPolicy: 'weekly',
    syncStrategy: 'manual',
    enabled: true,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function createCatalogDocument(overrides: Partial<CatalogDocument> = {}): CatalogDocument {
  return {
    id: 10,
    publicId: 'nodejs-fs',
    sourceId: 1,
    canonicalUrl: 'https://nodejs.org/api/fs.html',
    stableKey: 'fs',
    title: 'File system',
    mimeType: 'text/html',
    language: 'en-US',
    status: 'ACTIVE',
    currentVersionId: 100,
    firstSeenAt: now,
    lastSeenAt: now,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function createCatalogSection(overrides: Partial<DocumentSection> = {}): DocumentSection {
  return {
    id: 1000,
    documentVersionId: 100,
    ordinal: 1,
    heading: 'fs.createReadStream',
    headingPath: 'File system > fs.createReadStream',
    headingLevel: 2,
    anchor: 'fscreatereadstream',
    content: 'Creates a readable stream from a file path.',
    contentHash: 'section-hash',
    characterCount: 43,
    tokenCount: 8,
    ...overrides,
  };
}
