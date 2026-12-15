// Package knowledgesources is the native port of DesignMe's
// KnowledgeSources: the files, websites and folders an agent knows, each with
// how far it has been indexed, its state, a row menu and Add source.
package knowledgesources

import (
	"strconv"
	"strings"

	"github.com/czn574775237/mygo-designme/internal/glyphs"
	"github.com/czn574775237/mygo-designme/internal/lane1tokens"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// Kind is where a source came from.
type Kind string

const (
	Files  Kind = "files"
	Web    Kind = "web"
	Folder Kind = "folder"
)

// State is how far a source has been indexed.
type State string

const (
	Queued   State = "queued"
	Indexing State = "indexing"
	Ready    State = "ready"
	Failed   State = "failed"
)

// Source is one file, site or folder the agent knows.
type Source struct {
	Key    string
	Name   string
	Kind   Kind
	Count  int
	Unit   string // "pages" (default) or "files"
	State  State
	Done   int
	Synced string
	Error  string
	Fix    string
	Note   string
	Chunks int
}

// SourceFolder is a folder offered under Connect a folder.
type SourceFolder struct {
	Key    string
	Name   string
	Detail string
}

// Live holds the values that may change after the view is made.
type Live struct {
	Sources *ui.Signal[[]Source]
	Address *ui.Signal[string]
	Status  *ui.Signal[string]
}

// Props is the static configuration. New runs once; changes arrive through
// Props.Live or the callbacks.
type Props struct {
	Sources []Source

	OnUpload        func()
	OnAddWebsite    func(string)
	Address         string
	OnAddressChange func(string)
	Folders         []SourceFolder
	OnConnectFolder func(string)
	OnResync        func(string)
	OnRemove        func(string)
	OnFix           func(string)

	Title  string // defaults to "Knowledge sources"
	Status string

	Live *Live
}

// SameSources is a ui.Signal equality function for []Source.
func SameSources(a, b []Source) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

var kindIcon = map[Kind]string{Files: "file", Web: "globe", Folder: "folder"}
var kindColor = map[Kind]string{Files: "p", Web: "b", Folder: "m"}

func unitOf(s Source) string {
	if s.Unit == "" {
		return "pages"
	}
	return s.Unit
}

func ofCount(n int, unit string) string {
	if n == 1 {
		return commas(n) + " " + strings.TrimSuffix(unit, "s")
	}
	return commas(n) + " " + unit
}

func commas(n int) string {
	v := strconv.Itoa(n)
	if len(v) <= 3 {
		return v
	}
	var b strings.Builder
	start := len(v) % 3
	if start > 0 {
		b.WriteString(v[:start])
	}
	for i := start; i < len(v); i += 3 {
		if b.Len() > 0 {
			b.WriteByte(',')
		}
		b.WriteString(v[i : i+3])
	}
	return b.String()
}

func chunksStatus(sources []Source) string {
	total := 0
	for _, s := range sources {
		total += s.Chunks
	}
	return commas(total) + " chunks indexed"
}

func (p Props) sourcesOf() []Source {
	if p.Live != nil && p.Live.Sources != nil {
		return p.Live.Sources.Get()
	}
	return p.Sources
}

func (p Props) statusOf(sources []Source) string {
	if p.Live != nil && p.Live.Status != nil {
		if v := p.Live.Status.Get(); v != "" {
			return v
		}
	}
	if p.Status != "" {
		return p.Status
	}
	return chunksStatus(sources)
}

// New builds the knowledge card. It runs once; changes arrive through
// Props.Live or the callbacks.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "Knowledge sources"
	}
	var sources *ui.Signal[[]Source]
	if p.Live != nil && p.Live.Sources != nil {
		sources = p.Live.Sources
	} else {
		sources = ui.NewSignalFunc(p.Sources, SameSources)
	}
	var address *ui.Signal[string]
	if p.Live != nil && p.Live.Address != nil {
		address = p.Live.Address
	} else {
		address = ui.NewSignal(p.Address)
	}
	view := ui.NewSignal("main")

	studio := t.Style == tokens.Studio
	root := ui.Column().Style(s.Of(
		t.CardStyle(), s.Width(440), s.Padding(t.Space4),
		tokens.Font(t, t.WeightRegular), s.FontSize(13), s.TextColor(t.FG),
	))
	root.Children(func() {
		head := s.Of(s.Align(s.Center), s.Gap(t.Space3), s.Padding(0, 0, t.Space2, 0))
		if studio {
			head = s.Of(
				s.Align(s.Center), s.Gap(t.Space3),
				s.Margin(-t.Space4, -t.Space4, 0, -t.Space4),
				s.Padding(14, t.Space4), s.Background(t.Wash),
				s.BorderWidth(0, 0, 1, 0), s.BorderColor(t.Line),
				s.Radius(t.RadiusCard, t.RadiusCard, 0, 0),
			)
		}
		ui.Row().Style(head).Children(func() {
			tile := s.Of(
				s.Width(32), s.Height(32), s.Align(s.Center), s.Justify(s.Center),
				s.Radius(t.RadiusSm), s.Background(t.Chip), s.TextColor(t.FG2),
			)
			if studio {
				tile = s.Of(tile, s.Background(t.Surface), s.Shadow(s.BoxShadow{Spread: 1, Color: hair(t)}))
			}
			ui.Box().Style(tile).Children(func() {
				ui.Icon(glyph("book", studio)).Style(s.Width(16), s.Height(16))
			})
			ui.Column().Style(s.Of(s.Grow(1), s.Gap(0), s.MinWidth(0))).Children(func() {
				ui.Text(p.Title).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(14), s.FixedLineHeight(20), s.TextColor(t.FG)))
				ui.Dynamic(func() {
					ui.Text(p.statusOf(sources.Get())).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
						s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Muted), s.MaxLines(1),
					)).Role(ui.RoleText)
				})
			})
		})

		ui.Dynamic(func() {
			list := sources.Get()
			if len(list) > 0 {
				box := ui.Box().Style(s.Of(s.Width(s.Fill))).Role(ui.RoleList).Label("Sources")
				box.Children(func() {
					for _, src := range list {
						sourceRow(t, p, src, studio)
					}
				})
				addFooter(t, p, view, address, studio)
				return
			}
			emptyState(t, p, view, address, studio)
		})
	})
	return root
}

