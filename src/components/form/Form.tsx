import { For, Show, createEffect, createSignal, onSettled, type JSX } from 'solid-js';
import { cx } from '../../lib/cx';
import { useControllable, useReducedMotion } from '../../lib/hooks';
import { Icon } from '../../lib/icons';
import { enter, Spin, Swap, Think, Tip, useGrow } from '../../lib/motion';
import '../../designme.css';
import './form.css';
import { aria } from '../../lib/aria';

export type FormValues = Record<string, string>;

/** What a ref to the form can do */
export interface FormHandle {
  /** Runs onDraft as if "Draft with agent" were pressed, with the same Drafting state and drafted marks */
  draft: () => Promise<void>;
}

export interface FormField {
  key: string;
  /** Like "Project name" */
  label: string;
  /** text (the default), textarea, or choice: a row of chips that picks one */
  type?: 'text' | 'textarea' | 'choice';
  placeholder?: string;
  /** Shows a counter like 0/40 and stops typing there */
  maxLength?: number;
  /** Rows for a textarea. Defaults to 2 */
  rows?: number;
  /** The chips of a choice field. A `tone` gives the option its core tag colour: a dot in it at rest, and its tint and text colour once picked */
  options?: { value: string; label: string; tone?: 'b' | 'l' | 'm' | 'p' | 'r' | 'y' | 'k' | 't' }[];
  autoComplete?: string;
  /** Returns the message to show when the value won't do, like "Give it a name". Checked on submit */
  validate?: (value: string, values: FormValues) => string | false | null | undefined;
}

export interface FormProps {
  /** Defaults to "New project brief" */
  title?: JSX.Element;
  fields: FormField[];
  /** The values by field key. Leave it out to let the fields hold their own */
  values?: FormValues;
  defaultValues?: FormValues;
  onValuesChange?: (values: FormValues) => void;
  /** Adds "Draft with agent". Fill the values in while the promise runs; the fields it fills get a small sparkle after their label until someone edits them */
  onDraft?: () => void | Promise<void>;
  draftLabel?: string;
  draftingLabel?: string;
  /** The sparkle's tooltip and its name for screen readers. Defaults to "Drafted by the agent" */
  draftedLabel?: string;
  /** Shown beside the submit button after a draft. Defaults to "Review what the agent drafted" */
  draftedMessage?: string;
  /** Called with the values once every field passes. Return a promise and the button shows a spinner and submittingLabel until it settles */
  onSubmit?: (values: FormValues) => void | Promise<void>;
  submitLabel?: string;
  /** On the button while onSubmit's promise runs. Defaults to "Creating" */
  submittingLabel?: string;
  /** Shown beside the submit button when a field needs a look */
  invalidMessage?: string;
  /** Shown when onSubmit rejects without a message of its own */
  errorMessage?: string;
  /** The line after a submit. Defaults to "<first field> created" */
  doneTitle?: (values: FormValues) => JSX.Element;
  doneDetail?: JSX.Element;
  className?: string;
  /** Gives access to draft(), to start the agent's draft without a click */
  ref?: (handle: FormHandle) => void;
}

/** A button whose words change eases to their width, with no room kept for the longer ones */
function useEaseWidth(el: () => HTMLElement | undefined, key: () => unknown) {
  const reduce = useReducedMotion();
  let w = 0;
  let anim: Animation | null = null;
  createEffect(() => key(), () => {
    const button = el(); if (!button) return;
    const w1 = button.offsetWidth, w0 = w; w = w1;
    if (!w0 || reduce() || Math.abs(w1 - w0) < .5) return;
    const cs = getComputedStyle(button);
    anim?.cancel();
    anim = button.animate([{ width: w0 + 'px' }, { width: w1 + 'px' }], { duration: (parseFloat(cs.getPropertyValue('--dm-t')) || .34) * 1000, easing: cs.getPropertyValue('--dm-ease').trim() || 'ease' });
  });
}

/** A short form an agent can draft for you: fields that check themselves on submit, and a confirmation. The card grows with
    its messages and eases to the confirmation's height, keeping no room for either. */
