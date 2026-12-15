import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<span class=dm-num>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-ok>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-sm dm-aib-go">Retry`),
  _tmpl$5 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-primary dm-sm dm-aib-go">Approve`),
  _tmpl$6 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><div class=dm-aib-h><span class=dm-aib-hi aria-hidden=true></span><b></b></div><div>`),
  _tmpl$7 = /*#__PURE__*/_$template(`<section class=dm-aib-g><div class=dm-aib-gh><span></span><span class=dm-n></span></div><div class=dm-aib-gl role=list>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<div role=listitem><span class=dm-aib-av aria-hidden=true></span><span class=dm-aib-t><b>`);
import { createEffect, createMemo, For, Match, onSettled, Show, Switch } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { useReducedMotion, useSeconds } from "../../lib/hooks.js";
import { Icon } from "../../lib/icons.js";
import { avatarInk, enter, Spin, Swap, Tip, useGrow } from "../../lib/motion.js";
import { useHoverGlide } from "../../lib/glide.js";
const GROUPS = [['needs', 'Needs you'], ['running', 'Running'], ['done', 'Done']];
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function Right(props) {
  // it plays its entrance when it mounts after the first render, as a run changes group, and not again on each clock tick
  const e = props.fresh ? enter() : undefined;
  var _el$ = _tmpl$3();
  _$insert(_el$, _$createComponent(Switch, {
    get children() {
      return [_$createComponent(Match, {
        get when() {
          return props.group === 'needs';
        },
        get children() {
          return _$memo(() => _$memo(() => !!(props.fail && !!props.onRetry))() ? (() => {
            var _el$5 = _tmpl$4(),
              _el$6 = _el$5.firstChild;
            _el$5._$$click = () => props.onRetry?.(props.run.id);
            _$insert(_el$5, _$createComponent(Icon, {
              name: "refresh",
              size: "xs"
            }), _el$6);
            _$effect(() => `Retry ${props.run.title}`, _v$ => {
              _$setAttribute(_el$5, "aria-label", _v$);
            });
            return _el$5;
          })() : _$createComponent(Show, {
            get when() {
              return _$memo(() => !props.fail)() && !!props.onApprove;
            },
            get children() {
              var _el$7 = _tmpl$5();
              _el$7._$$click = () => props.onApprove?.(props.run.id);
              _$effect(() => `Approve ${props.run.title}`, _v$ => {
                _$setAttribute(_el$7, "aria-label", _v$);
              });
              return _el$7;
            }
          }));
        }
      }), _$createComponent(Match, {
        get when() {
          return props.group === 'running';
        },
        get children() {
          return [_$createComponent(Spin, {}), (() => {
            var _el$2 = _tmpl$();
            _$insert(_el$2, () => clock(props.secs));
            return _el$2;
          })()];
        }
      }), _$createComponent(Match, {
        get when() {
          return props.group === 'done';
        },
        get children() {
          return [(() => {
            var _el$3 = _tmpl$2();
            _$insert(_el$3, _$createComponent(Icon, {
              name: "ok",
              size: "xs"
            }));
            return _el$3;
          })(), (() => {
            var _el$4 = _tmpl$3();
            _$insert(_el$4, () => props.run.ended);
            return _el$4;
          })()];
        }
      })];
    }
  }));
  _$effect(() => ({
    e: _$readShallow(cx('dm-aib-r', e?.className)),
    t: _$readShallow(e?.style)
  }), ({
    e,
    t
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
  });
  return _el$;
}

/** Every agent run in one list, grouped as Needs you, Running and Done, with live clocks on the running ones. Approve
    starts a run that waits for you and Retry tries a failed one again; a run that changes group glides to its place. */
export function ApprovalQueue(props) {
  const reduce = useReducedMotion();
  let rootEl;
  let listEl;
  const [rootRef, innerRef] = useGrow();
  // Studio's one hover: a highlight that glides from run to run; a run on its way to another group keeps its own fill
  useHoverGlide(() => rootEl, '.dm-aib-i', {
    keep: '.dm-mv'
  });
  // what changes after the first render plays its entrance; what is there from the start just appears
  let ready = false;
  onSettled(() => {
    ready = true;
  });
  // one tick a second drives every running clock: each counts on from the seconds it had when it was last given
  const tick = useSeconds(() => props.runs.some(r => r.group === 'running'));
  const base = new Map();
  const secs = r => {
    const b = base.get(r.id),
      s = r.seconds ?? 0;
    if (!b || b.s !== s) {
      base.set(r.id, {
        s,
        at: tick()
      });
      return s;
    }
    return b.s + tick() - b.at;
  };
  createEffect(() => props.runs, runs => {
    for (const id of [...base.keys()]) if (!runs.some(r => r.id === id && r.group === 'running')) base.delete(id);
  });

  // a run that changes group glides there: rows and group titles are measured after each move and eased from where
  // they were, the moving row rides above the rest, and a group that comes back fades in
  let where = new Map();
  let groupOf = new Map();
  const sig = createMemo(() => props.runs.map(r => r.id + ':' + r.group).join());
  createEffect(() => sig(), () => {
    const box = listEl;
    if (!box) return;
    const top = box.getBoundingClientRect().top,
      next = new Map();
    box.querySelectorAll('[data-k]').forEach(el => {
      const k = el.dataset.k,
        y = el.getBoundingClientRect().top - top,
        was = where.get(k);
      next.set(k, y);
      if (reduce() || !where.size) return;
      if (was === undefined) {
        el.animate([{
          opacity: 0
        }, {
          opacity: 1
        }], {
          duration: 260
        });
        return;
      }
      if (Math.abs(was - y) > 1) el.animate([{
        transform: `translateY(${was - y}px)`
      }, {
        transform: 'none'
      }], {
        duration: 420,
        easing: getComputedStyle(box).getPropertyValue('--dm-ease').trim() || 'ease'
      });
      const moved = groupOf.get(k),
        now = props.runs.find(r => r.id === k)?.group;
      if (moved && now && moved !== now) {
        el.classList.add('dm-mv');
        setTimeout(() => el.classList.remove('dm-mv'), 440);
      }
    });
    where = next;
    groupOf = new Map(props.runs.map(r => [r.id, r.group]));
  });
  var _el$8 = _tmpl$6(),
    _el$9 = _el$8.firstChild,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.firstChild,
    _el$10 = _el$1.nextSibling,
    _el$11 = _el$0.nextSibling;
  _$ref(() => el => {
    rootEl = el;
    rootRef(el);
  }, _el$8);
  _$ref(() => innerRef, _el$9);
  _$insert(_el$1, _$createComponent(Icon, {
    name: "mail"
  }));
  _$insert(_el$10, () => props.title ?? 'Inbox');
  var _ref$ = listEl;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$11) : listEl = _el$11;
  _$insert(_el$11, _$createComponent(For, {
    each: GROUPS,
    children: ([g, name]) => {
      const rows = () => props.runs.filter(r => r.group === g);
      return _$memo(() => _$memo(() => rows().length > 0)() ? (() => {
        var _el$12 = _tmpl$7(),
          _el$13 = _el$12.firstChild,
          _el$14 = _el$13.firstChild,
          _el$15 = _el$14.nextSibling,
          _el$16 = _el$13.nextSibling;
        _$setAttribute(_el$12, "aria-label", name);
        _$setAttribute(_el$13, "data-k", 'h:' + g);
        _$insert(_el$14, name);
        _$insert(_el$15, () => rows().length);
        _$insert(_el$16, _$createComponent(For, {
          get each() {
            return rows();
          },
          keyed: r => r.id,
          children: r => {
            const fail = () => g === 'needs' && !!r().failed;
            const col = () => r().color ?? 'var(--dm-accent)';
            const detail = () => g === 'done' ? r().agent : r().detail ?? '';
            var _el$17 = _tmpl$8(),
              _el$18 = _el$17.firstChild,
              _el$19 = _el$18.nextSibling,
              _el$20 = _el$19.firstChild;
            _$insert(_el$18, () => r().agent.charAt(0));
            _$insert(_el$20, () => r().title);
            _$insert(_el$19, (() => {
              var _c$ = _$memo(() => !!(fail() && !!r().why));
              return () => _c$() ? _$createComponent(Tip, {
                get label() {
                  return r().why ?? '';
                },
                get children() {
                  return _$createComponent(Swap, {
                    get children() {
                      return detail();
                    }
                  });
                }
              }) : _$createComponent(Swap, {
                get children() {
                  return detail();
                }
              });
            })(), null);
            _$insert(_el$17, _$createComponent(Show, {
              get when() {
                return g + (fail() ? '!' : '');
              },
              keyed: true,
              children: key => _$createComponent(Right, {
                get run() {
                  return r();
                },
                group: g,
                get fail() {
                  return fail();
                },
                get secs() {
                  return g === 'running' ? secs(r()) : 0;
                },
                fresh: ready,
                get onApprove() {
                  return props.onApprove;
                },
                get onRetry() {
                  return props.onRetry;
                }
              })
            }), null);
            _$effect(() => ({
              e: r().id,
              t: _$readShallow(cx('dm-aib-i', fail() && 'dm-fail')),
              a: col(),
              o: avatarInk(col()) ?? (r().color ? '#fff' : 'var(--dm-on-accent)')
            }), ({
              e,
              t,
              a,
              o
            }, _p$) => {
              e !== _p$?.e && _$setAttribute(_el$17, "data-k", e);
              _$className(_el$17, t, _p$?.t);
              a !== _p$?.a && _$setStyleProperty(_el$18, "background", a);
              o !== _p$?.o && _$setStyleProperty(_el$18, "color", o);
            });
            return _el$17;
          }
        }));
        return _el$12;
      })() : void 0);
    }
  }));
  _$effect(() => _$readShallow(cx('dm-aib dm-panel dm-growing dm-mx-grow', props.className)), (_v$, _$p) => {
    _$className(_el$8, _v$, _$p);
  });
  return _el$8;
}
_$delegateEvents(["click"]);