func sourceRow(t tokens.Theme, p Props, src Source, studio bool) {
	busy := src.State == Queued || src.State == Indexing
	ui.Column().Style(s.Of(
		s.Width(s.Fill), s.Padding(t.Space2), s.Radius(12*t.RK), s.FontSize(13),
		ui.Animate(motion.Transition(t, "out", ui.Transition{Colors: true})),
	)).Role(ui.RoleListItem).Children(func() {
		ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space3), s.MinWidth(0))).Children(func() {
			sourceMark(t, src, studio)
			ui.Column().Style(s.Of(s.Grow(1), s.Gap(0), s.MinWidth(0))).Children(func() {
				ui.Text(src.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(13), s.FixedLineHeight(20), s.TextColor(t.FG), s.MaxLines(1),
				))
				detail(t, src, studio)
				if src.State == Failed && (src.Fix != "" || p.OnRemove != nil) {
					ui.Row().Style(s.Of(s.Gap(6), s.Wrap(true), s.Padding(t.Space2, 0, 0, 0))).Children(func() {
						if src.Fix != "" {
							bg, fg := lane1tokens.Primary(t)
							ui.ButtonBase().Label(src.Fix).OnClick(func() {
								if p.OnFix != nil {
									p.OnFix(src.Key)
								}
							}).Style(s.Of(
								s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5),
								s.Background(bg), s.TextColor(fg), s.Hover(s.Background(t.Accent2)),
							)).Children(func() {
								ui.Text(src.Fix).Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12.5), s.TextColor(fg)))
							})
						}
						if p.OnRemove != nil {
							ui.ButtonBase().Label("Remove").OnClick(func() {
								if p.OnRemove != nil {
									p.OnRemove(src.Key)
								}
							}).Style(s.Of(
								s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5),
								s.Background(t.Surface), s.TextColor(t.FG),
								s.BorderWidth(1), s.BorderColor(t.Line), lane1tokens.OnTint(t),
								s.Hover(s.Background(t.Hover)),
							)).Children(func() {
								ui.Text("Remove").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12.5), s.TextColor(t.FG)))
							})
						}
					})
				}
			})
			if p.OnResync != nil || p.OnRemove != nil {
				sourceMenu(t, p, src, busy, studio)
			}
		})
	})
}

func sourceMark(t tokens.Theme, src Source, studio bool) {
	st := s.Of(s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center), s.Radius(t.RadiusSm))
	if studio {
		st = s.Of(st, s.Background(t.Surface), s.TextColor(t.FG2),
			s.Shadow(s.BoxShadow{Spread: 1, Color: hair(t)}))
	} else {
		bg, ink := lane1tokens.AvatarInk(kindColor[src.Kind])
		st = s.Of(st, s.Background(bg), s.TextColor(ink))
	}
	ui.Box().Style(st).Children(func() {
		name := kindIcon[src.Kind]
		if name == "" {
			name = "file"
		}
		ui.Icon(glyph(name, studio)).Style(s.Width(15), s.Height(15))
	})
}

