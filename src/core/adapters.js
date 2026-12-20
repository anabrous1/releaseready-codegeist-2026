// Pure REST-shape adapters: raw Jira/Confluence JSON -> gate-engine facts.
// Kept dependency-free so the full pipeline (raw API shape -> verdict) is
// regression-tested offline with realistic synthetic fixtures. The Forge
// handlers in src/index.js only fetch; every mapping decision lives here.

// Browse URL derived from the issue's own API self link, so evidence links
// point at the real site without a configured base URL. https only.
export function browseUrl(self, key) {
  try {
    const u = new URL(String(self ?? ''));
    if (u.protocol !== 'https:' || !key) return null;
    return `${u.origin}/browse/${encodeURIComponent(key)}`;
  } catch { return null; }
}

export function mapJiraIssue(issue = {}) {
  const f = issue.fields ?? {};
  return {
    key: issue.key,
    id: issue.id,
    summary: f.summary ?? '(no summary)',
    type: f.issuetype?.name ?? 'Other',
    statusCategory: f.status?.statusCategory?.key ?? 'new',
    priority: f.priority?.name ?? 'Medium',
    assignee: f.assignee?.displayName ?? null,
    dueDate: f.duedate ?? null,
    labels: Array.isArray(f.labels) ? f.labels : [],
    url: browseUrl(issue.self, issue.key),
    dev: null,
  };
}

// Confluence page -> docs fact. Accepts v2 page shape, v1 content shape,
// and CQL-search wrapper shape ({content: {...}}). Freshness from
// version.when (v1/search) or version.createdAt (v2); unknown = stale.
export function mapConfluencePage(raw = {}, nowMs = Date.now(), linksBase = null) {
  const page = raw.content ?? raw;
  const webui = page._links?.webui ?? raw._links?.webui;
  const base = linksBase ?? page._links?.base ?? raw._links?.base ?? null;
  let url = null;
  if (webui && base) {
    // Confluence _links.base already ends in /wiki and webui is /spaces/…,
    // so concatenate — URL resolution would drop the /wiki prefix.
    try {
      const u = new URL(webui.startsWith('http') ? webui
        : `${String(base).replace(/\/$/, '')}${webui.startsWith('/') ? '' : '/'}${webui}`);
      if (u.protocol === 'https:') url = u.toString();
    } catch { url = null; }
  }
  return {
    title: page.title ?? '(untitled page)',
    updatedDaysAgo: (page.version?.when ?? page.version?.createdAt)
      ? Math.max(0, Math.floor((nowMs - new Date(page.version.when ?? page.version.createdAt).getTime()) / 86400000))
      : 999,
    url,
  };
}

// Dev-status detail payloads -> dev fact. Defensive: shapes vary by the
// connected dev tool, so anything unrecognised degrades to zeroes/null.
export function mapDevStatus(prDetail, buildDetail) {
  if (!prDetail) return null;
  const prs = Array.isArray(prDetail.pullRequests) ? prDetail.pullRequests : [];
  const builds = Array.isArray(buildDetail?.builds) ? buildDetail.builds : [];
  const status = (p) => String(p?.status ?? p?.state ?? '').toUpperCase();
  return {
    prsOpen: prs.filter((p) => status(p) === 'OPEN').length,
    prsMerged: prs.filter((p) => status(p) === 'MERGED').length,
    buildsFailed: builds.filter((b) => /FAIL/.test(status(b))).length,
  };
}
