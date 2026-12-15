// Package attachmenttray is the native port of DesignMe's AttachmentTray.
// a drop zone and a list of files uploading, being read, and read.
package attachmenttray

import (
	"fmt"
	"strings"
	"sync"

	"github.com/czn574775237/mygo-designme/internal/lane2"
	"github.com/czn574775237/mygo-designme/internal/motion"
	"github.com/czn574775237/mygo-designme/tokens"
	s "github.com/egoist/mygo/style"
	"github.com/egoist/mygo/ui"
)

// File is one row, as Attachment in AttachmentTray.tsx:10.
type File struct {
	ID       string
	Name     string
	Size     float64 // bytes, as upstream
	Progress float32 // 0..100
	Reading  bool
	Detail   string
}

// Link is upstream's action: a line after "or" (a button in Studio).
type Link struct {
	Label   string
	OnClick func()
}

// Live holds the values that change after the view is made.
type Live struct {
	Files    *ui.Signal[[]File]
	Dragging *ui.Signal[bool]
	Summary  *ui.Signal[string]
}

// Props is the static configuration.
type Props struct {
	Files    []File
	Title    string
	Action   *Link
	Summary  string
	Dragging bool
	// OnFiles is called when the person drops, picks or taps a sample. The
	// app owns the file dialog and reports files back through Live.Files.
	OnFiles  func()
	OnRemove func(string)
	Live     *Live
}

// kind is upstream's kind() in AttachmentTray.tsx:44 and the tag colors in
// designme.css:38-39,83-84.
func kind(t tokens.Theme, name string) (label string, fg, bg s.Color) {
	ext := strings.ToLower(name)
	if i := strings.LastIndex(ext, "."); i >= 0 {
		ext = ext[i+1:]
	}
	dark := t.Mode == tokens.Dark
	switch {
	case ext == "pdf":
		if dark {
			return "PDF", s.Hex("#fda8ab"), s.Hex("#4c2124")
		}
		return "PDF", s.Hex("#ce1141"), s.Hex("#fee4e4")
	case strings.Contains(ext, "png") || strings.Contains(ext, "jpg") || strings.Contains(ext, "jpeg") || strings.Contains(ext, "gif") || strings.Contains(ext, "webp") || strings.Contains(ext, "fig"):
		label = strings.ToUpper(ext)
		if len(label) > 3 {
			label = label[:3]
		}
		if dark {
			return label, s.Hex("#c0b6fd"), s.Hex("#302a4f")
		}
		return label, s.Hex("#7314fa"), s.Hex("#eae8fe")
	case ext == "csv" || ext == "xlsx":
		if dark {
			return "CSV", s.Hex("#6ad485"), s.Hex("#14391e")
		}
		return "CSV", s.Hex("#0c7a38"), s.Hex("#d5f5da")
	default:
		label = strings.ToUpper(ext)
		if label == "" {
			label = "TXT"
		}
		if len(label) > 3 {
			label = label[:3]
		}
		if dark {
			return label, s.Hex("#9ac1fd"), s.Hex("#1b3051")
		}
		return label, s.Hex("#0963da"), s.Hex("#e0ecfe")
	}
}

func sameFiles(a, b []File) bool {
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

// New builds the tray. Changes arrive through Props.Live.
func New(t tokens.Theme, p Props) ui.Element {
	if p.Title == "" {
		p.Title = "Drop files here"
	}
	filesSig := ui.NewSignalFunc(p.Files, sameFiles)
	if p.Live != nil && p.Live.Files != nil {
		filesSig = p.Live.Files
	}
	filesOf := filesSig.Get
	draggingOf := func() bool { return p.Dragging }
	if p.Live != nil && p.Live.Dragging != nil {
		draggingOf = p.Live.Dragging.Get
	}
	summaryOf := func() string {
		if p.Live != nil && p.Live.Summary != nil {
			return p.Live.Summary.Get()
		}
		if p.Summary != "" {
			return p.Summary
		}
		read := 0
		for _, f := range filesOf() {
			if f.Progress >= 100 && !f.Reading {
				read++
			}
		}
		if read == 0 {
			return ""
		}
		return fmt.Sprintf("The agent can read %d %s now", read, plural(read))
	}
	studio := t.Style == tokens.Studio

	root := ui.Box().Style(s.Of(s.Width(s.Fill)))
	if studio {
		root.Style(s.Of(
			s.Background(t.Surface), s.Radius(t.RadiusCard), t.ShadowAttr(),
			s.Dynamic(func() s.Attr {
				if draggingOf() {
					return s.Background(t.Row)
				}
				return s.Background(t.Surface)
			}),
		))
	}
	root.Children(func() {
		if studio {
			ui.Show(func() bool { return len(filesOf()) > 0 }, func() {
				list(t, p, filesOf, func() string {
					all := filesSig.Peek()
					if len(all) == 0 {
						return ""
					}
					return all[len(all)-1].ID
				}, studio)
			})
			ui.Show(func() bool { return len(filesOf()) == 0 }, func() {
				empty(t, p)
			})
			foot(t, p, summaryOf)
		} else {
			drop(t, p, draggingOf)
			ui.Show(func() bool { return len(filesOf()) > 0 }, func() {
				list(t, p, filesOf, func() string {
					all := filesSig.Peek()
					if len(all) == 0 {
						return ""
					}
					return all[len(all)-1].ID
				}, studio)
			})
			ui.Text(summaryOf).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12.5), s.LineHeight(1.5), s.TextColor(t.Muted),
				s.TextAlign(s.Center), s.MinHeight(18), s.Padding(0, 0, 2, 0),
			))
		}
	})
	return root
}

