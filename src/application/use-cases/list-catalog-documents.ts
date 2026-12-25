import { ResponseTooLargeError } from '../../domain/errors/domain-errors.js';
import type { CatalogDocument } from '../../domain/models/catalog.js';
import {
  boundedNonEmpty,
  countUnicodeCharacters,
  MAX_EXTERNAL_DOCUMENT_PUBLIC_ID_CHARACTERS,
  MAX_EXTERNAL_LANGUAGE_CHARACTERS,
  MAX_EXTERNAL_SOURCE_KEY_CHARACTERS,
  MAX_EXTERNAL_TITLE_CHARACTERS,
} from '../../domain/services/bounded-text.js';
import type { CatalogRepository } from '../ports/catalog-repository.js';

const MAX_LIST_DOCS_DATA_CHARACTERS = 20_000;

export interface ListCatalogDocumentsInput {
  readonly sourceKey?: string | undefined;
  readonly language?: string | undefined;
  readonly status?: CatalogDocument['status'] | undefined;
  readonly limit: number;
  readonly offset: number;
}

export interface ListCatalogDocumentsItem {
  readonly id: number;
  readonly publicId: string;
  readonly sourceKey: string;
  readonly title: string;
  readonly url: string;
  readonly language: string;
  readonly status: CatalogDocument['status'];
  readonly currentVersionId: number | null;
}

export interface ListCatalogDocumentsOutput {
  readonly count: number;
  readonly total: number;
  readonly offset: number;
  readonly limit: number;
  readonly nextOffset: number | null;
  readonly truncated: boolean;
  readonly documents: readonly ListCatalogDocumentsItem[];
}

export class ListCatalogDocuments {
  public constructor(private readonly repository: Pick<CatalogRepository, 'listDocumentsPage'>) {}

  public async execute(input: ListCatalogDocumentsInput): Promise<ListCatalogDocumentsOutput> {
    const page = await this.repository.listDocumentsPage({
      offset: input.offset,
      limit: input.limit,
      ...(input.sourceKey === undefined ? {} : { sourceKey: input.sourceKey }),
      ...(input.language === undefined ? {} : { language: input.language }),
      ...(input.status === undefined ? {} : { status: input.status }),
    });
    const budgeted = applyResponseBudget(
      page.items.map(({ source, document }) => toItem(document, source.sourceKey)),
      page.offset,
      page.limit,
      page.total,
    );
    return {
      count: budgeted.documents.length,
      total: page.total,
      offset: page.offset,
      limit: page.limit,
      nextOffset: budgeted.nextOffset,
      truncated: budgeted.truncated,
      documents: budgeted.documents,
    };
  }
}

function toItem(document: CatalogDocument, sourceKey: string): ListCatalogDocumentsItem {
  const publicId = boundedNonEmpty(
    document.publicId,
    MAX_EXTERNAL_DOCUMENT_PUBLIC_ID_CHARACTERS,
    `document-${document.id}`,
  );
  return {
    id: document.id,
    publicId,
    sourceKey: boundedNonEmpty(sourceKey, MAX_EXTERNAL_SOURCE_KEY_CHARACTERS, 'catalog'),
    title: boundedNonEmpty(document.title, MAX_EXTERNAL_TITLE_CHARACTERS, publicId),
    url: document.canonicalUrl,
    language: boundedNonEmpty(document.language, MAX_EXTERNAL_LANGUAGE_CHARACTERS, 'und'),
    status: document.status,
    currentVersionId: document.currentVersionId ?? null,
  };
}

function applyResponseBudget(
  documents: readonly ListCatalogDocumentsItem[],
  offset: number,
  limit: number,
  total: number,
): {
  readonly documents: readonly ListCatalogDocumentsItem[];
  readonly nextOffset: number | null;
  readonly truncated: boolean;
} {
  const accepted: ListCatalogDocumentsItem[] = [];
  for (const document of documents) {
    const candidate = [...accepted, document];
    const candidateNextOffset =
      offset + candidate.length < total ? offset + candidate.length : null;
    const candidateLength = countUnicodeCharacters(
      JSON.stringify({
        count: candidate.length,
        total,
        offset,
        limit,
        nextOffset: candidateNextOffset,
        truncated: candidate.length < documents.length,
        documents: candidate,
      }),
    );
    if (candidateLength > MAX_LIST_DOCS_DATA_CHARACTERS) {
      if (accepted.length === 0) {
        throw new ResponseTooLargeError(
          'One catalog document exceeds the list_docs response budget',
        );
      }
      break;
    }
    accepted.push(document);
  }
  const nextOffset = offset + accepted.length < total ? offset + accepted.length : null;
  return {
    documents: accepted,
    nextOffset,
    truncated: accepted.length < documents.length,
  };
}
