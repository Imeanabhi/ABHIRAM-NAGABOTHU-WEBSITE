export type Token = { text: string; id: number };

/** Word-level tokenizer: words and punctuation, with ids from a sorted vocabulary. */
export function tokenize(text: string): Token[] {
  const words = text.match(/[\p{L}\p{N}]+(?:['’]\p{L}+)*|[^\s\p{L}\p{N}]/gu) ?? [];
  const vocabulary = new Map([...new Set(words)].sort().map((word, id) => [word, id]));
  return words.map((word) => ({ text: word, id: vocabulary.get(word)! }));
}

/** Number of sliding-window positions that still have a next token to predict. */
export const windowCount = (tokens: number, size: number) => Math.max(0, tokens - size);
