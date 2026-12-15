import { template as _$template } from "@solidjs/web";
import { delegateEvents as _$delegateEvents } from "@solidjs/web";
import { setAttribute as _$setAttribute } from "@solidjs/web";
import { effect as _$effect } from "@solidjs/web";
import { createComponent as _$createComponent } from "@solidjs/web";
import { insert as _$insert } from "@solidjs/web";
import { memo as _$memo } from "@solidjs/web";
var _tmpl$ = /*#__PURE__*/_$template(`<svg viewBox="0 0 16 16"width=13 height=13 fill=none stroke=currentColor stroke-width=1.6 stroke-linecap=round stroke-linejoin=round aria-hidden=true><!><!>`),
  _tmpl$2 = /*#__PURE__*/_$template(`<svg><rect x=2.5 y=2.5 width=11 height=11></svg>`, 2),
  _tmpl$3 = /*#__PURE__*/_$template(`<svg><path d="M8 2.5v11M2.5 8h11"></svg>`, 2),
  _tmpl$4 = /*#__PURE__*/_$template(`<svg><path d="M13.35 8A5.35 5.35 0 1 0 8 2.65"></svg>`, 2),
  _tmpl$5 = /*#__PURE__*/_$template(`<svg><circle cx=8 cy=8 r=2.6 fill=currentColor stroke=none></svg>`, 2),
  _tmpl$6 = /*#__PURE__*/_$template(`<div data-dm class=at role=group aria-label="Answer thread"><!><!><!><!><!><div class=at-footer><div class=at-actions><button type=button class=at-act aria-label=Copy></button><button type=button class=at-act aria-label="Try again"></button><button type=button class=at-act aria-label="Good answer"></button><button type=button class=at-act aria-label="Bad answer">`),
  _tmpl$7 = /*#__PURE__*/_$template(`<div class=at-usermsg><div class=at-bubble><!><!>`),
  _tmpl$8 = /*#__PURE__*/_$template(`<span class=at-attach><!><!>`),
  _tmpl$9 = /*#__PURE__*/_$template(`<div class=at-prompt>`),
  _tmpl$0 = /*#__PURE__*/_$template(`<div class=at-agent><span class=at-agent-mark></span><div class=at-agent-text><!><!>`),
  _tmpl$1 = /*#__PURE__*/_$template(`<span class=at-model>`),
  _tmpl$10 = /*#__PURE__*/_$template(`<span class=at-meta>`),
  _tmpl$11 = /*#__PURE__*/_$template(`<div class=at-thoughts>`),
  _tmpl$12 = /*#__PURE__*/_$template(`<div class=at-think><button type=button class=at-think-btn aria-label="Toggle thinking"><span>Thought for <!>s</span><span class=at-chev>`),
  _tmpl$13 = /*#__PURE__*/_$template(`<p>`),
  _tmpl$14 = /*#__PURE__*/_$template(`<div class=at-tools role=list>`),
  _tmpl$15 = /*#__PURE__*/_$template(`<div class=at-tool role=listitem><span class=at-tool-icon></span><span class=at-tool-name></span><span class=at-tool-args>`),
  _tmpl$16 = /*#__PURE__*/_$template(`<span class=at-spin aria-label="Running tool">`),
  _tmpl$17 = /*#__PURE__*/_$template(`<span class=at-tool-state>Running · <!>s`),
  _tmpl$18 = /*#__PURE__*/_$template(`<span class=at-tool-state>Done`),
  _tmpl$19 = /*#__PURE__*/_$template(`<div class=at-reasoning role=list>`),
  _tmpl$20 = /*#__PURE__*/_$template(`<div class=at-decision role=listitem><span class=at-num></span><span class=at-decision-text>`),
  _tmpl$21 = /*#__PURE__*/_$template(`<span class=at-rail>`),
  _tmpl$22 = /*#__PURE__*/_$template(`<div class=at-answer>`),
  _tmpl$23 = /*#__PURE__*/_$template(`<div class=at-sources><span class=at-sources-label>Sources`),
  _tmpl$24 = /*#__PURE__*/_$template(`<span class=at-source>`),
  _tmpl$25 = /*#__PURE__*/_$template(`<div class=at-para><!><!>`),
  _tmpl$26 = /*#__PURE__*/_$template(`<span class=at-word>`),
  _tmpl$27 = /*#__PURE__*/_$template(`<button type=button class=at-cite>`);