func detail(t tokens.Theme, src Source, studio bool) {
	base := s.Of(s.Align(s.Center), s.Gap(5), s.MinWidth(0), s.FixedLineHeight(18), s.FontSize(12), s.TextColor(t.Muted))
	switch src.State {
	case Indexing:
		count := src.Count
		done := src.Done
		if done < 0 {
			done = 0
		}
		if done > count {
			done = count
		}
		ui.Row().Style(s.Of(base, s.Gap(t.Space2))).Children(func() {
			pct := float32(0)
			if count > 0 {
				pct = float32(done) / float32(count) * 100
			}
			ui.Box().Style(s.Of(
				s.Width(56), s.Height(4), s.Radius(2), s.Background(t.Line),
				s.Overflow(s.Clip),
			)).Role(ui.RoleProgress).Label("Indexing "+src.Name).
				Range(0, float64(count), float64(done)).
				Value(fmtIndex(done, count, unitOf(src))).Children(func() {
				ui.Box().Style(s.Of(s.Height(s.Fill), s.Width(s.Percent(pct)), s.Radius(2), s.Background(t.AccentMark)))
			})
			ui.Text(fmtIndex(done, count, unitOf(src))).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.TextColor(t.Muted), s.MaxLines(1), s.FontFeatures("tnum"),
			))
		})
	case Queued:
		line := src.Note
		if line == "" {
			line = "Queued"
		}
		ui.Row().Style(base).Children(func() {
			ui.Icon(glyphs.Get("clock", studio)).Style(s.Width(13), s.Height(13), s.TextColor(t.Muted))
			ui.Text(line).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted), s.MaxLines(1)))
		})
	case Failed:
		line := src.Error
		if line == "" {
			line = "Failed"
		}
		ui.Row().Style(s.Of(base, s.Align(s.Start), s.Gap(5), s.MinHeight(18))).Children(func() {
			ui.Icon(glyphs.Get("alert", studio)).Style(s.Width(13), s.Height(13), s.TextColor(t.BadMark), s.Margin(2, 0, 0, 0))
			ui.Text(line).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.FixedLineHeight(18), s.TextColor(t.Bad), s.MaxLines(3)))
		})
	default:
		line := ofCount(src.Count, unitOf(src))
		if src.Synced != "" {
			line += " · Synced " + src.Synced
		}
		ui.Row().Style(base).Children(func() {
			color := t.OKMark
			if studio {
				color = tokens.Mix(t.OKMark, t.OK, 0.2)
			}
			ui.Icon(glyph("ok", studio)).Style(s.Width(13), s.Height(13), s.TextColor(color))
			ui.Text(line).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted), s.MaxLines(1)))
		})
	}
}

func fmtIndex(done, count int, unit string) string {
	return commas(done) + " of " + ofCount(count, unit)
}

func sourceMenu(t tokens.Theme, p Props, src Source, busy bool, studio bool) {
	open := ui.NewSignal(false)
	m := ui.MenuBase(open)
	m.Trigger.Label("Actions for " + src.Name).Style(s.Of(
		s.Width(28), s.Height(28), s.Align(s.Center), s.Justify(s.Center),
		s.Radius(t.RadiusPill), s.TextColor(t.FG2), s.Background(s.Transparent),
		s.Hover(s.Background(t.Row)),
	)).Children(func() {
		ui.Icon(glyph("more", studio)).Style(s.Width(15), s.Height(15))
	})
	m.Popup(func(panel ui.Element) {
		panel.Style(menuStyle(t))
		if p.OnResync != nil {
			m.Item().Label("Re-sync").Disabled(busy).Style(itemStyle(t)).OnClick(func() {
				if p.OnResync != nil {
					p.OnResync(src.Key)
				}
			}).Children(func() {
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2))).Children(func() {
					ui.Icon(glyphs.Get("refresh", studio)).Style(s.Width(12), s.Height(12))
					ui.Text("Re-sync").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG)))
				})
			})
		}
		if p.OnResync != nil && p.OnRemove != nil {
			m.Separator().Style(s.Of(s.Height(1), s.Margin(4, 0), s.Background(t.Line)))
		}
		if p.OnRemove != nil {
			m.Item().Label("Remove").Style(itemStyle(t)).OnClick(func() {
				if p.OnRemove != nil {
					p.OnRemove(src.Key)
				}
			}).Children(func() {
				ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2))).Children(func() {
					ui.Icon(glyph("trash", studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.Bad))
					ui.Text("Remove").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.Bad)))
				})
			})
		}
	})
}

