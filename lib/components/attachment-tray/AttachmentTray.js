import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { ref as _$ref } from "@solidjs/web";
import { setStyleProperty as _$setStyleProperty } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { style as _$style } from "@solidjs/web";
import { className as _$className } from "@solidjs/web";
import { readShallow as _$readShallow } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<div><span class=dm-atx-ti></span><span class=dm-atx-n><span class=dm-atx-nm></span></span><!><!><!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<span class=dm-atx-m><span class=dm-shim> · Reading`),
  _tmpl$3 = /*#__PURE__*/_$template(`<span class="dm-atx-m dm-num">`),
  _tmpl$4 = /*#__PURE__*/_$template(`<span class=dm-atx-rd><span class=dm-spin aria-hidden=true>`),
  _tmpl$5 = /*#__PURE__*/_$template(`<span class=dm-atx-ok>`),
  _tmpl$6 = /*#__PURE__*/_$template(`<span class=dm-atx-okc><svg viewBox="0 0 16 16"aria-hidden=true><path pathLength=1 d="M4.6 8.3l2.3 2.3 4.5-4.8">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<svg class=dm-atx-ring viewBox="0 0 22 22"role=progressbar aria-valuemin=0 aria-valuemax=100><circle cx=11 cy=11 r=8 fill=none stroke=var(--dm-line) stroke-width=2></circle><circle cx=11 cy=11 r=8 fill=none stroke-width=2 stroke-linecap=round stroke-dasharray=50.3 transform="rotate(-90 11 11)">`),
  _tmpl$8 = /*#__PURE__*/_$template(`<button type=button class="dm-ib dm-mx-press">`),
  _tmpl$9 = /*#__PURE__*/_$template(`<span class=dm-atx-ln aria-hidden=true><i>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<svg class=dm-atx-ants aria-hidden=true>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<svg><rect x=0.75 y=0.75></svg>`, 2),
  _tmpl$10 = /*#__PURE__*/_$template(`<div class=dm-atx-list>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<label><input type=file multiple class=dm-atx-file aria-label="Choose files"title><span class=dm-atx-ic></span><b></b><!>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<span class=dm-muted>or <button type=button class=dm-atx-sample>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<div class=dm-atx-em><span class=dm-atx-em-art aria-hidden=true></span><b></b><span>or <label class=dm-atx-br>browse your files<input type=file multiple class=dm-atx-file aria-label="Choose files"title>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<div class=dm-atx-ft><div class="dm-atx-sum dm-muted"></div><label class="dm-pill dm-line dm-sm dm-atx-add">Add files<input type=file multiple class=dm-atx-file aria-label="Add files"title>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<button type=button class="dm-pill dm-line dm-sm dm-atx-smp"><!><!>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<span class=dm-atx-tk>`),
  _tmpl$17 = /*#__PURE__*/_$template(`<span>`),
  _tmpl$18 = /*#__PURE__*/_$template(`<span>The agent can read <span class="dm-atx-roll dm-num"></span> <!> now`),
  _tmpl$19 = /*#__PURE__*/_$template(`<i class=dm-in>0`),
  _tmpl$20 = /*#__PURE__*/_$template(`<i class=dm-in>`),
  _tmpl$21 = /*#__PURE__*/_$template(`<div data-dm>`),
  _tmpl$22 = /*#__PURE__*/_$template(`<div class=dm-grow>`);
import { For, Show, createEffect, createMemo, createSignal, onSettled } from 'solid-js';
import { cx } from "../../lib/cx.js";
import { Icon } from "../../lib/icons.js";
import { growFit, Swap, Tip } from "../../lib/motion.js";
// the badge for a file type: its letters, its colour and its background
const kind = name => {
  const e = (name.split('.').pop() || '').toLowerCase();
  if (e === 'pdf') return ['PDF', 'var(--dm-pr)', 'var(--dm-pr-bg)'];
  if (/png|jpg|jpeg|gif|webp|fig/.test(e)) return [e.toUpperCase().slice(0, 3), 'var(--dm-pl)', 'var(--dm-pl-bg)'];
  if (/csv|xlsx/.test(e)) return ['CSV', 'var(--dm-pm)', 'var(--dm-pm-bg)'];
  return [e.toUpperCase().slice(0, 3) || 'TXT', 'var(--dm-pb)', 'var(--dm-pb-bg)'];
};
const bytes = b => b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
const RING = 50.3;
function Item(props) {
  const [leaving, setLeaving] = createSignal(false);
  let timer;
  onSettled(() => () => clearTimeout(timer));
  const k = createMemo(() => kind(props.file.name));
  const p = () => Math.max(0, Math.min(100, props.file.progress)) / 100;
  const up = () => p() >= 1;
  const meta = () => !up() ? `${bytes(props.file.size)} · ${Math.round(p() * 100)}%` : props.file.detail && !props.file.reading ? `${bytes(props.file.size)} · ${props.file.detail}` : bytes(props.file.size);
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.nextSibling,
    _el$4 = _el$3.firstChild,
    _el$5 = _el$3.nextSibling,
    _el$6 = _el$5.nextSibling,
    _el$7 = _el$6.nextSibling;
  _$insert(_el$2, () => k()[0]);
  _$insert(_el$4, () => props.file.name);
  _$insert(_el$3, (() => {
    var _c$ = _$memo(() => !!up());
    return () => _c$() ? _$memo(() => _$memo(() => !!props.file.reading)() ? (() => {
      var _el$8 = _tmpl$2(),
        _el$9 = _el$8.firstChild,
        _el$0 = _el$9.firstChild;
      _$insert(_el$9, () => bytes(props.file.size), _el$0);
      return _el$8;
    })() : _$createComponent(Swap, {
      "class": "dm-atx-m",
      get children() {
        return meta();
      }
    })) : (() => {
      var _el$1 = _tmpl$3();
      _$insert(_el$1, meta);
      return _el$1;
    })();
  })(), null);
  _$insert(_el$, (() => {
    var _c$2 = _$memo(() => !!up());
    return () => _c$2() ? _$memo(() => _$memo(() => !!props.file.reading)() ? _tmpl$4() : (() => {
      var _el$11 = _tmpl$5();
      _$insert(_el$11, (() => {
        var _c$5 = _$memo(() => !!props.studio);
        return () => _c$5() ? _tmpl$6() : _$createComponent(Icon, {
          name: "ok"
        });
      })());
      return _el$11;
    })()) : (() => {
      var _el$13 = _tmpl$7(),
        _el$14 = _el$13.firstChild,
        _el$15 = _el$14.nextSibling;
      _$effect(() => ({
        e: `Uploading ${props.file.name}`,
        t: Math.round(p() * 100),
        a: k()[1],
        o: RING * (1 - p())
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$13, "aria-label", e);
        t !== _p$?.t && _$setAttribute(_el$13, "aria-valuenow", t);
        a !== _p$?.a && _$setAttribute(_el$15, "stroke", a);
        o !== _p$?.o && _$setStyleProperty(_el$15, "stroke-dashoffset", o);
      });
      return _el$13;
    })();
  })(), _el$5);
  _$insert(_el$, (() => {
    var _c$3 = _$memo(() => !!props.onRemove);
    return () => _c$3() ? _$createComponent(Tip, {
      label: "Remove",
      get children() {
        var _el$16 = _tmpl$8();
        _el$16._$$click = () => {
          setLeaving(true);
          timer = setTimeout(() => props.onRemove?.(props.file.id), 320);
        };
        _$insert(_el$16, _$createComponent(Icon, {
          name: "x",
          size: "xs"
        }));
        _$effect(() => ({
          e: `Remove ${props.file.name}`,
          t: leaving()
        }), ({
          e,
          t
        }, _p$) => {
          e !== _p$?.e && _$setAttribute(_el$16, "aria-label", e);
          t !== _p$?.t && _$setAttribute(_el$16, "disabled", t);
        });
        return _el$16;
      }
    }) : void 0;
  })(), _el$6);
  _$insert(_el$, (() => {
    var _c$4 = _$memo(() => !!props.studio);
    return () => _c$4() ? _tmpl$9() : void 0;
  })(), _el$7);
  _$effect(() => ({
    e: _$readShallow(cx('dm-atx-it', up() && 'dm-up', leaving() ? 'dm-leave' : 'dm-enter')),
    t: _$readShallow({
      '--dm-c': k()[1],
      '--dm-cb': k()[2],
      '--dm-p': `${(p() * 100).toFixed(1)}%`,
      ...(leaving() ? {} : {
        'animation-delay': props.delay + 'ms'
      })
    })
  }), ({
    e,
    t
  }, _p$) => {
    _$className(_el$, e, _p$?.e);
    _$style(_el$, t, _p$?.t);
  });
  return _el$;
}

/** The dashed edge of the drop zone, drawn in SVG so its dashes can march around the corners. It follows the zone's size and
 *  corner radius, and spaces the dashes so they meet evenly all the way round */
function Ants() {
  let svg;
  const [g, setG] = createSignal(null);
  onSettled(() => {
    // the drop zone is the parent; its own ref isn't attached yet when this first runs
    const el = svg?.parentElement;
    if (!el) return;
    const fit = () => {
      const w = el.offsetWidth,
        h = el.offsetHeight;
      if (!w || !h) return;
      const k = .75;
      const rx = Math.max(0, Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2) - k);
      const per = 2 * (w + h - 4 * k) - (8 - 2 * Math.PI) * rx;
      const step = per / Math.max(8, Math.round(per / 11));
      setG({
        w: w - 2 * k,
        h: h - 2 * k,
        rx,
        ap: step,
        ag: step - 4.5
      });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  });
  var _el$18 = _tmpl$0();
  var _ref$ = svg;
  typeof _ref$ === "function" || Array.isArray(_ref$) ? _$ref(() => _ref$, _el$18) : svg = _el$18;
  _$insert(_el$18, (() => {
    var _c$6 = _$memo(() => !!g());
    return () => _c$6() ? (() => {
      var _el$19 = _tmpl$1();
      _$effect(() => ({
        e: (g()).w,
        t: (g()).h,
        a: (g()).rx,
        o: _$readShallow({
          '--dm-ap': (g()).ap + 'px',
          '--dm-ag': (g()).ag + 'px'
        })
      }), ({
        e,
        t,
        a,
        o
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$19, "width", e);
        t !== _p$?.t && _$setAttribute(_el$19, "height", t);
        a !== _p$?.a && _$setAttribute(_el$19, "rx", a);
        _$style(_el$19, o, _p$?.o);
      });
      return _el$19;
    })() : void 0;
  })());
  return _el$18;
}

/** Drop files for the agent and watch each one upload, in its file type's colour, then get read. */
export function AttachmentTray(props) {
  const [over, setOver] = createSignal(false);

  // files that arrive together come in one after another
  const delayMap = new Map();
  let seenSet = null;
  const rows = createMemo(() => {
    const files = props.files;
    const prev = seenSet;
    const nextSet = new Set();
    let k = 0;
    const out = files.map(f => {
      nextSet.add(f.id);
      if (prev && !prev.has(f.id)) delayMap.set(f.id, k++ * 80);
      return {
        file: f,
        delay: delayMap.get(f.id) ?? 0,
        key: f.id
      };
    });
    seenSet = nextSet;
    return out;
  });
  const hold = e => {
    e.preventDefault();
    setOver(true);
  };
  // in Studio the card holds the rows and buttons, so moving between them is not leaving it
  const leave = e => {
    if (studio() && e.currentTarget.contains(e.relatedTarget)) return;
    setOver(false);
  };
  const dropped = e => {
    e.preventDefault();
    setOver(false);
    const files = e.dataTransfer?.files;
    if (files?.length) props.onFiles?.(Array.from(files));
  };
  // handlers on the card when Studio makes it the drop target; stable, deciding at event time
  const rootHold = e => {
    if (studio()) hold(e);
  };
  const rootLeave = e => {
    if (studio()) leave(e);
  };
  const rootDrop = e => {
    if (studio()) dropped(e);
  };
  // (the file inputs carry an empty title, so the browser's own "No file chosen" tip never shows over them)
  const picked = e => {
    const input = e.target;
    if (input.files?.length) props.onFiles?.(Array.from(input.files));
    input.value = '';
  };
  const read = () => props.files.filter(f => f.progress >= 100 && !f.reading).length;
  const line = () => props.summary ?? (read() ? `The agent can read ${read()} ${read() > 1 ? 'files' : 'file'} now` : '');
  const title = () => props.title ?? 'Drop files here';

  // Studio (data-style="studio" on the page or around the tray) is a card that grows with its files and is the drop target
  // as a whole.
  let root;
  let inner;
  const [studio, setStudio] = createSignal(false);
  onSettled(() => {
    const el = root?.closest('[data-style]') ?? document.documentElement;
    const sync = () => setStudio(el.getAttribute('data-style') === 'studio');
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(el, {
      attributes: true,
      attributeFilter: ['data-style']
    });
    return () => mo.disconnect();
  });
  createEffect(() => studio(), st => {
    if (st && root && inner) return growFit(root, inner);
  });
  const list = () => (() => {
    var _el$20 = _tmpl$10();
    _$insert(_el$20, _$createComponent(For, {
      get each() {
        return rows();
      },
      keyed: r => r.key,
      children: row => _$createComponent(Item, {
        get file() {
          return row().file;
        },
        get delay() {
          return row().delay;
        },
        get onRemove() {
          return props.onRemove;
        },
        get studio() {
          return studio();
        }
      })
    }));
    return _el$20;
  })();
  const body = () => !studio() ? [(() => {
    var _el$21 = _tmpl$11(),
      _el$22 = _el$21.firstChild,
      _el$23 = _el$22.nextSibling,
      _el$24 = _el$23.nextSibling,
      _el$25 = _el$24.nextSibling;
    _el$21.addEventListener("drop", dropped);
    _el$21.addEventListener("dragleave", leave);
    _el$21.addEventListener("dragover", hold);
    _el$21.addEventListener("dragenter", hold);
    _el$22.addEventListener("change", picked);
    _$insert(_el$21, _$createComponent(Ants, {}), _el$23);
    _$insert(_el$23, _$createComponent(Icon, {
      name: "upload"
    }));
    _$insert(_el$24, title);
    _$insert(_el$21, _$createComponent(Show, {
      get when() {
        return props.action;
      },
      children: action => (() => {
        var _el$26 = _tmpl$12(),
          _el$27 = _el$26.firstChild,
          _el$29 = _el$27.nextSibling;
        _el$29._$$click = () => action().onClick();
        _$insert(_el$29, () => action().label);
        return _el$26;
      })()
    }), _el$25);
    _$effect(() => ({
      e: _$readShallow(cx('dm-atx-drop', (over() || props.dragging) && 'dm-over')),
      t: props.accept
    }), ({
      e,
      t
    }, _p$) => {
      _$className(_el$21, e, _p$?.e);
      t !== _p$?.t && _$setAttribute(_el$22, "accept", t);
    });
    return _el$21;
  })(), _$memo(list), _$createComponent(Swap, {
    "class": "dm-atx-sum dm-muted",
    get children() {
      return line();
    }
  })] : [_$memo(list), (() => {
    var _el$30 = _tmpl$13(),
      _el$31 = _el$30.firstChild,
      _el$32 = _el$31.nextSibling,
      _el$33 = _el$32.nextSibling,
      _el$34 = _el$33.firstChild,
      _el$36 = _el$34.nextSibling,
      _el$37 = _el$36.firstChild,
      _el$38 = _el$37.nextSibling;
    _$insert(_el$32, title);
    _el$38.addEventListener("change", picked);
    _$insert(_el$30, _$createComponent(Show, {
      get when() {
        return props.action;
      },
      children: action => (() => {
        var _el$44 = _tmpl$15(),
          _el$45 = _el$44.firstChild,
          _el$46 = _el$45.nextSibling;
        _el$44._$$click = () => action().onClick();
        _$insert(_el$44, _$createComponent(Icon, {
          name: "plus",
          size: "xs"
        }), _el$45);
        _$insert(_el$44, () => action().label.charAt(0).toUpperCase() + action().label.slice(1), _el$46);
        return _el$44;
      })()
    }), null);
    _$effect(() => props.accept, _v$ => {
      _$setAttribute(_el$38, "accept", _v$);
    });
    return _el$30;
  })(), (() => {
    var _el$39 = _tmpl$14(),
      _el$40 = _el$39.firstChild,
      _el$41 = _el$40.nextSibling,
      _el$42 = _el$41.firstChild,
      _el$43 = _el$42.nextSibling;
    _$insert(_el$40, (() => {
      var _c$7 = _$memo(() => !!line());
      return () => _c$7() ? [(() => {
        var _el$47 = _tmpl$16();
        _$insert(_el$47, _$createComponent(Icon, {
          name: "check",
          size: "xs"
        }));
        return _el$47;
      })(), _$memo(() => _$memo(() => props.summary != null)() ? (() => {
        var _el$48 = _tmpl$17();
        _$insert(_el$48, () => props.summary);
        return _el$48;
      })() : (() => {
        var _el$49 = _tmpl$18(),
          _el$50 = _el$49.firstChild,
          _el$52 = _el$50.nextSibling,
          _el$53 = _el$52.nextSibling,
          _el$55 = _el$53.nextSibling;
        _$insert(_el$52, _$createComponent(Show, {
          get when() {
            return read();
          },
          keyed: true,
          get fallback() {
            return _tmpl$19();
          },
          children: n => (() => {
            var _el$57 = _tmpl$20();
            _$insert(_el$57, n);
            return _el$57;
          })()
        }));
        _$insert(_el$49, () => read() > 1 ? 'files' : 'file', _el$55);
        return _el$49;
      })())] : void 0;
    })());
    _$insert(_el$41, _$createComponent(Icon, {
      name: "plus",
      size: "xs"
    }), _el$42);
    _el$43.addEventListener("change", picked);
    _$effect(() => props.accept, _v$ => {
      _$setAttribute(_el$43, "accept", _v$);
    });
    return _el$39;
  })()];
  var _el$58 = _tmpl$21();
  _el$58.addEventListener("drop", rootDrop);
  _el$58.addEventListener("dragleave", rootLeave);
  _el$58.addEventListener("dragover", rootHold);
  _el$58.addEventListener("dragenter", rootHold);
  var _ref$2 = root;
  typeof _ref$2 === "function" || Array.isArray(_ref$2) ? _$ref(() => _ref$2, _el$58) : root = _el$58;
  _$insert(_el$58, (() => {
    var _c$8 = _$memo(() => !!studio());
    return () => _c$8() ? (() => {
      var _el$59 = _tmpl$22();
      var _ref$3 = inner;
      typeof _ref$3 === "function" || Array.isArray(_ref$3) ? _$ref(() => _ref$3, _el$59) : inner = _el$59;
      _$insert(_el$59, body);
      return _el$59;
    })() : body();
  })());
  _$effect(() => _$readShallow(cx('dm-atx dm-mx-grow', studio() && 'dm-growing', studio() && (over() || props.dragging) && 'dm-over', props.className)), (_v$, _$p) => {
    _$className(_el$58, _v$, _$p);
  });
  return _el$58;
}
_$delegateEvents(["click"]);