func plural(n int) string {
	if n > 1 {
		return "files"
	}
	return "file"
}

func drop(t tokens.Theme, p Props, over func() bool) {
	zone := ui.ButtonBase().Label("Choose files").OnClick(func() {
		if p.OnFiles != nil {
			p.OnFiles()
		}
	})
	zone.Style(s.Of(
		s.Width(s.Fill), s.Direction(s.Vertical), s.Align(s.Center), s.Gap(6),
		s.Padding(26, 16), s.Radius(t.RadiusCard),
		s.BorderWidth(1.5), s.BorderStyle(s.Dashed), s.BorderColor(t.Faint),
		s.Background(s.Transparent),
		s.Dynamic(func() s.Attr {
			return s.Of(
				s.When(over(), s.Of(s.Background(t.AccentBG), s.BorderColor(t.AccentMark))),
			)
		}),
		ui.Animate(motion.Transition(t, "base", ui.Transition{Colors: true})),
	))
	zone.Children(func() {
		ui.Box().Style(s.Of(
			s.Width(34), s.Height(34), s.Radius(11*t.RK),
			s.Background(t.Surface), t.ShadowAttr(),
			s.Align(s.Center), s.Justify(s.Center),
			s.Dynamic(func() s.Attr {
				return s.When(over(), s.TextColor(t.AccentFG))
			}),
			s.TextColor(t.FG2),
		)).Children(func() {
			ui.Icon(lane2.Icon("upload", t.Style == tokens.Studio)).Style(s.Width(16), s.Height(16))
		})
		ui.Text(p.Title).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(13.5), s.LineHeight(1.5), s.FontWeight(t.WeightMedium), s.TextColor(t.FG),
		))
		if p.Action != nil {
			ui.Row().Style(s.Of(s.Gap(4), s.Align(s.Center))).Children(func() {
				ui.Text("or").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(13.5), s.LineHeight(1.5), s.TextColor(t.Muted)))
				link := ui.ButtonBase().Label(p.Action.Label).OnClick(p.Action.OnClick)
				link.Style(s.Of(
					s.FontSize(13.5), s.LineHeight(1.5), s.FontWeight(t.WeightMedium),
					s.TextColor(func() s.Color {
						if t.Style == tokens.Blueprint {
							return t.FG
						}
						return t.AccentFG
					}),
					s.Background(s.Transparent),
				))
				link.Children(func() {
					ui.Text(p.Action.Label).Style(tokens.Font(t, t.WeightMedium))
				})
			})
		}
	})
}

func list(t tokens.Theme, p Props, files func() []File, lastOf func() string, studio bool) {
	ui.Column().Style(s.Of(s.Width(s.Fill), s.Gap(func() float32 {
		if studio {
			return 0
		}
		return 2
	}()), s.Padding(func() float32 {
		if studio {
			return 16
		}
		return 0
	}()))).Children(func() {
		ui.For(files, func(f File) string { return f.ID }, func(f File) {
			item(t, p, f, studio, f.ID == lastOf())
		})
	})
}

