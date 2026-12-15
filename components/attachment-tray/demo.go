package attachmenttray

import (
	"time"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

var samples = []File{
	{ID: "brief", Name: "brief.pdf", Size: 2.4e6, Progress: 100, Detail: "12 pages"},
	{ID: "pricing", Name: "Pricing.fig", Size: 8.1e6, Progress: 100, Detail: "6 frames"},
	{ID: "signups", Name: "signups.csv", Size: 3.2e5, Progress: 100, Detail: "1,204 rows"},
}

// StageProps is the accepted settled upload state shared by the gallery and
// every shot exporter. The sample link still replays the upload.
func StageProps(t tokens.Theme) Props {
	files := ui.NewSignalFunc(append([]File(nil), samples...), sameFiles)
	dragging := ui.NewSignal(false)
	var cancels []func()
	cancelAll := func() {
		for _, c := range cancels {
			c()
		}
		cancels = nil
	}
	ui.OnCleanup(cancelAll)

	replay := func() {
		cancelAll()
		c := ui.Current()
		starting := make([]File, 0, len(samples))
		for _, f := range samples {
			starting = append(starting, File{ID: f.ID, Name: f.Name, Size: f.Size})
		}
		files.Set(starting)
		for _, f := range starting {
			id := f.ID
			progress := float32(0)
			var tick func()
			tick = func() {
				progress += 5
				all := append([]File(nil), files.Get()...)
				for i := range all {
					if all[i].ID == id {
						all[i].Progress = progress
						all[i].Reading = progress >= 100
					}
				}
				files.Set(all)
				if progress < 100 {
					cancels = append(cancels, c.After(70*time.Millisecond, tick))
					return
				}
				cancels = append(cancels, c.After(900*time.Millisecond, func() {
					all := append([]File(nil), files.Get()...)
					for i := range all {
						if all[i].ID == id {
							all[i].Reading = false
							all[i].Detail = detail(id)
						}
					}
					files.Set(all)
				}))
			}
			cancels = append(cancels, c.After(70*time.Millisecond, tick))
		}
	}

	return Props{
		Files:   files.Peek(),
		Title:   "Drop files here",
		Action:  &Link{Label: "add sample files", OnClick: replay},
		OnFiles: replay,
		OnRemove: func(id string) {
			all := append([]File(nil), files.Get()...)
			out := all[:0]
			for _, f := range all {
				if f.ID != id {
					out = append(out, f)
				}
			}
			files.Set(out)
		},
		Live: &Live{Files: files, Dragging: dragging},
	}
}

// GalleryDemo builds the accepted settled state through the shared props.
func GalleryDemo(t tokens.Theme) { New(t, StageProps(t)) }

// GalleryDemoUploading freezes the upstream replay mid-upload: first file at
// 42%, two files read. Used for component-level divider/rail proof frames.
func GalleryDemoUploading(t tokens.Theme) {
	New(t, Props{Files: []File{
		{ID: "brief", Name: "brief.pdf", Size: 2.4e6, Progress: 42},
		{ID: "pricing", Name: "Pricing.fig", Size: 8.1e6, Progress: 100, Detail: "6 frames"},
		{ID: "signups", Name: "signups.csv", Size: 3.2e5, Progress: 100, Detail: "1,204 rows"},
	}, Title: "Drop files here"})
}

func detail(id string) string {
	for _, f := range samples {
		if f.ID == id {
			return f.Detail
		}
	}
	return ""
}
