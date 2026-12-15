import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { heldRead as _$heldRead } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { spread as _$spread } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<form data-dm noValidate><div class=dm-grow>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div class=dm-fmx-done role=status><b></b><span class=dm-muted>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<div class=dm-fmx-h><b>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<div class=dm-fmx-ft><button type=submit class="dm-pill dm-primary dm-sm dm-fmx-go">`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-line dm-sm dm-fmx-ai">`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-shim>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div><span></span><div class=dm-fmx-ty role=group>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-er role=alert>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<i class=dm-fmx-dr role=img>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<label><span><!><!></span><!><!><!>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<textarea>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<input>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<em class="dm-fmx-c dm-num">/<!>`);
import { For, Show, createEffect, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useControllable, useReducedMotion } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { enter, Spin, Swap, Think, Tip, useGrow } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";

/** What a ref to the form can do */

/** A button whose words change eases to their width, with no room kept for the longer ones */
function useEaseWidth(el, key) {
  const reduce = useReducedMotion();
  let w = 0;
  let anim = null;
  createEffect(() => key(), () => {
    const button = el();
    if (!button) return;
    const w1 = button.offsetWidth,
      w0 = w;
    w = w1;
    if (!w0 || reduce() || Math.abs(w1 - w0) < .5) return;
    const cs = getComputedStyle(button);
    anim?.cancel();
    anim = button.animate([{
      width: w0 + 'px'
    }, {
      width: w1 + 'px'
    }], {
      duration: (parseFloat(cs.getPropertyValue('--dm-t')) || .34) * 1000,
      easing: cs.getPropertyValue('--dm-ease').trim() || 'ease'
    });
  });
}

/** A short form an agent can draft for you: fields that check themselves on submit, and a confirmation. The card grows with
    its messages and eases to the confirmation's height, keeping no room for either. */
export function Form(props) {
  const [vals, setVals] = useControllable(() => props.values, props.defaultValues ?? {}, v => props.onValuesChange?.(v));
  const [errors, setErrors] = createSignal({});
  const [ai, setAi] = createSignal([]);
  const [draft, setDraft] = createSignal('idle');
  const [message, setMessage] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [done, setDone] = createSignal(false);
  let own = null;
  const [outer, inner] = useGrow();
  let aiEl, goEl;
  useEaseWidth(() => aiEl, draft);
  useEaseWidth(() => goEl, busy);

  // a changed value clears its field's message, whoever changed it; while a draft runs, the text fields it fills are marked Drafted
  // until the person edits them
  let before = null;
  createEffect(() => ({
    vals: vals(),
    draft: draft()
  }), ({
    vals: cur,
    draft: d
  }) => {
    const was = before;
    before = cur;
    if (!was) return;
    const edited = own;
    own = null;
    const fields = props.fields ?? [];
    const changed = fields.filter(f => f.key !== edited && (was[f.key] ?? '') !== (cur[f.key] ?? '')).map(f => f.key);
    if (!changed.length) return;
    setErrors(e => Object.fromEntries(Object.entries(e).filter(([k]) => !changed.includes(k))));
    const filled = d === 'drafting' ? changed.filter(k => fields.find(f => f.key === k)?.type !== 'choice') : [];
    if (filled.length) setAi(a => [...new Set([...a, ...filled])]);
  });
  const set = (key, value) => {
    own = key;
    setVals({
      ...vals(),
      [key]: value
    });
    setErrors(({
      [key]: _,
      ...rest
    }) => rest);
    setAi(a => a.filter(k => k !== key));
  };
  const runDraft = async () => {
    if (!props.onDraft || draft() === 'drafting') return;
    setDraft('drafting');
    try {
      await props.onDraft();
    } finally {
      setDraft('drafted');
    }
    setMessage(props.draftedMessage ?? 'Review what the agent drafted');
  };
  onSettled(() => {
    props.ref?.({
      draft: runDraft
    });
  });
  const submit = async e => {
    e.preventDefault();
    if (busy()) return;
    const found = {
      ...errors()
    };
    for (const f of props.fields ?? []) {
      const msg = f.validate?.(vals()[f.key] ?? '', vals());
      if (msg && !found[f.key]) found[f.key] = msg;
    }
    setErrors(found);
    if ((props.fields ?? []).some(f => f.validate?.(vals()[f.key] ?? '', vals()))) {
      setMessage(props.invalidMessage ?? 'A few fields need a look');
      return;
    }
    setBusy(true);
    try {
      await props.onSubmit?.(vals());
    } catch (err) {
      setBusy(false);
      setMessage(err instanceof Error && err.message ? err.message : props.errorMessage ?? 'Something went wrong, try again');
      return;
    }
    setBusy(false);
    setDone(true);
  };
  const onFormSubmit = e => {
    e.preventDefault();
    if (done()) return;
    void submit(e);
  };
  const firstValue = () => {
    const fields = props.fields ?? [];
    return fields[0] ? vals()[fields[0].key] ?? '' : '';
  };
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild;
  _el$.addEventListener("submit", onFormSubmit);
  _$ref(() => outer, _el$);
  _$ref(() => inner, _el$2);
  _$insert(_el$2, (() => {
    var _c$ = _$memo(() => !!done());
    return () => _c$() ? (() => {
      var _el$3 = _tmpl$2(),
        _el$4 = _el$3.firstChild,
        _el$5 = _el$4.nextSibling;
      _$insert(_el$3, _$createComponent(Icon, {
        name: "ok",
        "class": "dm-enter"
      }), _el$4);
      _$spread(_el$4, () => enter(70), true);
      _$insert(_el$4, (() => {
        var _c$2 = _$memo(() => !!props.doneTitle);
        return () => _c$2() ? props.doneTitle(vals()) : `${firstValue()} created`;
      })());
      _$insert(_el$5, () => props.doneDetail ?? 'The agent is gathering references now');
      _$effect(() => _$readShallow(enter(140).style), (_v$, _$p) => {
        _$style(_el$5, _v$, _$p);
      });
      return _el$3;
    })() : [(() => {
      var _el$6 = _tmpl$3(),
        _el$7 = _el$6.firstChild;
      _$insert(_el$7, () => props.title ?? 'New project brief');
      _$insert(_el$6, (() => {
        var _c$3 = _$memo(() => !!props.onDraft);
        return () => _c$3() ? (() => {
          var _el$0 = _tmpl$5();
          _el$0._$$click = runDraft;
          var _ref$2 = aiEl;
          typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$0) : aiEl = _el$0;
          _$insert(_el$0, (() => {
            var _c$5 = _$memo(() => draft() === 'drafting');
            return () => _c$5() ? [_$createComponent(Think, {}), (() => {
              var _el$1 = _tmpl$6();
              _$insert(_el$1, () => props.draftingLabel ?? 'Drafting');
              return _el$1;
            })()] : [_$createComponent(Icon, {
              name: "spark",
              size: "xs"
            }), _$memo(() => props.draftLabel ?? 'Draft with agent')];
          })());
          return _el$0;
        })() : void 0;
      })(), null);
      return _el$6;
    })(), _$createComponent(For, {
      get each() {
        return props.fields;
      },
      keyed: f => f.key,
      children: f => _$memo(() => _$memo(() => f().type === 'choice')() ? (() => {
        var _el$10 = _tmpl$7(),
          _el$11 = _el$10.firstChild,
          _el$12 = _el$11.nextSibling;
        _$insert(_el$11, () => f().label);
        _$insert(_el$12, _$createComponent(For, {
          get each() {
            return f().options ?? [];
          },
          children: o => (() => {
            var _el$13 = _tmpl$8();
            _el$13._$$click = () => set(f().key, o.value);
            _$insert(_el$13, () => o.label);
            _$effect(() => ({
              e: o.tone,
              t: _$readShallow(cx('dm-chip dm-sm', vals()[f().key] === o.value && 'dm-on')),
              a: aria(vals()[f().key] === o.value ? 'true' : 'false')
            }), ({
              e,
              t,
              a
            }, _p$) => {
              e !== _p$?.e && _$setAttribute(_el$13, "data-tone", e);
              _$className(_el$13, t, _p$?.t);
              a !== _p$?.a && _$setAttribute(_el$13, "aria-pressed", a);
            });
            return _el$13;
          })()
        }));
        _$insert(_el$10, (() => {
          var _c$6 = _$memo(() => !!errors()[f().key]);
          return () => _c$6() ? (() => {
            var _el$14 = _tmpl$9();
            _$insert(_el$14, () => errors()[f().key]);
            return _el$14;
          })() : errors()[f().key];
        })(), null);
        _$effect(() => ({
          e: _$readShallow(cx('dm-fmx-f', !!errors()[f().key] && 'dm-bad', ai().includes(f().key) && 'dm-ai')),
          t: f().label
        }), ({
          e,
          t
        }, _p$) => {
          _$className(_el$10, e, _p$?.e);
          t !== _p$?.t && _$setAttribute(_el$12, "aria-label", t);
        });
        return _el$10;
      })() : (() => {
        var _el$15 = _tmpl$1(),
          _el$16 = _el$15.firstChild,
          _el$18 = _el$16.firstChild,
          _el$19 = _el$18.nextSibling,
          _el$20 = _el$16.nextSibling,
          _el$21 = _el$20.nextSibling,
          _el$22 = _el$21.nextSibling;
        _$insert(_el$16, () => f().label, _el$18);
        _$insert(_el$16, _$createComponent(Tip, {
          get label() {
            return props.draftedLabel ?? 'Drafted by the agent';
          },
          get off() {
            return !ai().includes(f().key);
          },
          get children() {
            var _el$17 = _tmpl$0();
            _$insert(_el$17, _$createComponent(Icon, {
              name: "spark",
              size: "xs"
            }));
            _$effect(() => props.draftedLabel ?? 'Drafted by the agent', _v$ => {
              _$setAttribute(_el$17, "aria-label", _v$);
            });
            return _el$17;
          }
        }), _el$19);
        _$insert(_el$15, (() => {
          var _c$7 = _$memo(() => f().type === 'textarea');
          return () => _c$7() ? (() => {
            var _el$23 = _tmpl$10();
            _el$23._$$input = e => set(f().key, e.currentTarget.value);
            _$effect(() => ({
              e: f().key,
              t: f().rows ?? 2,
              a: f().placeholder,
              o: f().maxLength,
              i: f().autoComplete,
              n: aria(errors()[f().key] ? 'true' : undefined),
              s: vals()[f().key] ?? '',
              h: _$heldRead()
            }), ({
              e,
              t,
              a,
              o,
              i,
              n,
              s,
              h
            }, _p$) => {
              e !== _p$?.e && _$setAttribute(_el$23, "name", e);
              t !== _p$?.t && _$setAttribute(_el$23, "rows", t);
              a !== _p$?.a && _$setAttribute(_el$23, "placeholder", a);
              o !== _p$?.o && _$setAttribute(_el$23, "maxlength", o);
              i !== _p$?.i && _$setAttribute(_el$23, "autocomplete", i);
              n !== _p$?.n && _$setAttribute(_el$23, "aria-invalid", n);
              (s !== _p$?.s || !h) && (_el$23.value = s ?? "");
            });
            return _el$23;
          })() : (() => {
            var _el$24 = _tmpl$11();
            _el$24._$$input = e => set(f().key, e.currentTarget.value);
            _$effect(() => ({
              e: f().key,
              t: f().placeholder,
              a: f().maxLength,
              o: f().autoComplete,
              i: aria(errors()[f().key] ? 'true' : undefined),
              n: vals()[f().key] ?? '',
              s: _$heldRead()
            }), ({
              e,
              t,
              a,
              o,
              i,
              n,
              s
            }, _p$) => {
              e !== _p$?.e && _$setAttribute(_el$24, "name", e);
              t !== _p$?.t && _$setAttribute(_el$24, "placeholder", t);
              a !== _p$?.a && _$setAttribute(_el$24, "maxlength", a);
              o !== _p$?.o && _$setAttribute(_el$24, "autocomplete", o);
              i !== _p$?.i && _$setAttribute(_el$24, "aria-invalid", i);
              (n !== _p$?.n || !s) && (_el$24.value = n ?? "");
            });
            return _el$24;
          })();
        })(), _el$20);
        _$insert(_el$15, (() => {
          var _c$8 = _$memo(() => !!(f().maxLength && f().type !== 'textarea'));
          return () => _c$8() ? (() => {
            var _el$25 = _tmpl$12(),
              _el$26 = _el$25.firstChild,
              _el$27 = _el$26.nextSibling;
            _$insert(_el$25, () => (vals()[f().key] ?? '').length, _el$26);
            _$insert(_el$25, () => f().maxLength, _el$27);
            return _el$25;
          })() : f().maxLength && f().type !== 'textarea';
        })(), _el$21);
        _$insert(_el$15, (() => {
          var _c$9 = _$memo(() => !!errors()[f().key]);
          return () => _c$9() ? (() => {
            var _el$28 = _tmpl$9();
            _$insert(_el$28, () => errors()[f().key]);
            return _el$28;
          })() : errors()[f().key];
        })(), _el$22);
        _$effect(() => _$readShallow(cx('dm-fmx-f', !!errors()[f().key] && 'dm-bad', ai().includes(f().key) && 'dm-ai')), (_v$, _$p) => {
          _$className(_el$15, _v$, _$p);
        });
        return _el$15;
      })())
    }), (() => {
      var _el$8 = _tmpl$4(),
        _el$9 = _el$8.firstChild;
      _$insert(_el$8, _$createComponent(Swap, {
        "class": "dm-fmx-ms dm-muted",
        get children() {
          return message();
        }
      }), _el$9);
      var _ref$ = goEl;
      typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$9) : goEl = _el$9;
      _$insert(_el$9, (() => {
        var _c$4 = _$memo(() => !!busy());
        return () => _c$4() ? [_$createComponent(Spin, {}), (() => {
          var _el$29 = _tmpl$6();
          _$insert(_el$29, () => props.submittingLabel ?? 'Creating');
          return _el$29;
        })()] : props.submitLabel ?? 'Create brief';
      })());
      return _el$8;
    })()];
  })());
  _$effect(() => _$readShallow(cx('dm-fmx dm-panel dm-growing', props.className)), (_v$, _$p) => {
    _$className(_el$, _v$, _$p);
  });
  return _el$;
}
_$delegateEvents(["click", "input"]);
