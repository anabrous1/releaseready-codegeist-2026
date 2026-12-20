// Write contract — the trust boundary for CREATE actions, as pure logic.
// Analysis is free; writing asks first, and the ask is enforced in code,
// not only in the agent prompt: a CREATE handler that does not receive an
// explicit affirmative confirmation performs ZERO writes and returns a
// preview the agent can show the human. Idempotency planning also lives
// here so it is unit-tested offline; src/index.js only executes the plan.
//
// Honest limits: idempotency is check-then-create against existing
// titles/summaries, so two simultaneous confirmed requests could race;
// no concurrency guarantee is claimed. Confirmation is the human's
// explicit yes relayed by the agent as confirmed=true.

export function writeGate(payload = {}) {
  const confirmed = payload.confirmed === true || payload.confirmed === 'true';
  return confirmed
    ? { allowed: true }
    : { allowed: false, needsConfirmation: true,
        note: 'No write performed. Show the preview, ask the human for an explicit yes, then call again with confirmed=true.' };
}

// Checklist plan: one task per non-green gate, skipping summaries that
// already exist for THIS version. A different version's tasks never
// suppress this version's (the version is part of the summary key).
export function checklistPlan(result, versionName, existingSummaries = []) {
  const existing = new Set(existingSummaries);
  const toCreate = [], skipped = [];
  for (const item of result.checklist ?? []) {
    const summary = `[ReleaseReady ${versionName}] ${item.title}`;
    (existing.has(summary) ? skipped : toCreate).push({ ...item, summary });
  }
  return { toCreate, skipped: skipped.map((i) => i.summary) };
}

// Release-notes draft plan: create only when no page with the exact
// draft title exists yet.
export function draftPlan(versionName, existingTitles = []) {
  const title = `Release notes — ${versionName} (draft)`;
  return { title, create: !existingTitles.includes(title) };
}