func sourceAddMenu(t tokens.Theme, p Props, view, address *ui.Signal[string], studio, empty bool) {
	open := ui.NewSignal(false)
	m := ui.MenuBase(open)
	if empty {
		m.Trigger.Label("Add source").Style(s.Of(
			s.Height(32), s.Padding(0, 14), s.Radius(t.RadiusPill), s.Gap(6), s.Align(s.Center),
			s.FontSize(13), s.TextColor(t.FG), s.Background(t.Surface),
			s.BorderWidth(1), s.BorderColor(t.Line), lane1tokens.OnTint(t),
			s.Hover(s.Background(t.Hover)),
		)).Children(func() {
			ui.Icon(glyph("plus", studio)).Style(s.Width(12), s.Height(12))
			ui.Text("Add source").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG)))
		})
	} else {
		st := s.Of(
			s.Height(32), s.Gap(t.Space3), s.Radius(t.RadiusSm), s.Align(s.Center),
			s.AlignSelf(s.Start), s.FontSize(13), s.TextColor(t.FG2), s.Background(s.Transparent),
			s.Hover(s.Background(t.Row)),
		)
		if studio {
			top, _ := lane1tokens.Btn2(t)
			st = s.Of(
				s.Height(28), s.Gap(6), s.Padding(0, 12), s.Radius(t.RadiusPill), s.Align(s.Center),
				s.FontSize(13), s.FontWeight(t.WeightMedium), s.TextColor(t.FG), s.Background(top),
				s.BorderWidth(1), s.BorderColor(t.Line), lane1tokens.Btn2Depth(t),
				s.Hover(lane1tokens.Btn2Hover(t)),
			)
		}
		m.Trigger.Label("Add source").Style(st).Children(func() {
			if studio {
				ui.Icon(glyph("plus", true)).Style(s.Width(12), s.Height(12))
			} else {
				ui.Box().Style(s.Of(s.Width(28), s.Align(s.Center), s.Justify(s.Center))).Children(func() {
					ui.Icon(glyph("plus", false)).Style(s.Width(13), s.Height(13))
				})
			}
			ui.Text("Add source").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG2)))
		})
	}
	m.Popup(func(panel ui.Element) {
		panel.Style(menuStyle(t))
		ui.Dynamic(func() {
			switch view.Get() {
			case "web":
				ui.Column().Style(s.Of(s.Gap(t.Space1))).Children(func() {
					ui.Text("Add a website").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted), s.Padding(4, 10, 0, 10)))
					ui.Row().Style(s.Of(
						s.Align(s.Center), s.Gap(t.Space2), s.Height(36),
						s.Padding(0, 4, 0, 10), s.Radius(t.RadiusField),
						s.Background(t.Surface), s.Shadow(s.BoxShadow{Spread: 1, Color: alpha(t.FieldLine, 0.5)}),
					)).Children(func() {
						ui.Icon(glyph("globe", studio)).Style(s.Width(13), s.Height(13), s.TextColor(t.Muted))
						input := ui.TextInputBase(address).Placeholder("example.com/docs").OnSubmit(func() {
							submitWebsite(p, m, address)
						})
						input.Label("Website address")
						input.OnChange(func() {
							if p.OnAddressChange != nil {
								p.OnAddressChange(address.Peek())
							}
						})
						input.Style(s.Of(
							tokens.Font(t, t.WeightRegular), s.Grow(1), s.MinWidth(0), s.FontSize(13),
							s.Background(s.Transparent), s.BorderWidth(0), s.TextColor(t.FG),
						))
						bg, fg := lane1tokens.Primary(t)
						ui.ButtonBase().Label("Add").OnClick(func() {
							submitWebsite(p, m, address)
						}).Style(s.Of(
							s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill), s.FontSize(12.5),
							s.Background(bg), s.TextColor(fg),
						)).Children(func() {
							ui.Text("Add").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(12.5), s.TextColor(fg)))
						})
					})
				})
			case "folder":
				ui.Column().Style(s.Of(s.Gap(t.Space1))).Children(func() {
					ui.Text("Connect a folder").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted), s.Padding(4, 10, 0, 10)))
					if len(p.Folders) == 0 {
						ui.Text("All folders connected").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted), s.Padding(t.Space2, 10)))
						return
					}
					for _, f := range p.Folders {
						folder := f
						m.Item().Label(folder.Name).Style(itemStyle(t)).OnClick(func() {
							if p.OnConnectFolder != nil {
								p.OnConnectFolder(folder.Key)
							}
							m.Close()
						}).Children(func() {
							ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2), s.Width(s.Fill))).Children(func() {
								ui.Icon(glyph("folder", studio)).Style(s.Width(13), s.Height(13), s.TextColor(t.FG2))
								ui.Column().Style(s.Of(s.Grow(1), s.Gap(0), s.MinWidth(0))).Children(func() {
									ui.Text(folder.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG)))
									if folder.Detail != "" {
										ui.Text(folder.Detail).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12), s.TextColor(t.Muted)))
									}
								})
							})
						})
					}
				})
			default:
				if p.OnUpload != nil {
					m.Item().Label("Upload files").Style(itemStyle(t)).OnClick(func() {
						if p.OnUpload != nil {
							p.OnUpload()
						}
					}).Children(func() {
						menuRow(t, studio, "upload", "Upload files")
					})
				}
				if p.OnAddWebsite != nil {
					m.Item().Label("Add a website").KeepOpen().Style(itemStyle(t)).OnClick(func() {
						view.Set("web")
					}).Children(func() {
						menuRow(t, studio, "globe", "Add a website")
					})
				}
				if p.OnConnectFolder != nil {
					m.Item().Label("Connect a folder").KeepOpen().Style(itemStyle(t)).OnClick(func() {
						view.Set("folder")
					}).Children(func() {
						menuRow(t, studio, "folder", "Connect a folder")
					})
				}
			}
		})
	})
	ui.Watch(open.Get, func(now, prev bool) {
		if prev && !now {
			view.Set("main")
		}
	})
}

