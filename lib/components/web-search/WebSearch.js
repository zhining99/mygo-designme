import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div class=dm-wsx-list>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<div data-dm><div class=dm-grow><button type=button class="dm-wsx-h dm-mx-press"><span class=dm-wsx-ic></span><span class=dm-wsx-marks aria-hidden=true><!><!></span><!></button><!><p class=dm-wsx-sr role=status>`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-n>+`),
  _tmpl$5 = /*#__PURE__*/_$template(`<div><button type=button><span></span><span></span><span class="dm-tm dm-num"></span><!></button><!><!>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-wsx-rw>Asked again in other words`),
  _tmpl$7 = /*#__PURE__*/_$template(`<ul class=dm-wsx-rs>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<li tabindex=0><span class=dm-wsx-fav aria-hidden=true></span><span class=dm-tx><span class=dm-t></span><span class=dm-d><!><!></span></span><span>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-shim>Reading`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class=dm-wsx-ans>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<button type=button>`);
import { createEffect, createMemo, createSignal, For, onSettled, Show } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { Icon } from "../../lib/icons.js";
import { Fold, growFit, Spin, Swap, SwapIcon, Tip } from "../../lib/motion.js";
import { aria } from "../../lib/aria.js";
const STATUS = {
  reading: ['Reading', ''],
  read: ['Read', ''],
  skimmed: ['Skimmed', ''],
  paywall: ['Skipped: paywall', 'dm-warn'],
  blocked: ['Skipped: blocked', 'dm-warn'],
  timeout: ['Skipped: timeout', 'dm-warn']
};

/** The agent's web searches as a trail: each query and what came back, each page read, skimmed or skipped and why, a summary once done, and an answer whose citations light their pages. */
export function WebSearch(props) {
  const done = () => props.done ?? false;
  const bare = () => props.bare ?? true;
  const [inner, setInner] = createSignal(true);
  createEffect(() => done(), isDone => {
    if (isDone && props.open === undefined) setInner(false);
  });
  const isOpen = () => props.open ?? inner();
  const setOpen = o => {
    if (props.open === undefined) setInner(o);
    props.onOpenChange?.(o);
  };
  // each query's pages are open while it is being read, and fold once it is done; a person can open any of them
  const [qOpen, setQOpen] = createSignal({});
  const [hot, setHot] = createSignal(null);
  const pages = createMemo(() => props.queries.flatMap(q => (q.pages || []).map(p => ({
    ...p,
    q: q.key
  }))));
  const sites = createMemo(() => [...new Set(pages().map(p => p.domain))]);
  const read = createMemo(() => pages().filter(p => p.status === 'read' || p.status === 'skimmed').length);
  const current = createMemo(() => props.queries.find(q => q.status === 'searching'));
  const reading = createMemo(() => pages().filter(p => p.status === 'reading').length);
  // the head says what is happening; the query and its pages are in the rows under it, so it repeats neither
  const line = createMemo(() => done() ? `${props.queries.length} searches, ${read()} pages read` : reading() && !current() ? 'Reading the pages' : 'Searching the web');
  const cited = n => pages().find(p => p.cite === n);
  // only changes of phase are announced
  const [said, setSaid] = createSignal('');
  let lastSaid = '';
  createEffect(() => ({
    done: done(),
    key: current()?.key
  }), () => {
    const cur = current();
    const t = done() ? `Done: ${line()}` : cur ? `Searching for ${cur.query}` : '';
    if (t && t !== lastSaid) {
      lastSaid = t;
      setSaid(t);
    }
  });
  const hotPage = () => {
    const h = hot();
    return h != null ? cited(h) : undefined;
  };
  // the trail grows and shrinks with what it holds, in every style: its height follows its content, eased, as searches arrive and as it folds
  let rootRef;
  let wrapRef;
  onSettled(() => {
    if (rootRef && wrapRef) return growFit(rootRef, wrapRef);
  });
  var _el$ = _tmpl$2(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.firstChild,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$4.nextSibling,
    _el$6 = _el$5.firstChild,
    _el$7 = _el$6.nextSibling,
    _el$8 = _el$5.nextSibling,
    _el$1 = _el$3.nextSibling,
    _el$0 = _el$1.nextSibling;
  var _ref$ = rootRef;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$) : rootRef = _el$;
  var _ref$2 = wrapRef;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$2) : wrapRef = _el$2;
  _el$3._$$click = () => setOpen(!isOpen());
  _$insert(_el$4, _$createComponent(SwapIcon, {
    get id() {
      return done() ? 'globe' : 'spin';
    },
    get children() {
      return _$memo(() => !!done())() ? _$createComponent(Icon, {
        name: "globe",
        size: "xs"
      }) : _$createComponent(Spin, {});
    }
  }));
  _$insert(_el$3, _$createComponent(Swap, {
    get "class"() {
      return cx('dm-wsx-st', !done() && 'dm-shim');
    },
    get children() {
      return line();
    }
  }), _el$5);
  _$insert(_el$5, _$createComponent(For, {
    get each() {
      return sites().slice(0, 4);
    },
    children: s => (() => {
      var _el$10 = _tmpl$3();
      _$insert(_el$10, () => s[0].toUpperCase());
      _$effect(() => _$readShallow(cx(hotPage()?.domain === s && 'dm-hl')), (_v$, _$p) => {
        _$className(_el$10, _v$, _$p);
      });
      return _el$10;
    })()
  }), _el$6);
  _$insert(_el$5, (() => {
    var _c$ = _$memo(() => sites().length > 4);
    return () => _c$() ? (() => {
      var _el$11 = _tmpl$4();
      _$insert(_el$11, () => sites().length - 4, null);
      return _el$11;
    })() : void 0;
  })(), _el$7);
  _$insert(_el$3, _$createComponent(Icon, {
    name: "chev-d",
    size: "xs"
  }), _el$8);
  _$insert(_el$2, _$createComponent(Fold, {
    get open() {
      return isOpen();
    },
    get children() {
      var _el$9 = _tmpl$();
      _$insert(_el$9, _$createComponent(For, {
        get each() {
          return props.queries;
        },
        keyed: q => q.key,
        children: q => {
          const has = () => !!q().pages?.length;
          const auto = () => q().pages?.some(p => p.status === 'reading') ?? false;
          const o = () => has() && (qOpen()[q().key] ?? auto());
          const lit = () => hotPage()?.q === q().key;
          var _el$13 = _tmpl$5(),
            _el$14 = _el$13.firstChild,
            _el$15 = _el$14.firstChild,
            _el$16 = _el$15.nextSibling,
            _el$17 = _el$16.nextSibling,
            _el$18 = _el$17.nextSibling,
            _el$19 = _el$14.nextSibling,
            _el$20 = _el$19.nextSibling;
          _el$14._$$click = () => {
            if (has()) setQOpen({
              ...qOpen(),
              [q().key]: !o()
            });
          };
          _$insert(_el$14, _$createComponent(Icon, {
            name: "search",
            size: "xs"
          }), _el$15);
          _$insert(_el$15, () => q().query);
          _$insert(_el$16, (() => {
            var _c$3 = _$memo(() => q().status === 'searching');
            return () => _c$3() ? 'Searching' : _$memo(() => !!q().results)() ? `${q().results} results` : 'No results';
          })());
          _$insert(_el$17, (() => {
            var _c$4 = _$memo(() => q().status === 'done');
            return () => _c$4() ? q().time : '';
          })());
          _$insert(_el$14, _$createComponent(Icon, {
            name: "chev-r",
            size: "xs"
          }), _el$18);
          _$insert(_el$13, (() => {
            var _c$5 = _$memo(() => !!q().rewritten);
            return () => _c$5() ? (() => {
              var _el$21 = _tmpl$6(),
                _el$22 = _el$21.firstChild;
              _$insert(_el$21, _$createComponent(Icon, {
                name: "refresh",
                size: "xs"
              }), _el$22);
              return _el$21;
            })() : void 0;
          })(), _el$19);
          _$insert(_el$13, (() => {
            var _c$6 = _$memo(() => !!has());
            return () => _c$6() ? _$createComponent(Fold, {
              get open() {
                return o();
              },
              get children() {
                var _el$23 = _tmpl$7();
                _$insert(_el$23, _$createComponent(For, {
                  get each() {
                    return q().pages ?? [];
                  },
                  keyed: p => p.title,
                  children: p => _$createComponent(Tip, {
                    get label() {
                      return `${p().title} · ${p().domain}`;
                    },
                    get children() {
                      var _el$24 = _tmpl$8(),
                        _el$25 = _el$24.firstChild,
                        _el$26 = _el$25.nextSibling,
                        _el$27 = _el$26.firstChild,
                        _el$28 = _el$27.nextSibling,
                        _el$29 = _el$28.firstChild,
                        _el$30 = _el$29.nextSibling,
                        _el$31 = _el$26.nextSibling;
                      _$insert(_el$25, () => p().domain[0].toUpperCase());
                      _$insert(_el$27, () => p().title);
                      _$insert(_el$28, () => p().domain, _el$29);
                      _$insert(_el$28, (() => {
                        var _c$7 = _$memo(() => !!p().date);
                        return () => _c$7() ? ' · ' + p().date : '';
                      })(), _el$30);
                      _$insert(_el$31, (() => {
                        var _c$8 = _$memo(() => p().status === 'reading');
                        return () => _c$8() ? [_$createComponent(Spin, {}), _tmpl$9()] : STATUS[p().status][0];
                      })());
                      _$effect(() => ({
                        e: _$readShallow(cx('dm-wsx-r', 'dm-enter', p().status !== 'read' && p().status !== 'skimmed' && p().status !== 'reading' && 'dm-skip', lit() && hotPage()?.title === p().title && 'dm-hl')),
                        t: `${p().title}, ${p().domain}${p().date ? ', ' + p().date : ''}: ${STATUS[p().status][0]}`,
                        a: _$readShallow(cx('dm-tag', STATUS[p().status][1]))
                      }), ({
                        e,
                        t,
                        a
                      }, _p$) => {
                        _$className(_el$24, e, _p$?.e);
                        t !== _p$?.t && _$setAttribute(_el$24, "aria-label", t);
                        _$className(_el$31, a, _p$?.a);
                      });
                      return _el$24;
                    }
                  })
                }));
                return _el$23;
              }
            }) : void 0;
          })(), _el$20);
          _$effect(() => ({
            e: _$readShallow(cx('dm-wsx-q', lit() && !o() && 'dm-hl', 'dm-enter')),
            t: _$readShallow(cx('dm-wsx-qh dm-mx-press', !has() && q().status === 'done' && 'dm-empty')),
            a: aria(o()),
            o: q().status === 'done' ? `${q().query}: ${q().results ? q().results + ' results' : 'no results'}${q().time ? ', ' + q().time : ''}` : undefined,
            i: _$readShallow(cx('dm-t', q().status === 'searching' && 'dm-shim')),
            n: _$readShallow(cx('dm-n', q().status === 'searching' && 'dm-shim', q().status === 'done' && !q().results && 'dm-none'))
          }), ({
            e,
            t,
            a,
            o,
            i,
            n
          }, _p$) => {
            _$className(_el$13, e, _p$?.e);
            _$className(_el$14, t, _p$?.t);
            a !== _p$?.a && _$setAttribute(_el$14, "aria-expanded", a);
            o !== _p$?.o && _$setAttribute(_el$14, "aria-label", o);
            _$className(_el$15, i, _p$?.i);
            _$className(_el$16, n, _p$?.n);
          });
          return _el$13;
        }
      }));
      return _el$9;
    }
  }), _el$1);
  _$insert(_el$2, (() => {
    var _c$2 = _$memo(() => !!props.answer);
    return () => _c$2() ? (() => {
      var _el$33 = _tmpl$0();
      _$insert(_el$33, _$createComponent(For, {
        get each() {
          return (props.answer ?? '').split(/(\[\d+\])/);
        },
        keyed: false,
        children: part => {
          const cite = () => {
            const m = part().match(/^\[(\d+)\]$/);
            return m ? +m[1] : null;
          };
          return _$createComponent(Show, {
            get when() {
              return cite();
            },
            keyed: true,
            get fallback() {
              return _$memo(part);
            },
            children: n => {
              const page = () => cited(n);
              return _$createComponent(Tip, {
                get label() {
                  return _$memo(() => !!page())() ? `${page().title} · ${page().domain}` : `Source ${n}`;
                },
                get children() {
                  var _el$34 = _tmpl$1();
                  _el$34.addEventListener("blur", () => setHot(null));
                  _el$34.addEventListener("focus", () => setHot(n));
                  _el$34.addEventListener("pointerleave", () => setHot(null));
                  _el$34.addEventListener("pointerenter", () => setHot(n));
                  _$insert(_el$34, n);
                  _$effect(() => ({
                    e: _$readShallow(cx('dm-wsx-cite', hot() === n && 'dm-on')),
                    t: page() ? `Source ${n}: ${page().title}, ${page().domain}` : `Source ${n}`
                  }), ({
                    e,
                    t
                  }, _p$) => {
                    _$className(_el$34, e, _p$?.e);
                    t !== _p$?.t && _$setAttribute(_el$34, "aria-label", t);
                  });
                  return _el$34;
                }
              });
            }
          });
        }
      }));
      return _el$33;
    })() : void 0;
  })(), _el$0);
  _$insert(_el$0, said);
  _$effect(() => ({
    e: _$readShallow(cx('dm-wsx', !bare() && 'dm-panel', 'dm-growing dm-mx-grow dm-mx-ic', props.className)),
    t: _$readShallow(bare() ? {
      'padding-inline': '0'
    } : undefined),
    a: aria(isOpen())
  }), ({
    e,
    t,
    a
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
    a !== _p$?.a && _$setAttribute(_el$3, "aria-expanded", a);
  });
  return _el$;
}
_$delegateEvents(["click"]);
