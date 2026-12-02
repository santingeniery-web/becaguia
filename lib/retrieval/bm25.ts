import { tokenize } from "./normalize";

export interface IndexedDoc<T> {
  item: T;
  fields: Array<{ text: string; weight: number }>;
}

interface Posting {
  tf: Map<string, number>;
  length: number;
}

/** BM25 con pesos por campo. Suficiente y eficiente para unos cientos de registros. */
export class Bm25Index<T> {
  private postings: Posting[] = [];
  private df = new Map<string, number>();
  private avgLength = 0;
  private readonly k1 = 1.4;
  private readonly b = 0.7;

  constructor(private readonly docs: IndexedDoc<T>[]) {
    let total = 0;
    for (const doc of docs) {
      const tf = new Map<string, number>();
      let length = 0;
      for (const field of doc.fields) {
        for (const token of tokenize(field.text)) {
          tf.set(token, (tf.get(token) ?? 0) + field.weight);
          length += field.weight;
        }
      }
      for (const token of tf.keys()) this.df.set(token, (this.df.get(token) ?? 0) + 1);
      this.postings.push({ tf, length });
      total += length;
    }
    this.avgLength = docs.length ? total / docs.length : 0;
  }

  search(query: string, limit = 6): Array<{ item: T; score: number }> {
    const terms = [...new Set(tokenize(query))];
    if (!terms.length) return [];
    const n = this.docs.length;
    const results: Array<{ item: T; score: number }> = [];
    this.postings.forEach((posting, i) => {
      let score = 0;
      for (const term of terms) {
        const f = posting.tf.get(term);
        if (!f) continue;
        const df = this.df.get(term) ?? 0;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        score += idf * ((f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * posting.length) / this.avgLength)));
      }
      if (score > 0) results.push({ item: this.docs[i].item, score });
    });
    return results.sort((a, b) => b.score - a.score).slice(0, limit);
  }
}