func submitWebsite(p Props, m *ui.MenuParts, address *ui.Signal[string]) {
	v := strings.TrimSpace(address.Peek())
	v = strings.TrimPrefix(v, "https://")
	v = strings.TrimPrefix(v, "http://")
	v = strings.TrimSuffix(v, "/")
	if v == "" {
		return
	}
	address.Set(v)
	if p.OnAddressChange != nil {
		p.OnAddressChange(v)
	}
	if p.OnAddWebsite != nil {
		p.OnAddWebsite(v)
	}
	m.Close()
}

func addFooter(t tokens.Theme, p Props, view, address *ui.Signal[string], studio bool) {
	foot := s.Of(s.Padding(10, 0, 0, 0), s.BorderWidth(1, 0, 0, 0), s.BorderColor(alpha(t.Line, 0.5)), s.Margin(0, 0, -6, 0))
	if studio {
		foot = s.Of(
			s.Padding(12, t.Space4), s.Background(t.Wash),
			s.BorderWidth(1, 0, 0, 0), s.BorderColor(t.Line),
			s.Radius(0, 0, t.RadiusCard, t.RadiusCard),
		)
	}
	ui.Box().Style(s.Of(s.Width(s.Fill), s.Align(s.Start), foot)).Children(func() {
		sourceAddMenu(t, p, view, address, studio, false)
	})
}

func menuRow(t tokens.Theme, studio bool, iconName, label string) {
	ui.Row().Style(s.Of(s.Align(s.Center), s.Gap(t.Space2), s.Width(s.Fill))).Children(func() {
		ui.Icon(glyph(iconName, studio)).Style(s.Width(12), s.Height(12), s.TextColor(t.FG2))
		ui.Text(label).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13), s.TextColor(t.FG)))
	})
}

