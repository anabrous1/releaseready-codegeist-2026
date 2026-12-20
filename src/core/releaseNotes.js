// Deterministic release-notes draft builder (pure, offline-testable).
// Groups done issues by type; open issues are listed as known limitations,
// never silently dropped. Sorted by priority weight, then key, so the same
// scope always drafts byte-identical notes.

const PRIORITY_WEIGHT = { highest: 0, high: 1, medium: 2, low: 3, lowest: 4 };
const byPriorityThenKey = (a, b) =>
  (PRIORITY_WEIGHT[String(a.priority ?? '').toLowerCase()] ?? 2) -
    (PRIORITY_WEIGHT[String(b.priority ?? '').toLowerCase()] ?? 2) ||
  String(a.key).localeCompare(String(b.key));

export function buildReleaseNotes({ release, issues = [], verdict = null, score = null, receiptId = null }) {
  const done = issues.filter((i) => String(i.statusCategory).toLowerCase() === 'done');
  const open = issues.filter((i) => String(i.statusCategory).toLowerCase() !== 'done')
    .sort(byPriorityThenKey);
  const byType = new Map();
  for (const issue of [...done].sort(byPriorityThenKey)) {
    const type = issue.type || 'Other';
    if (!byType.has(type)) byType.set(type, []);
    byType.get(type).push(issue);
  }

  const lines = [`# Release notes — ${release}`, ''];
  if (verdict) lines.push(`ReleaseReady verdict at draft time: **${verdict}**` +
    (score != null ? ` (score ${score}/100)` : '') +
    (receiptId ? ` · evidence receipt ${receiptId}` : '') + '.', '');
  lines.push(`${done.length} change(s) shipping · ${open.length} known limitation(s) not in this release.`, '');
  const highlights = [...done].sort(byPriorityThenKey)
    .filter((i) => ['highest', 'high'].includes(String(i.priority ?? '').toLowerCase()));
  if (highlights.length) {
    lines.push('## Highlights', '');
    for (const issue of highlights) lines.push(`- ${issue.key}: ${issue.summary ?? '(no summary)'}`);
    lines.push('');
  }
  if (done.length === 0) lines.push('_No completed issues in scope yet._', '');
  for (const [type, group] of [...byType.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    lines.push(`## ${type}`, '');
    for (const issue of group) lines.push(`- ${issue.key}: ${issue.summary ?? '(no summary)'}`);
    lines.push('');
  }
  if (open.length) {
    lines.push('## Known limitations / not in this release', '');
    for (const issue of open) {
      lines.push(`- ${issue.key}: ${issue.summary ?? '(no summary)'} (${issue.priority ?? 'no priority'})`);
    }
    lines.push('');
  }
  return lines.join('\n');
}
