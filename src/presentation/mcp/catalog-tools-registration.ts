import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod/v4';

import { MAX_CATALOG_PAGE_OFFSET } from '../../application/ports/catalog-repository.js';
import type { Logger } from '../../application/ports/logger.js';
import type {
  ListCatalogDocuments,
  ListCatalogDocumentsOutput,
} from '../../application/use-cases/list-catalog-documents.js';
import type {
  ReadCatalogSection,
  ReadCatalogSectionOutput,
} from '../../application/use-cases/read-catalog-section.js';
import type {
  SearchCatalogDocumentsInput,
  SearchCatalogDocumentsOutput,
} from '../../application/use-cases/search-catalog-documents.js';
import { InvalidArgumentError } from '../../domain/errors/domain-errors.js';
import type { ToolResponse, ToolWarningDescriptor } from '../../domain/models/tool-response.js';
import {
  MAX_EXTERNAL_DOCUMENT_PUBLIC_ID_CHARACTERS,
  MAX_EXTERNAL_HEADING_CHARACTERS,
  MAX_EXTERNAL_HEADING_PATH_CHARACTERS,
  MAX_EXTERNAL_LANGUAGE_CHARACTERS,
  MAX_EXTERNAL_SOURCE_KEY_CHARACTERS,
  MAX_EXTERNAL_TITLE_CHARACTERS,
  truncateUnicode,
} from '../../domain/services/bounded-text.js';
import type { McpPresentationConfig } from './mcp-server.js';
import { isInvalidToolInput } from './schemas/invalid-tool-input.js';
import { createSearchDocsSchemas } from './schemas/search-docs-schema.js';
import { createToolResponseSchema } from './schemas/tool-response-schema.js';
import { unicodeBoundedString } from './schemas/unicode-bounded-string.js';
import { executeToolCall } from './tool-call.js';

export interface SearchCatalogDocumentsExecutor {
  execute(
    input: SearchCatalogDocumentsInput,
    context?: { readonly requestId?: string },
  ): Promise<SearchCatalogDocumentsOutput>;
}

export interface CatalogToolsDependencies {
  readonly listCatalogDocuments: ListCatalogDocuments;
  readonly readCatalogSection: ReadCatalogSection;
  readonly searchCatalogDocuments: SearchCatalogDocumentsExecutor;
  readonly config: McpPresentationConfig;
  readonly logger: Logger;
}

type SearchDocsData = Omit<SearchCatalogDocumentsOutput, 'schemaVersion'>;

const compactDocumentSchema = z
  .object({
    id: z.number().int().positive(),
    publicId: z.string().min(1).max(MAX_EXTERNAL_DOCUMENT_PUBLIC_ID_CHARACTERS),
    sourceKey: z.string().min(1).max(MAX_EXTERNAL_SOURCE_KEY_CHARACTERS),
    title: unicodeBoundedString(MAX_EXTERNAL_TITLE_CHARACTERS, 1),
    url: z.url(),
    language: z.string().min(1).max(MAX_EXTERNAL_LANGUAGE_CHARACTERS),
    status: z.string().min(1),
    currentVersionId: z.number().int().positive().nullable(),
  })
  .strict();

const listDocsInputSchema = z
  .object({
    sourceKey: z.string().trim().min(1).max(MAX_EXTERNAL_SOURCE_KEY_CHARACTERS).optional(),
    language: z.string().trim().min(1).max(MAX_EXTERNAL_LANGUAGE_CHARACTERS).optional(),
    status: z.enum(['ACTIVE', 'STALE', 'REDIRECTED', 'REMOVED', 'UNAVAILABLE']).optional(),
    limit: z.number().int().min(1).max(50).default(20),
    offset: z.number().int().min(0).max(MAX_CATALOG_PAGE_OFFSET).default(0),
  })
  .strict();

const listDocsDataSchema = z
  .object({
    count: z.number().int().nonnegative(),
    total: z.number().int().nonnegative(),
    offset: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    nextOffset: z.number().int().nonnegative().nullable(),
    truncated: z.boolean(),
    documents: z.array(compactDocumentSchema),
  })
  .strict();

const listDocsOutputSchema = createToolResponseSchema('list_docs', listDocsDataSchema);

const readDocSectionInputSchema = z
  .object({
    sectionId: z.number().int().positive(),
    maxCharacters: z.number().int().min(200).max(8000).default(3000),
  })
  .strict();

const sectionDocumentSchema = z
  .object({
    id: z.number().int().positive(),
    publicId: z.string().min(1).max(MAX_EXTERNAL_DOCUMENT_PUBLIC_ID_CHARACTERS),
    sourceKey: z.string().min(1).max(MAX_EXTERNAL_SOURCE_KEY_CHARACTERS),
    title: unicodeBoundedString(MAX_EXTERNAL_TITLE_CHARACTERS, 1),
    url: z.url(),
  })
  .strict();

const readDocSectionDataSchema = z
  .object({
    sectionId: z.number().int().positive(),
    found: z.boolean(),
    truncated: z.boolean(),
    characterCount: z.number().int().nonnegative(),
    document: sectionDocumentSchema.nullable(),
    heading: unicodeBoundedString(MAX_EXTERNAL_HEADING_CHARACTERS).nullable(),
    headingPath: unicodeBoundedString(MAX_EXTERNAL_HEADING_PATH_CHARACTERS).nullable(),
    content: z.string(),
  })
  .strict();

const readDocSectionOutputSchema = createToolResponseSchema(
  'read_doc_section',
  readDocSectionDataSchema,
);

