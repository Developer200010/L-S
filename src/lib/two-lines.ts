/** Splits text at the space nearest its middle, preferring a break after punctuation. */
export function twoLines(text: string): string[] {
  const middle = text.length / 2;
  const breaks = [...text.matchAll(/ /g)].map((match) => {
    const afterPunctuation = /[,.:;?!]/.test(text[match.index - 1] ?? "");
    return { at: match.index, cost: Math.abs(match.index - middle) - (afterPunctuation ? 5 : 0) };
  });
  if (!breaks.length) return [text];
  const { at } = breaks.reduce((best, next) => (next.cost < best.cost ? next : best));
  return [text.slice(0, at), text.slice(at + 1)];
}
