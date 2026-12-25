import {
  boundedNonEmpty,
  countUnicodeCharacters,
  MAX_EXTERNAL_DOCUMENT_PUBLIC_ID_CHARACTERS,
  MAX_EXTERNAL_HEADING_CHARACTERS,
  MAX_EXTERNAL_HEADING_PATH_CHARACTERS,
  MAX_EXTERNAL_SOURCE_KEY_CHARACTERS,
  MAX_EXTERNAL_TITLE_CHARACTERS,
  truncateUnicode,
} from '../../domain/services/bounded-text.js';
import type { CatalogRepository } from '../ports/catalog-repository.js';

export interface ReadCatalogSectionInput {
  readonly sectionId: number;
  readonly maxCharacters: number;
}

export interface ReadCatalogSectionOutput {
  readonly sectionId: number;
  readonly found: boolean;
  readonly truncated: boolean;
  readonly characterCount: number;
  readonly document: {
    readonly id: number;
    readonly publicId: string;
    readonly sourceKey: string;
    readonly title: string;
    readonly url: string;
  } | null;
  readonly heading: string | null;
  readonly headingPath: string | null;
  readonly content: string;
}

export class ReadCatalogSection {
  public constructor(
    private readonly repository: Pick<CatalogRepository, 'getCurrentDocumentSectionById'>,
  ) {}

  public async execute(input: ReadCatalogSectionInput): Promise<ReadCatalogSectionOutput> {
    const entry = await this.repository.getCurrentDocumentSectionById(input.sectionId);
    if (entry === undefined) {
      return {
        sectionId: input.sectionId,
        found: false,
        truncated: false,
        characterCount: 0,
        document: null,
        heading: null,
        headingPath: null,
        content: '',
      };
    }
    const content = truncateUnicode(entry.section.content, input.maxCharacters);
    const publicId = boundedNonEmpty(
      entry.document.publicId,
      MAX_EXTERNAL_DOCUMENT_PUBLIC_ID_CHARACTERS,
      `document-${entry.document.id}`,
    );
    return {
      sectionId: input.sectionId,
      found: true,
      truncated: countUnicodeCharacters(content) < countUnicodeCharacters(entry.section.content),
      characterCount: countUnicodeCharacters(content),
      document: {
        id: entry.document.id,
        publicId,
        sourceKey: boundedNonEmpty(
          entry.source.sourceKey,
          MAX_EXTERNAL_SOURCE_KEY_CHARACTERS,
          'catalog',
        ),
        title: boundedNonEmpty(entry.document.title, MAX_EXTERNAL_TITLE_CHARACTERS, publicId),
        url: entry.document.canonicalUrl,
      },
      heading:
        entry.section.heading === undefined
          ? null
          : truncateUnicode(entry.section.heading, MAX_EXTERNAL_HEADING_CHARACTERS),
      headingPath:
        entry.section.headingPath === undefined
          ? null
          : truncateUnicode(entry.section.headingPath, MAX_EXTERNAL_HEADING_PATH_CHARACTERS),
      content,
    };
  }
}