export function registerCatalogTools(
  server: McpServer,
  dependencies: CatalogToolsDependencies,
): void {
  const schemas = createSearchDocsSchemas(
    dependencies.config.limits.defaultSearchResults,
    dependencies.config.limits.maxSearchResults,
  );

  server.registerTool(
    'search_docs',
    {
      title: 'Search local catalog documents',
      description:
        'Search the already ingested local catalog first and return compact ranked section snippets. Prefer 1–3 useful results, then call read_doc_section for the selected section. Use fetch_url only when the needed content is fresh Web content or is not available in the catalog. Cet appel peut enregistrer une occurrence dans l’historique local lorsque cette fonction est activée.',
      inputSchema: schemas.input,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async (input) => {
      return executeToolCall({
        tool: 'search_docs',
        logger: dependencies.logger,
        execute: async (requestId) => {
          if (isInvalidToolInput(input)) throw new InvalidArgumentError();
          const output = await dependencies.searchCatalogDocuments.execute(
            {
              query: input.query,
              ...(input.sourceKey === undefined ? {} : { sourceKey: input.sourceKey }),
              ...(input.language === undefined ? {} : { language: input.language }),
              limit: input.maxResults,
            },
            { requestId },
          );
          const snippetLimit = input.compact
            ? Math.min(input.maxSnippetChars, 160)
            : input.maxSnippetChars;
          const data = toSearchDocsData(output, snippetLimit);
          return {
            status: 'success',
            warnings: searchDocsWarnings(data),
            cacheStatus: 'DISABLED',
            provider: 'catalog',
            data,
          };
        },
        validateResponse: (response) => {
          schemas.output.parse(response);
          return response;
        },
        formatText: formatSearchDocsText,
      });
    },
  );

  server.registerTool(
    'list_docs',
    {
      title: 'List local catalog documents',
      description:
        'List bounded catalog document metadata only. Use search_docs for content questions; use list_docs only to browse or filter the catalog without loading section content.',
      inputSchema: listDocsInputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (input) => {
      return executeToolCall({
        tool: 'list_docs',
        logger: dependencies.logger,
        execute: async () => {
          const data = await dependencies.listCatalogDocuments.execute(input);
          return {
            status: 'success',
            warnings: [],
            cacheStatus: 'DISABLED',
            provider: 'catalog',
            data,
          };
        },
        validateResponse: (response) => {
          listDocsOutputSchema.parse(response);
          return response;
        },
        formatText: formatListDocsText,
      });
    },
  );

  server.registerTool(
    'read_doc_section',
    {
      title: 'Read one catalog section',
      description:
        'Read one bounded current catalog section by sectionId, normally after search_docs selected it. Do not enumerate the catalog to answer a content question; search first, then read only the chosen section.',
      inputSchema: readDocSectionInputSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async (input) => {
      return executeToolCall({
        tool: 'read_doc_section',
        logger: dependencies.logger,
        execute: async () => {
          const data = await dependencies.readCatalogSection.execute(input);
          return {
            status: 'success',
            warnings: data.found
              ? []
              : [{ code: 'NO_RESULTS' as const, message: 'No section matched the id' }],
            cacheStatus: 'DISABLED',
            provider: 'catalog',
            data,
          };
        },
        validateResponse: (response) => {
          readDocSectionOutputSchema.parse(response);
          return response;
        },
        formatText: formatReadDocSectionText,
      });
    },
  );
}

function formatSearchDocsText(response: ToolResponse<SearchDocsData>): string {
  const lines = [
    `search_docs ${response.status}: ${response.data.resultCount} result(s)`,
    `requestId=${response.requestId} cache=${response.metadata.cacheStatus}`,
  ];
  response.data.results.forEach((result, index) => {
    const heading = result.headingPath ?? result.heading ?? result.title;
    lines.push(
      `${index + 1}. ${result.title} — ${heading}`,
      `   sectionId=${result.sectionId}`,
      `   ${result.url}`,
      `   ${result.snippet}`,
    );
  });
  response.warnings.forEach((warning) => lines.push(`Warning ${warning.code}: ${warning.message}`));
  return lines.join('\n');
}

function formatListDocsText(response: ToolResponse<ListCatalogDocumentsOutput>): string {
  const lines = [
    `list_docs ${response.status}: ${response.data.count}/${response.data.total} document(s)`,
    `offset=${response.data.offset} limit=${response.data.limit} nextOffset=${response.data.nextOffset ?? 'none'} truncated=${response.data.truncated}`,
  ];
  response.data.documents.forEach((document, index) => {
    lines.push(
      `${index + 1}. ${document.title}`,
      `   ${document.url}`,
      `   ${document.sourceKey} · ${document.publicId}`,
    );
  });
  return lines.join('\n');
}

function formatReadDocSectionText(response: ToolResponse<ReadCatalogSectionOutput>): string {
  if (!response.data.found || response.data.document === null) {
    return `read_doc_section ${response.status}: no section found for ${response.data.sectionId}`;
  }
  return [
    `read_doc_section ${response.status}: ${response.data.document.title}`,
    `sectionId=${response.data.sectionId} truncated=${response.data.truncated}`,
    response.data.headingPath ?? response.data.heading ?? response.data.document.title,
    response.data.document.url,
    response.data.content,
  ].join('\n');
}

function toSearchDocsData(
  output: SearchCatalogDocumentsOutput,
  snippetLimit: number,
): SearchDocsData {
  return {
    query: output.query,
    resultCount: output.resultCount,
    results: output.results.map((result) => ({
      ...result,
      snippet: truncateUnicode(result.snippet, snippetLimit),
    })),
  };
}

function searchDocsWarnings(data: SearchDocsData): readonly ToolWarningDescriptor[] {
  if (data.resultCount > 0) return [];
  return [
    {
      code: 'NO_RESULTS',
      message: 'No catalog document matched the query',
    },
  ];
}
