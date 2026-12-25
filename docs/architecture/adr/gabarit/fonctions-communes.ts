// Fonctions communes aux règles Archgate, versions canoniques. Une règle ne peut importer aucun module local : chaque
// fichier .rules.ts qui en a besoin en porte une copie identique, comparée par la règle rule-helpers-match-template
// (GEN-0019).

/** Le code sans ses commentaires ; les numéros de ligne sont conservés. */
export function withoutComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
}

/** Les modules chargés par import, export, import() ou require(), avec leur ligne. */
export function loadedModules(text: string): { specifier: string; line: number }[] {
  const code = withoutComments(text);
  const pattern =
    /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|^\s*import\s*)(['"`])([^'"`]+)\1/gm;
  return [...code.matchAll(pattern)].map((match) => ({
    specifier: match[2] as string,
    line: code.slice(0, match.index + match[0].length).split('\n').length,
  }));
}