import { For, Show, createSignal, onSettled } from 'solid-js';
import { Icon } from "../../lib/icons.js";
import { Fold } from "../../lib/motion.js";
import { useCopied } from "../../lib/hooks.js";
import { aria } from "../../lib/aria.js";
const demo = {
  prompt: 'Which pricing frame should we ship?',
  attachment: 'Pricing / Desktop',
  model: 'Sonnet 5.5',
  meta: '1.8s · 2,140 tokens',
  thoughts: ['Compared the two pricing frames at 1440.', 'Checked the CTA label and the plan order.', 'Read the budget from the last run.'],
  tools: [{
    key: 'frame',
    icon: 'frame',
    name: 'Read frame',
    args: 'Pricing / Desktop'
  }, {
    key: 'variants',
    icon: 'search',
    name: 'Compare variants',
    args: 'cta · 2 frames'
  }, {
    key: 'audit',
    icon: 'radar',
    name: 'Run contrast audit',
    args: '4 pair checks',
    running: true
  }],
  decisions: ['Read the pricing frame', 'Compared CTA variants', 'Kept the annual toggle'],
  answer: ['Ship Pricing / Desktop. Its CTA reads clearly at a glance, and the annual toggle sits above the fold [1].', 'Keep the plan order as it is; moving Enterprise lower only helps once the team badge ships.'],
  sources: ['Pricing v4', 'Brand review', 'Figma comments']
};
function LocalGlyph(props) {
  var _el$ = _tmpl$(),
    _el$2 = _el$.firstChild,
    _el$3 = _el$2.nextSibling;
  _$insert(_el$, (() => {
    var _c$ = _$memo(() => props.name === 'frame');
    return () => _c$() ? [_tmpl$2(), _tmpl$3()] : null;
  })(), _el$2);
  _$insert(_el$, (() => {
    var _c$2 = _$memo(() => props.name === 'radar');
    return () => _c$2() ? [_tmpl$4(), _tmpl$5()] : null;
  })(), _el$3);
  return _el$;
}
export function AnswerThread(props) {
  const prompt = () => props.prompt ?? demo.prompt;
  const attachment = () => props.attachment ?? demo.attachment;
  const model = () => props.model ?? demo.model;
  const meta = () => props.meta ?? demo.meta;
  const thoughts = () => props.thoughts ?? demo.thoughts;
  const thoughtFor = () => props.thoughtFor ?? 4;
  const tools = () => props.tools ?? demo.tools;
  const decisions = () => props.decisions ?? demo.decisions;
  const answer = () => props.answer ?? demo.answer;
  const citation = () => props.citation ?? 1;
  const sources = () => props.sources ?? demo.sources;
  const [open, setOpen] = createSignal(props.thinkingOpen ?? false);
  const [hover, setHover] = createSignal(0);
  const [rating, setRating] = createSignal('');
  const [elapsed, setElapsed] = createSignal(props.elapsed ?? 2);
  const [copied, copy] = useCopied();
  onSettled(() => {
    if (!tools().some(t => t.running)) return;
    const id = setInterval(() => setElapsed(v => v + 1), 1000);
    return () => clearInterval(id);
  });
  const rate = r => {
    const next = rating() === r ? '' : r;
    setRating(next);
    props.onRate?.(next);
  };
  const copyAnswer = () => {
    const mark = `[${citation()}]`;
    const text = answer().map(p => p.replace(mark, '').trim()).join('\n\n');
    copy(text);
    props.onCopy?.(text);
  };
  const toolIcon = t => t.icon ?? 'term';
  var _el$8 = _tmpl$6(),
    _el$13 = _el$8.firstChild,
    _el$14 = _el$13.nextSibling,
    _el$15 = _el$14.nextSibling,
    _el$16 = _el$15.nextSibling,
    _el$17 = _el$16.nextSibling,
    _el$9 = _el$17.nextSibling,
    _el$0 = _el$9.firstChild,
    _el$1 = _el$0.firstChild,
    _el$10 = _el$1.nextSibling,
    _el$11 = _el$10.nextSibling,
    _el$12 = _el$11.nextSibling;
  _$insert(_el$8, (() => {
    var _c$3 = _$memo(() => !!(prompt() || attachment()));
    return () => _c$3() ? (() => {
      var _el$18 = _tmpl$7(),
        _el$19 = _el$18.firstChild,
        _el$20 = _el$19.firstChild,
        _el$21 = _el$20.nextSibling;
      _$insert(_el$19, (() => {
        var _c$0 = _$memo(() => !!attachment());
        return () => _c$0() ? (() => {
          var _el$22 = _tmpl$8(),
            _el$23 = _el$22.firstChild,
            _el$24 = _el$23.nextSibling;
          _$insert(_el$22, _$createComponent(LocalGlyph, {
            name: "frame"
          }), _el$23);
          _$insert(_el$22, attachment, _el$24);
          return _el$22;
        })() : void 0;
      })(), _el$20);
      _$insert(_el$19, (() => {
        var _c$1 = _$memo(() => !!prompt());
        return () => _c$1() ? (() => {
          var _el$25 = _tmpl$9();
          _$insert(_el$25, prompt);
          return _el$25;
        })() : void 0;
      })(), _el$21);
      return _el$18;
    })() : void 0;
  })(), _el$13);
  _$insert(_el$8, (() => {
    var _c$4 = _$memo(() => !!(model() || meta()));
    return () => _c$4() ? (() => {
      var _el$26 = _tmpl$0(),
        _el$27 = _el$26.firstChild,
        _el$28 = _el$27.nextSibling,
        _el$29 = _el$28.firstChild,
        _el$30 = _el$29.nextSibling;
      _$insert(_el$27, _$createComponent(LocalGlyph, {
        name: "radar"
      }));
      _$insert(_el$28, (() => {
        var _c$10 = _$memo(() => !!model());
        return () => _c$10() ? (() => {
          var _el$31 = _tmpl$1();
          _$insert(_el$31, model);
          return _el$31;
        })() : void 0;
      })(), _el$29);
      _$insert(_el$28, (() => {
        var _c$11 = _$memo(() => !!meta());
        return () => _c$11() ? (() => {
          var _el$32 = _tmpl$10();
          _$insert(_el$32, meta);
          return _el$32;
        })() : void 0;
      })(), _el$30);
      return _el$26;
    })() : void 0;
  })(), _el$14);
  _$insert(_el$8, (() => {
    var _c$5 = _$memo(() => thoughts().length > 0);
    return () => _c$5() ? (() => {
      var _el$33 = _tmpl$12(),
        _el$34 = _el$33.firstChild,
        _el$35 = _el$34.firstChild,
        _el$36 = _el$35.firstChild,
        _el$38 = _el$36.nextSibling,
        _el$39 = _el$35.nextSibling;
      _el$34._$$click = () => setOpen(!open());
      _$insert(_el$35, thoughtFor, _el$38);
      _$insert(_el$39, _$createComponent(Icon, {
        name: "chev-d",
        size: "xs"
      }));
      _$insert(_el$33, _$createComponent(Fold, {
        get open() {
          return open();
        },
        get children() {
          var _el$40 = _tmpl$11();
          _$insert(_el$40, _$createComponent(For, {
            get each() {
              return thoughts();
            },
            children: t => (() => {
              var _el$41 = _tmpl$13();
              _$insert(_el$41, t);
              return _el$41;
            })()
          }));
          return _el$40;
        }
      }), null);
      _$effect(() => ({
        e: aria(open()),
        t: !!open()
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _$setAttribute(_el$34, "aria-expanded", e);
        t !== _p$?.t && _el$39.classList.toggle("open", t);
      });
      return _el$33;
    })() : void 0;
  })(), _el$15);
  _$insert(_el$8, (() => {
    var _c$6 = _$memo(() => tools().length > 0);
    return () => _c$6() ? (() => {
      var _el$42 = _tmpl$14();
      _$insert(_el$42, _$createComponent(For, {
        get each() {
          return tools();
        },
        children: tool => (() => {
          var _el$43 = _tmpl$15(),
            _el$44 = _el$43.firstChild,
            _el$45 = _el$44.nextSibling,
            _el$46 = _el$45.nextSibling;
          _$insert(_el$44, (() => {
            var _c$12 = _$memo(() => !!(toolIcon(tool) === 'frame' || toolIcon(tool) === 'radar'));
            return () => _c$12() ? _$createComponent(LocalGlyph, {
              get name() {
                return toolIcon(tool);
              }
            }) : _$createComponent(Icon, {
              get name() {
                return toolIcon(tool);
              },
              size: "xs"
            });
          })());
          _$insert(_el$45, () => tool.name);
          _$insert(_el$46, () => tool.args);
          _$insert(_el$43, (() => {
            var _c$13 = _$memo(() => !!tool.running);
            return () => _c$13() ? [_tmpl$16(), (() => {
              var _el$48 = _tmpl$17(),
                _el$49 = _el$48.firstChild,
                _el$51 = _el$49.nextSibling;
              _$insert(_el$48, elapsed, _el$51);
              return _el$48;
            })()] : [_$createComponent(Icon, {
              name: "check",
              size: "xs",
              "class": "at-ok"
            }), _tmpl$18()];
          })(), null);
          return _el$43;
        })()
      }));
      return _el$42;
    })() : void 0;
  })(), _el$16);
  _$insert(_el$8, (() => {
    var _c$7 = _$memo(() => decisions().length > 0);
    return () => _c$7() ? (() => {
      var _el$53 = _tmpl$19();
      _$insert(_el$53, _$createComponent(For, {
        get each() {
          return decisions();
        },
        children: (d, i) => (() => {
          var _el$54 = _tmpl$20(),
            _el$55 = _el$54.firstChild,
            _el$56 = _el$55.nextSibling;
          _$insert(_el$54, (() => {
            var _c$14 = _$memo(() => i() < decisions().length - 1);
            return () => _c$14() ? _tmpl$21() : void 0;
          })(), _el$55);
          _$insert(_el$55, () => i() + 1);
          _$insert(_el$56, d);
          return _el$54;
        })()
      }));
      return _el$53;
    })() : void 0;
  })(), _el$17);
  _$insert(_el$8, (() => {
    var _c$8 = _$memo(() => answer().length > 0);
    return () => _c$8() ? (() => {
      var _el$58 = _tmpl$22();
      _$insert(_el$58, _$createComponent(For, {
        get each() {
          return answer();
        },
        children: paragraph => _$createComponent(Paragraph, {
          text: paragraph,
          get n() {
            return citation();
          },
          get hover() {
            return hover();
          },
          setHover: setHover
        })
      }));
      return _el$58;
    })() : void 0;
  })(), _el$9);
  _$insert(_el$9, (() => {
    var _c$9 = _$memo(() => sources().length > 0);
    return () => _c$9() ? (() => {
      var _el$59 = _tmpl$23();
      _$insert(_el$59, _$createComponent(For, {
        get each() {
          return sources();
        },
        children: (s, i) => (() => {
          var _el$61 = _tmpl$24();
          _el$61.addEventListener("mouseleave", () => setHover(h => h === i() + 1 ? 0 : h));
          _el$61.addEventListener("mouseenter", () => setHover(i() + 1));
          _$setAttribute(_el$61, "title", s);
          _$insert(_el$61, () => i() + 1);
          _$effect(() => !!(hover() === i() + 1), _v$ => {
            _el$61.classList.toggle("on", _v$);
          });
          return _el$61;
        })()
      }), null);
      return _el$59;
    })() : void 0;
  })(), _el$0);
  _el$1._$$click = copyAnswer;
  _$insert(_el$1, _$createComponent(Icon, {
    get name() {
      return copied() ? 'check' : 'copy';
    },
    size: "s"
  }));
  _el$10._$$click = () => props.onRetry?.();
  _$insert(_el$10, _$createComponent(Icon, {
    name: "refresh",
    size: "s"
  }));
  _el$11._$$click = () => rate('good');
  _$insert(_el$11, _$createComponent(Icon, {
    name: "up-thumb",
    size: "s"
  }));
  _el$12._$$click = () => rate('bad');
  _$insert(_el$12, _$createComponent(Icon, {
    name: "down-thumb",
    size: "s"
  }));
  _$effect(() => ({
    e: !!copied(),
    t: !!(rating() === 'good'),
    a: aria(rating() === 'good'),
    o: !!(rating() === 'bad'),
    i: aria(rating() === 'bad')
  }), ({
    e,
    t,
    a,
    o,
    i
  }, _p$) => {
    e !== _p$?.e && _el$1.classList.toggle("on", e);
    t !== _p$?.t && _el$11.classList.toggle("on", t);
    a !== _p$?.a && _$setAttribute(_el$11, "aria-pressed", a);
    o !== _p$?.o && _el$12.classList.toggle("on", o);
    i !== _p$?.i && _$setAttribute(_el$12, "aria-pressed", i);
  });
  return _el$8;
}
function Paragraph(props) {
  const parts = () => {
    const mark = `[${props.n}]`;
    const idx = props.text.indexOf(mark);
    return idx < 0 ? {
      before: props.text.split(' ').filter(Boolean),
      after: null
    } : {
      before: props.text.slice(0, idx).split(' ').filter(Boolean),
      after: props.text.slice(idx + mark.length).split(' ').filter(Boolean)
    };
  };
  var _el$62 = _tmpl$25(),
    _el$63 = _el$62.firstChild,
    _el$64 = _el$63.nextSibling;
  _$insert(_el$62, _$createComponent(For, {
    get each() {
      return parts().before;
    },
    children: w => (() => {
      var _el$65 = _tmpl$26();
      _$insert(_el$65, w);
      return _el$65;
    })()
  }), _el$63);
  _$insert(_el$62, (() => {
    var _c$15 = _$memo(() => !!parts().after);
    return () => _c$15() ? [(() => {
      var _el$66 = _tmpl$27();
      _el$66.addEventListener("mouseleave", () => props.setHover(h => h === props.n ? 0 : h));
      _el$66.addEventListener("mouseenter", () => props.setHover(props.n));
      _$insert(_el$66, () => props.n);
      _$effect(() => ({
        e: !!(props.hover === props.n),
        t: `Source ${props.n}`
      }), ({
        e,
        t
      }, _p$) => {
        e !== _p$?.e && _el$66.classList.toggle("on", e);
        t !== _p$?.t && _$setAttribute(_el$66, "aria-label", t);
      });
      return _el$66;
    })(), _$createComponent(For, {
      get each() {
        return parts().after;
      },
      children: w => (() => {
        var _el$67 = _tmpl$26();
        _$insert(_el$67, w);
        return _el$67;
      })()
    })] : void 0;
  })(), _el$64);
  return _el$62;
}
_$delegateEvents(["click"]);