func item(t tokens.Theme, p Props, f File, studio bool, last bool) {
	label, fg, bg := kind(t, f.Name)
	up := f.Progress >= 100
	pct := f.Progress
	if pct < 0 {
		pct = 0
	}
	if pct > 100 {
		pct = 100
	}
	meta := lane2.FmtBytes(f.Size)
	if !up {
		meta += " · " + lane2.Itoa(int(pct)) + "%"
	} else if f.Detail != "" && !f.Reading {
		meta += " · " + f.Detail
	} else if f.Reading {
		meta += " · Reading"
	}
	row := ui.Row().Style(s.Of(
		s.Width(s.Fill), s.Position(s.Relative),
		ui.Animate(motion.Transition(t, "slow", ui.Transition{Opacity: true, Pose: true})),
		s.Exit(s.Opacity(0)),
	))
	if studio {
		row.Style(s.Of(s.Padding(10, 0), s.Gap(12)))
	} else {
		row.Style(s.Of(s.Padding(8, 6, 8, 8), s.Gap(10), s.Radius(t.RadiusIn), s.Overflow(s.Clip)))
	}
	row.Children(func() {
		if !up && !studio {
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(0), s.Top(0), s.Height(s.Fill),
				s.Width(s.Percent(pct)),
				ui.GradientFill(ui.LinearGradient{
					From: alpha(fg, 0.16), To: alpha(fg, 0.04), Angle: 90,
				}),
			))
		}
		if t.Style == tokens.Blueprint && !up {
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(0), s.Bottom(0), s.Height(2),
				s.Width(s.Percent(pct)), s.Background(fg),
			))
		}
		badge := ui.Box().Style(s.Of(
			s.Width(func() float32 {
				if studio {
					return 32
				}
				return 30
			}()), s.Height(func() float32 {
				if studio {
					return 32
				}
				return 30
			}()), s.Radius(func() float32 {
				if studio {
					return t.RadiusPill
				}
				return 9 * t.RK
			}()), s.Align(s.Center), s.Justify(s.Center),
			tokens.Font(t, t.WeightRegular), s.FontSize(9.5),
			s.FontWeight(t.WeightMedium), s.TextColor(func() s.Color {
				if studio {
					return t.FG2
				}
				return fg
			}), s.Background(func() s.Color {
				if studio {
					return t.Chip
				}
				return bg
			}),
		))
		badge.Children(func() {
			ui.Text(label).Style(tokens.Font(t, t.WeightMedium))
		})

		ui.Column().Style(s.Of(s.Grow(1), s.Gap(0))).Children(func() {
			ui.Text(f.Name).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(13), s.LineHeight(1.5), s.NoWrap(true),
				s.TextColor(t.FG),
			))
			ui.Text(meta).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
				s.FontSize(12), s.LineHeight(1.5), s.NoWrap(true),
				s.TextColor(func() s.Color {
					if !studio && !up {
						return t.FG2
					}
					return t.Muted
				}),
			))
		})

		switch {
		case !up && t.Style != tokens.Studio:
			ui.Icon(func() *ui.SVG { return ring(fg, t.Line, pct) }).Style(s.Width(22), s.Height(22)).Label("Uploading " + f.Name)
		case up && f.Reading:
			ui.Box().Style(s.Of(s.Width(22), s.Align(s.Center))).Children(func() {
				lane2.Spinner(t, func() s.Color {
					if studio {
						return t.Muted
					}
					return fg
				}())
			})
		case up:
			ui.Box().Style(s.Of(s.Width(22), s.Align(s.Center), s.TextColor(t.OK))).Children(func() {
				if studio {
					ui.Box().Style(s.Of(
						s.Width(16), s.Height(16), s.Radius(t.RadiusPill),
						s.Background(t.OKMark), s.Align(s.Center), s.Justify(s.Center),
					)).Children(func() {
						ui.Icon(lane2.Icon("atx-okc", true)).Style(s.Width(10), s.Height(10), s.TextColor(t.Surface))
					})
				} else {
					ui.Icon(lane2.Icon("ok", false)).Style(s.Width(16), s.Height(16))
				}
			})
		}
		if p.OnRemove != nil {
			remove := ui.ButtonBase().Label("Remove " + f.Name).OnClick(func() { p.OnRemove(f.ID) })
			remove.Style(s.Of(
				s.Width(28), s.Height(28), s.Radius(t.RadiusPill),
				s.Align(s.Center), s.Justify(s.Center), s.TextColor(t.FG2),
				s.Background(s.Transparent), s.Hover(s.Background(t.Row)),
			)).Children(func() {
				ui.Icon(lane2.Icon("x", t.Style == tokens.Studio)).Style(s.Width(12), s.Height(12))
			})
		}

		if studio {
			lineHeight := float32(1)
			line := t.Line
			if !up {
				lineHeight = 2
				line = t.Rail
			}
			if last {
				line = s.Transparent
			}
			ui.Box().Style(s.Of(
				s.Position(s.Absolute), s.Left(44), s.Right(0), s.Bottom(0),
				s.Height(lineHeight), s.Radius(t.RadiusPill), s.Background(line),
			)).Children(func() {
				if !up {
					ui.Box().Style(s.Of(s.Width(s.Percent(pct)), s.Height(2), s.Background(t.FG), s.Radius(t.RadiusPill)))
				}
			})
		}
	})
}

