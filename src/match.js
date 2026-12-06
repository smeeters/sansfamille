// Recherche de la source probable d'un orphelin : scores de nom, purs et testables.

export const MIN_SCORE = 0.55;          // en dessous, un composant n'est pas proposé
export const LEAF_SCORE = 0.8;          // même nom de feuille, chemin différent

const stripAcc = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
export const norm = (t) => stripAcc(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function bigrams(t) {
  const x = ' ' + t + ' ';
  const m = new Map();
  for (let i = 0; i < x.length - 1; i++) { const g = x.slice(i, i + 2); m.set(g, (m.get(g) || 0) + 1); }
  return m;
}

/** Coefficient de Dice sur les bigrammes (0..1). */
export function dice(a, b) {
  let inter = 0, na = 0, nb = 0;
  a.forEach((v) => (na += v)); b.forEach((v) => (nb += v));
  a.forEach((v, k) => { if (b.has(k)) inter += Math.min(v, b.get(k)); });
  return na + nb ? (2 * inter) / (na + nb) : 0;
}

/** « Chemin / Nom » -> { name, path } */
export function splitName(full) {
  const parts = full.split(' / ');
  return { name: parts[parts.length - 1], path: parts.slice(0, -1).join(' / ') };
}

/** Entrée d'index pour un composant de bibliothèque. */
export function makeEntry(path, name) {
  const full = (path ? path + ' / ' : '') + name;
  return { full, leaf: norm(name), bi: bigrams(norm(full)) };
}

/** Score 0..1 entre le nom complet d'un orphelin et une entrée d'index. */
export function scoreName(orphanName, entry) {
  const bi = bigrams(norm(orphanName));
  const leaf = norm(splitName(orphanName).name);
  return Math.max(dice(bi, entry.bi), entry.leaf === leaf ? LEAF_SCORE : 0);
}

/** Niveau de confiance affiché : jamais « élevé », une source approchée reste à confirmer. */
export function confidenceFor(score, nodes, orphanNodes) {
  return score >= 0.85 && nodes === orphanNodes ? 'medium' : 'low';
}