export function Form(props: FormProps) {
  const [vals, setVals] = useControllable(() => props.values, props.defaultValues ?? {}, v => props.onValuesChange?.(v));
  const [errors, setErrors] = createSignal<Record<string, string>>({});
  const [ai, setAi] = createSignal<string[]>([]);
  const [draft, setDraft] = createSignal<'idle' | 'drafting' | 'drafted'>('idle');
  const [message, setMessage] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [done, setDone] = createSignal(false);
  let own: string | null = null;
  const [outer, inner] = useGrow<HTMLFormElement>();
  let aiEl: HTMLButtonElement | undefined, goEl: HTMLButtonElement | undefined;
  useEaseWidth(() => aiEl, draft);
  useEaseWidth(() => goEl, busy);

  // a changed value clears its field's message, whoever changed it; while a draft runs, the text fields it fills are marked Drafted
  // until the person edits them
  let before: FormValues | null = null;
  createEffect(
    () => ({ vals: vals(), draft: draft() }),
    ({ vals: cur, draft: d }) => {
      const was = before; before = cur;
      if (!was) return;
      const edited = own; own = null;
      const fields = props.fields ?? [];
      const changed = fields.filter(f => f.key !== edited && (was[f.key] ?? '') !== (cur[f.key] ?? '')).map(f => f.key);
      if (!changed.length) return;
      setErrors(e => Object.fromEntries(Object.entries(e).filter(([k]) => !changed.includes(k))));
      const filled = d === 'drafting' ? changed.filter(k => fields.find(f => f.key === k)?.type !== 'choice') : [];
      if (filled.length) setAi(a => [...new Set([...a, ...filled])]);
    },
  );

  const set = (key: string, value: string) => {
    own = key;
    setVals({ ...vals(), [key]: value });
    setErrors(({ [key]: _, ...rest }) => rest);
    setAi(a => a.filter(k => k !== key));
  };

  const runDraft = async () => {
    if (!props.onDraft || draft() === 'drafting') return;
    setDraft('drafting');
    try { await props.onDraft(); } finally { setDraft('drafted'); }
    setMessage(props.draftedMessage ?? 'Review what the agent drafted');
  };
  onSettled(() => { props.ref?.({ draft: runDraft }); });

  const submit = async (e: Event) => {
    e.preventDefault();
    if (busy()) return;
    const found = { ...errors() };
    for (const f of props.fields ?? []) { const msg = f.validate?.(vals()[f.key] ?? '', vals()); if (msg && !found[f.key]) found[f.key] = msg; }
    setErrors(found);
    if ((props.fields ?? []).some(f => f.validate?.(vals()[f.key] ?? '', vals()))) { setMessage(props.invalidMessage ?? 'A few fields need a look'); return; }
    setBusy(true);
    try { await props.onSubmit?.(vals()); } catch (err) { setBusy(false); setMessage(err instanceof Error && err.message ? err.message : (props.errorMessage ?? 'Something went wrong, try again')); return; }
    setBusy(false); setDone(true);
  };
  const onFormSubmit = (e: Event) => {
    e.preventDefault();
    if (done()) return;
    void submit(e);
  };

  const firstValue = () => { const fields = props.fields ?? []; return fields[0] ? vals()[fields[0].key] ?? '' : ''; };

  return (
    <form ref={outer} data-dm="" class={cx('dm-fmx dm-panel dm-growing', props.className)} noValidate onSubmit={onFormSubmit}>
      <div ref={inner} class="dm-grow">
        <Show
          when={done()}
          fallback={
            <>
              <div class="dm-fmx-h">
                <b>{props.title ?? 'New project brief'}</b>
                <Show when={props.onDraft}>
                  <button ref={aiEl} type="button" class="dm-pill dm-line dm-sm dm-fmx-ai" onClick={runDraft}>
                    {draft() === 'drafting'
                      ? <><Think /><span class="dm-shim">{props.draftingLabel ?? 'Drafting'}</span></>
                      : <><Icon name="spark" size="xs" />{props.draftLabel ?? 'Draft with agent'}</>}
                  </button>
                </Show>
              </div>
              <For each={props.fields} keyed={f => f.key}>
                {(f) => (
                  <Show
                    when={f().type === 'choice'}
                    fallback={
                      <label class={cx('dm-fmx-f', !!errors()[f().key] && 'dm-bad', ai().includes(f().key) && 'dm-ai')}>
                        <span>{f().label}<Tip label={props.draftedLabel ?? 'Drafted by the agent'} off={!ai().includes(f().key)}><i class="dm-fmx-dr" role="img" aria-label={props.draftedLabel ?? 'Drafted by the agent'}><Icon name="spark" size="xs" /></i></Tip></span>
                        {f().type === 'textarea'
                          ? <textarea name={f().key} rows={f().rows ?? 2} placeholder={f().placeholder} maxlength={f().maxLength} autocomplete={f().autoComplete} aria-invalid={aria(errors()[f().key] ? 'true' : undefined)} value={vals()[f().key] ?? ''} onInput={e => set(f().key, e.currentTarget.value)} />
                          : <input name={f().key} placeholder={f().placeholder} maxlength={f().maxLength} autocomplete={f().autoComplete} aria-invalid={aria(errors()[f().key] ? 'true' : undefined)} value={vals()[f().key] ?? ''} onInput={e => set(f().key, e.currentTarget.value)} />}
                        {f().maxLength && f().type !== 'textarea' && <em class="dm-fmx-c dm-num">{(vals()[f().key] ?? '').length}/{f().maxLength}</em>}
                        {errors()[f().key] && <span class="dm-er" role="alert">{errors()[f().key]}</span>}
                      </label>
                    }
                  >
                    <div class={cx('dm-fmx-f', !!errors()[f().key] && 'dm-bad', ai().includes(f().key) && 'dm-ai')}>
                      <span>{f().label}</span>
                      <div class="dm-fmx-ty" role="group" aria-label={f().label}>
                        <For each={f().options ?? []}>
                          {(o) => <button type="button" data-tone={o.tone} class={cx('dm-chip dm-sm', vals()[f().key] === o.value && 'dm-on')} aria-pressed={aria(vals()[f().key] === o.value ? 'true' : 'false')} onClick={() => set(f().key, o.value)}>{o.label}</button>}
                        </For>
                      </div>
                      {errors()[f().key] && <span class="dm-er" role="alert">{errors()[f().key]}</span>}
                    </div>
                  </Show>
                )}
              </For>
              <div class="dm-fmx-ft">
                <Swap class="dm-fmx-ms dm-muted">{message()}</Swap>
                <button ref={goEl} type="submit" class="dm-pill dm-primary dm-sm dm-fmx-go">
                  {busy()
                    ? <><Spin /><span class="dm-shim">{props.submittingLabel ?? 'Creating'}</span></>
                    : props.submitLabel ?? 'Create brief'}
                </button>
              </div>
            </>
          }
        >
          <div class="dm-fmx-done" role="status">
            <Icon name="ok" class="dm-enter" />
            <b {...enter(70)}>{props.doneTitle ? props.doneTitle(vals()) : `${firstValue()} created`}</b>
            <span class="dm-muted" style={enter(140).style}>{props.doneDetail ?? 'The agent is gathering references now'}</span>
          </div>
        </Show>
      </div>
    </form>
  );
}