func empty(t tokens.Theme, p Props) {
	ui.Column().Style(s.Of(s.Width(s.Fill), s.Align(s.Center), s.Gap(4), s.Padding(16))).Children(func() {
		art := ui.Box().Style(s.Of(s.Width(136), s.Height(70), s.Radius(13*t.RK), s.Background(t.Surface), t.ShadowAttr()))
		art.Children(func() {
			g1, g2 := lane2.Ghost(t)
			for i, c := range []s.Color{g1, g1, g2} {
				y := float32(14 + i*16)
				ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(14), s.Top(y), s.Width(10), s.Height(10), s.Radius(3), s.Background(c)))
				ui.Box().Style(s.Of(s.Position(s.Absolute), s.Left(32), s.Top(y+2), s.Width(58), s.Height(6), s.Radius(3), s.Background(c)))
			}
		})
		ui.Text(p.Title).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
			s.FontSize(13.5), s.LineHeight(18/13.5), s.FontWeight(t.WeightMedium), s.TextColor(t.FG),
		))
		ui.Row().Style(s.Of(s.Gap(4), s.Align(s.Center))).Children(func() {
			ui.Text("or").Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(s.FontSize(12.5), s.LineHeight(1.5), s.TextColor(t.Muted)))
			browse := ui.ButtonBase().Label("browse your files").OnClick(func() {
				if p.OnFiles != nil {
					p.OnFiles()
				}
			})
			browse.Style(s.Of(
				s.FontSize(12.5), s.FontWeight(t.WeightMedium), s.TextColor(t.AccentFG),
				s.Background(s.Transparent),
			)).Children(func() {
				ui.Text("browse your files").Style(tokens.Font(t, t.WeightMedium))
			})
		})
		if p.Action != nil {
			label := strings.ToUpper(p.Action.Label[:1]) + p.Action.Label[1:]
			b := ui.ButtonBase().Label(label).OnClick(p.Action.OnClick)
			b.Style(s.Of(
				s.Height(28), s.Padding(0, 11), s.Margin(12, 0, 0, 0),
				s.Radius(t.RadiusPill), s.Background(t.Surface),
				s.FontSize(12.5), s.FontWeight(t.WeightMedium), s.TextColor(t.FG),
			)).Children(func() {
				ui.Icon(lane2.Icon("plus", true)).Style(s.Width(12), s.Height(12))
				ui.Text(label).Style(tokens.Font(t, t.WeightMedium))
			})
		}
	})
}

func foot(t tokens.Theme, p Props, summary func() string) {
	ui.Row().Style(s.Of(
		s.Width(s.Fill), s.Padding(16), s.Gap(12), s.Align(s.End),
		s.Background(lane2.Strip(t)), s.BorderWidth(0, 0, 0, 0),
	)).Children(func() {
		ui.Show(func() bool { return summary() != "" }, func() {
			ui.Row().Style(s.Of(s.Grow(1), s.Gap(8), s.Align(s.Center))).Children(func() {
				ui.Icon(lane2.Icon("check", true)).Style(s.Width(12), s.Height(12), s.TextColor(t.OKMark))
				ui.Text(summary).Style(tokens.Font(t, t.WeightRegular)).Style(s.Of(
					s.FontSize(12.5), s.LineHeight(18/12.5), s.TextColor(t.FG2),
				))
			})
		})
		add := ui.ButtonBase().Label("Add files").OnClick(func() {
			if p.OnFiles != nil {
				p.OnFiles()
			}
		})
		add.Style(s.Of(
			s.Height(28), s.Padding(0, 11), s.Radius(t.RadiusPill),
			s.Background(t.Surface), s.FontSize(12.5), s.FontWeight(t.WeightMedium),
			s.TextColor(t.FG),
		)).Children(func() {
			ui.Icon(lane2.Icon("plus", true)).Style(s.Width(12), s.Height(12))
			ui.Text("Add files").Style(tokens.Font(t, t.WeightMedium))
		})
	})
}

var rings sync.Map

func ring(fg, track s.Color, pct float32) *ui.SVG {
	key := fmt.Sprintf("%d/%02x%02x%02x/%02x%02x%02x", int(pct+0.5), fg.R, fg.G, fg.B, track.R, track.G, track.B)
	if v, ok := rings.Load(key); ok {
		return v.(*ui.SVG)
	}
	offset := 50.3 * (1 - pct/100)
	data := fmt.Sprintf(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 22" width="22" height="22" fill="none"><circle cx="11" cy="11" r="8" stroke="#%02x%02x%02x" stroke-width="2"/><circle cx="11" cy="11" r="8" stroke="#%02x%02x%02x" stroke-width="2" stroke-linecap="round" stroke-dasharray="50.3" stroke-dashoffset="%.2f" transform="rotate(-90 11 11)"/></svg>`,
		track.R, track.G, track.B, fg.R, fg.G, fg.B, offset)
	v := ui.MustParseSVG([]byte(data))
	rings.Store(key, v)
	return v
}

func alpha(c s.Color, a float32) s.Color { return s.RGBA(c.R, c.G, c.B, a) }
