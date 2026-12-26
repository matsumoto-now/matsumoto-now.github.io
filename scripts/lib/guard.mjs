/** Refuse to replace good data with a sudden, much smaller set: a renamed column
 *  or a half-served file looks exactly like "everything closed".
 *
 *  Throws when any count is zero, or fell below `keep` of the previous one. If
 *  the drop is real, delete the old JSON and run the script again. */
export function assertNotShrunk(counts, previous, keep = 0.8) {
  const bad = Object.entries(counts).filter(([key, n]) => !(n > 0) || n < (previous?.[key] ?? 0) * keep);
  if (!bad.length) return;
  const list = bad.map(([key, n]) => `${key} ${previous?.[key] ?? '?'} → ${n}`).join(', ');
  throw new Error(`refusing to overwrite good data: ${list}`);
}
