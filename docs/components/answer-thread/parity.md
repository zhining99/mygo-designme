# answer-thread parity

This card is the gallery's **complete turn** example: the person's message and
the agent's entire answer in one 440px card. Upstream has no one-to-one
original — there is no single `AnswerThread.tsx` to port. Instead the card
composes the same visual language as the four upstream components it draws
from, at the pinned commit
`bydesignme/designme-dev@4af23ba27e97c8df09dd8acde2e8dd5f71e11771`:

- `LiveAnswer` — `packages/react/src/components/live-answer/{LiveAnswer.tsx,live-answer.css}`
- `Thinking` — `packages/react/src/components/thinking/{Thinking.tsx,thinking.css}`
- `TraceView` — `packages/react/src/components/trace-view/{TraceView.tsx,trace-view.css}`
- `ReasoningTrail` — `packages/react/src/components/reasoning-trail/{ReasoningTrail.tsx,reasoning-trail.css}`

The native sources it reuses are [`live-answer/`](../../../components/live-answer/),
[`thinking/`](../../../components/thinking/), [`trace-view/`](../../../components/trace-view/) and
[`reasoning-trail/`](../../../components/reasoning-trail/). The right-aligned message card
keeps the shared `.dm-bub` language of Composer
([`composer/composer.go`](../../../components/composer/composer.go) `messageBubble`:
`designme.css:280`), so the bubble and its file chip look the same as the
message above the composer.

## Layer mapping

| Layer | Upstream source | Native evidence |
| --- | --- | --- |
| Person's message and file chip | Composer's `.dm-bub`: 14px/1.45, pad 9×13, max 374px; Blueprint uses `--dm-chip` + hairline | Same max width, 16px padding (the card's own inset), `t.Hover` / `t.Chip`, `t.RadiusCard` |
| Agent header | No upstream original; LiveAnswer's meta line typography | 22px accent mark, 13.5px/500 model, 12px muted meta |
| Thinking block | Thinking's header mark and title; LiveAnswer's folded Thoughts toggle | 13.5px muted toggle, chevron −90° closed, 13px/1.5 muted lines behind a 50% `--dm-rail` hairline |
| Tool calls | TraceView's tool spans (icon, name, input) plus the running state | 24px chip icon, 13px name, 11.5px mono argument, `Done` tick or spinner with a live `Running · Ns` clock |
| Reasoning trail | ReasoningTrail's plan rows: numbered mark column, 13.5px labels, 1px rail at the mark centre | 17px numbered marker, 13px labels, 1px `t.Line` connector; Blueprint's rail is a 1px dash (`designme.css:98`) |
| Answer text and citation | LiveAnswer's paragraphs and citation chip: 14px/1.65, chip 15px high, 10.5px/500 | Same sizes; hover/selected uses `--dm-accent-bg` / `--dm-accent-fg` (`live-answer.css:27-29`) |
| Footer sources and actions | LiveAnswer's numbered source badges and 28px action buttons; AnswerActionBar's icon-button row | 18px numbered chips, 28px icon buttons with `--dm-row` hover, copy→check, paired thumbs |

Colors and radii are not hardcoded: every layer reads `tokens.Theme`, so the
same card renders in all six style/mode pairs. Layout settles at 440 × ~630
(Blueprint 632.6, Soft and Studio 630.6 at 440px in `ui.NewTester`).

## Motion

| Scenario | Upstream reference | Native |
| --- | --- | --- |
| Thinking fold | Thinking / LiveAnswer fold with the style's `--dm-t` | `ui.Show` + `s.Enter/Exit(Opacity, Y)` with `motion.Transition(t, "in", …)`; chevron rotate on `"base"` |
| Citation hover | `--dm-t-fast` color swap (`designme.css:71`) | `ui.Animate(motion.Transition(t, "fast", {Colors: true}))` |
| Tool row hover | TraceView row hover | `"fast"` colors transition over `s.Hover(t.Row)` |
| Action buttons | LiveAnswer's `.dm-ib` hover/press | `"fast"` colors, `s.Hover`/`s.Pressed`, icon morph on `"in"` |
| Running clock | TraceView's running duration | `c.After(time.Second, …)` advances the `Live.Elapsed` signal; it stops with the component |

## Differences (not hidden)

- There is no upstream complete-turn card, so spacing between layers (14px)
  and the 16px card inset are chosen to compose the four components, not
  transcribed from a single stylesheet.
- The agent header, its mark and the "1.8s · 2,140 tokens" line have no
  upstream element; they follow LiveAnswer's muted-meta typography.
- Tool rows are a compact reading of TraceView's spans, not its waterfall:
  no time axis, no latency bars. Tool names, arguments and the running state
  keep TraceView's meaning.
- The reasoning trail shows only the decisions, not ReasoningTrail's plan
  details, sources or edits tabs.
- The footer action bar uses LiveAnswer's 28px icon buttons rather than
  embedding `AnswerActionBar`'s versions and read-aloud controls; copy, retry
  and the thumbs pair are the actions this card needs.
- No brand artwork is embedded. The attachment uses the neutral frame glyph,
  and the agent mark is a neutral radar glyph in the accent tint.

## Tests

`go test -count=1 ./components/answer-thread/` renders all six style/mode pairs without
panicking and with non-empty text, toggles the thinking disclosure through the
real `ui.Tester`, hovers the inline citation and checks the `CitationHover`
signal, and advances the tester clock to prove the running tool row shows a
non-zero `Elapsed`.
