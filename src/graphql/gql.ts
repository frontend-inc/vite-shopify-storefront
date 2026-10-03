/**
 * Builds a GraphQL document string: the operation or fragment source, followed
 * by any fragments it spreads. Fragments that themselves include fragments are
 * flattened and de-duplicated, so each definition appears once — the
 * Storefront API rejects a document that defines the same fragment twice.
 */
export function gql(source: string, fragments: readonly string[] = []): string {
  const definitions: string[] = [];
  const seen = new Set<string>();

  const add = (text: string) => {
    // A composed fragment is "its own source + its fragments", joined by blank
    // lines; split it back into definitions so shared ones de-duplicate.
    for (const part of text.split(/\n(?=\s*fragment\s)/)) {
      const definition = part.trim();
      if (definition && !seen.has(definition)) {
        seen.add(definition);
        definitions.push(definition);
      }
    }
  };

  add(source);
  for (const fragment of fragments) add(fragment);

  return definitions.join('\n\n');
}