func emptyState(t tokens.Theme, p Props, view, address *ui.Signal[string], studio bool) {
	ui.Column().Style(s.Of(s.Align(s.Center), s.Gap(4), s.Padding(16, 16, 20, 16))).Children(func() {
		ui.Box().Style(s.Of(
			s.Width(136), s.Height(70), s.Radius(10*t.RK), s.Background(t.Surface),
			t.ShadowAttr(), s.Position(s.Relative),
		)).Children(func() {
			ghost := s.Of(s.Width(12), s.Height(12), s.Radius(4), s.Background(t.Chip))
			ui.Box().Style(s.Of(ghost, s.Position(s.Absolute), s.Left(14), s.Top(13)))
			for i := 1; i <= 2; i++ {
				ui.Box().Style(s.Of(ghost, s.Position(s.Absolute), s.Left(14), s.Top(13+float32(16*i)), s.Background(t.Wash)))
			}
			bar := s.Of(s.Width(58), s.Height(6), s.Radius(3), s.Background(t.Chip))
			ui.Box().Style(s.Of(bar, s.Position(s.Absolute), s.Left(34), s.Top(16)))
			for i := 1; i <= 2; i++ {
				ui.Box().Style(s.Of(bar, s.Position(s.Absolute), s.Left(34), s.Top(16+float32(16*i)), s.Background(t.Wash)))
			}
		})
		ui.Text("No sources yet").Style(tokens.Font(t, t.WeightMedium)).Style(s.Of(s.FontSize(13.5), s.FixedLineHeight(18), s.TextColor(t.FG)))
		ui.Text("Add files, a website or a folder, and the agent reads them.").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(12.5), s.FixedLineHeight(19), s.TextColor(t.Muted), s.MaxWidth(290), s.MaxLines(2),
		)).Role(ui.RoleText)
		ui.Box().Style(s.Padding(t.Space3, 0, 0, 0)).Children(func() {
			if p.OnUpload != nil || p.OnAddWebsite != nil || p.OnConnectFolder != nil {
				sourceAddMenu(t, p, view, address, studio, true)
			}
		})
	})
}

func menuStyle(t tokens.Theme) s.Attr {
	return s.Of(
		ui.Animate(motion.Transition(t, "in", ui.Transition{Opacity: true, Pose: true})),
		s.Enter(s.Opacity(0), s.Y(-6), s.Scale(0.96)), s.Exit(s.Opacity(0)),
		s.MinWidth(248), s.Padding(4), s.Background(t.Surface), s.Radius(t.RadiusCard),
		t.ShadowAttr(), s.FontSize(13), tokens.Font(t, t.WeightRegular),
	)
}

func itemStyle(t tokens.Theme) s.Attr {
	return s.Of(
		s.Padding(t.Space2), s.Radius(t.RadiusSm), s.Gap(t.Space2), s.Align(s.Center),
		s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
	)
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }

func hair(t tokens.Theme) s.Color {
	if t.Mode == tokens.Dark {
		return s.RGBA(255, 255, 255, 0.09)
	}
	return s.RGBA(0, 0, 0, 0.08)
}

func glyph(name string, thin bool) *ui.SVG {
	stroke := 1.7
	if thin {
		stroke = 1.5
	}
	path, ok := localPaths[name]
	if !ok {
		path = localPaths["file"]
	}
	key := name + "/" + string(rune('0'+int(stroke*10)))
	if v, ok := iconCache[key]; ok {
		return v
	}
	data := []byte(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="` + floatString(stroke) + `" stroke-linecap="round" stroke-linejoin="round">` + path + `</svg>`)
	v := ui.MustParseSVG(data)
	iconCache[key] = v
	return v
}

func floatString(v float64) string {
	if v == 1.5 {
		return "1.5"
	}
	return "1.7"
}

var iconCache = map[string]*ui.SVG{}

var localPaths = map[string]string{
	"book":   `<path d="M3 3.5h4.2c.7 0 1.3.6 1.3 1.3v8.7c0-.8-.6-1.5-1.4-1.5H3z"/><path d="M13 3.5H8.8c-.7 0-1.3.6-1.3 1.3v8.7c0-.8.6-1.5 1.4-1.5H13z"/>`,
	"file":   `<path d="M4 2h5l3 3v9H4z"/><path d="M9 2v3h3M6 8h4M6 10.5h4"/>`,
	"globe":  `<circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c1.6 1.6 2.4 3.4 2.4 5.5S9.6 12.4 8 13.5C6.4 12.4 5.6 10.6 5.6 8S6.4 4.1 8 2.5z"/>`,
	"folder": `<path d="M2 4h4l1.5 2H14v7H2z"/>`,
	"more":   `<circle cx="3.5" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="12.5" cy="8" r="1" fill="currentColor" stroke="none"/>`,
	"ok":     `<circle cx="8" cy="8" r="6"/><path d="m5 8 2 2 4-4"/>`,
	"trash":  `<path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/><path d="M6.7 6.8v4M9.3 6.8v4"/>`,
	"plus":   `<polyline points="8 3 8 13"/><polyline points="3 8 13 8"/>`,
	"upload": `<polyline points="8 11 8 2.5"/><polyline points="4.5 6 8 2.5 11.5 6"/><path d="M2.5 10v2.5h11V10"/>`,
}
