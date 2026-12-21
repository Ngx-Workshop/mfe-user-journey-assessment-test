# Learner assessment migration

Implemented locally on 2026-12-20. Hosted verification remains open.

[Spec](spec.md) · [Plan](plan.md) · [Tasks](tasks.md)

## Delivered behavior

The catalog, subject entry, checkpoints, runner, review, results and history
follow the Academy and Rewind designs. The shell owns branding. The journey
shows recovery controls only when needed. Static Figma artwork uses a single
SVG per theme family. The directory keeps transient filters in its scoped VM.
The existing store and runner still manage access, drafts and submission.
App and the catalog views exceed the suggested line target because they
include scoped responsive styles alongside their templates.

## Acceptance and verification evidence

| Scenario | Method | Outcome |
| --- | --- | --- |
| AC-001 | Chrome and catalog spec with 84 synthetic subjects | All four theme variants, ten rows per page, final page, search, filter reset and empty state verified. |
| AC-002 | Local preview and HTTP-backed component tests | Checked entry, saved, completed and locked states, multiple definitions, history and accuracy. |
| AC-003 | Chrome and runner tests | Keyboard selection, save and exit, resume at question three, edit and review passed. Simulated a failed PATCH and retried with the rendered button. |
| AC-004 | Local scoring and router tests | Rust scored 2 of 3 with feedback. The router harness confirmed direct launch, results and explicit return to Workshops. |
| Production | npm run build -- --configuration production --output-path dist/learner-verification | Passed. Checked remoteEntry.js and SVG output. |
| Types | tsc -p tsconfig.app.json --noEmit --noUnusedLocals --noUnusedParameters and tsc -p tsconfig.spec.json --noEmit | Passed. |
| Angular | Karma and Jasmine in Chrome | 45 passed. The headless launcher failed to start here, so Chrome connected directly to a local Karma runner. |

Browser checks used a local production build, the real assessment service and
an isolated disposable database. A temporary copy of the service preview
replaced an obsolete subject enum, seeded extra sections and served deep links.
It was shut down after verification. Checks included desktop and 360 and
390 pixel widths. No live learner data was changed.

## Contract and consumer handoff

No API, federation, dependency or sibling repository changes are required.
Deploy the entire static output. The host owns the theme and workshop route.
The assessment DTO has no purpose field, so the journey uses the linked
definition and valid workshop destination for checkpoints and treats other
level-one attempts as subject entry. Results precede the optional return,
consistent with the route tests. Workshops owns completion.

## Remaining work and context

T001–T004 are complete locally. After release, verify the signed-in shell,
remote artwork paths, deep links and return to a real workshop. The feature
index, architecture and development notes describe this migration.
