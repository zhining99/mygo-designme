package knowledgesources

import (
	"testing"

	"github.com/czn574775237/mygo-designme/tokens"
	"github.com/egoist/mygo/ui"
)

func TestKnowledgeSourcesIndexMenuAndAddSource(t *testing.T) {
	th := tokens.Resolve(tokens.Soft, tokens.Light)
	sources := ui.NewSignalFunc([]Source{
		{Key: "docs", Kind: Folder, Name: "Product docs", Count: 86, State: Ready, Synced: "2m ago", Chunks: 642},
		{Key: "pdf", Kind: Files, Name: "Brand book 2024.pdf", Count: 24, State: Queued},
	}, SameSources)
	address := ui.NewSignal("")
	status := ui.NewSignal("")
	resynced, removed, fixed := "", "", ""
	var website, folder string

	tt := ui.NewTester(func() {
		New(th, Props{
			Folders: []SourceFolder{
				{Key: "specs", Name: "Design specs", Detail: "Google Drive"},
				{Key: "research", Name: "Research notes", Detail: "Notion"},
			},
			Live:            &Live{Sources: sources, Address: address, Status: status},
			OnUpload:        func() {},
			OnAddWebsite:    func(v string) { website = v },
			OnConnectFolder: func(key string) { folder = key },
			OnResync:        func(key string) { resynced = key },
			OnRemove:        func(key string) { removed = key },
			OnFix:           func(key string) { fixed = key },
		})
	}, 520, 520)

	if !tt.HasText("Knowledge sources") || !tt.HasText("642 chunks indexed") || !tt.HasText("Product docs") {
		t.Fatalf("initial texts: %q", tt.Texts())
	}

	sources.Set([]Source{
		{Key: "docs", Kind: Folder, Name: "Product docs", Count: 142, State: Indexing, Done: 64},
	})
	tt.Frame()
	if !tt.HasText("64 of 142 pages") {
		t.Fatalf("index progress: %q", tt.Texts())
	}
	status.Set("Indexing 1 source")
	if !tt.HasText("Indexing 1 source") {
		t.Fatalf("status did not update: %q", tt.Texts())
	}

	sources.Set([]Source{
		{Key: "docs", Kind: Folder, Name: "Product docs", Count: 86, State: Ready, Synced: "2m ago", Chunks: 642},
	})
	tt.Frame()
	if err := tt.Click("Actions for Product docs"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Re-sync"); err != nil {
		t.Fatal(err)
	}
	if resynced != "docs" {
		t.Fatalf("re-sync = %q", resynced)
	}
	if err := tt.Click("Actions for Product docs"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Remove"); err != nil {
		t.Fatal(err)
	}
	if removed != "docs" {
		t.Fatalf("remove = %q", removed)
	}

	if err := tt.Click("Add source"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Add a website"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Focus("Website address"); err != nil {
		t.Fatal(err)
	}
	tt.Type("https://designme.dev/docs/")
	if err := tt.Click("Add"); err != nil {
		t.Fatal(err)
	}
	if website != "designme.dev/docs" {
		t.Fatalf("website = %q", website)
	}

	if err := tt.Click("Add source"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Connect a folder"); err != nil {
		t.Fatal(err)
	}
	if err := tt.Click("Design specs"); err != nil {
		t.Fatal(err)
	}
	if folder != "specs" {
		t.Fatalf("folder = %q", folder)
	}

	sources.Set([]Source{
		{Key: "scan", Kind: Files, Name: "Brand book 2024.pdf", Count: 24, State: Failed, Error: "Scanned PDF, no text found", Fix: "Retry with OCR"},
	})
	tt.Frame()
	if !tt.HasText("Scanned PDF, no text found") || !tt.HasText("Retry with OCR") {
		t.Fatalf("failed source: %q", tt.Texts())
	}
	if err := tt.Click("Retry with OCR"); err != nil {
		t.Fatal(err)
	}
	if fixed != "scan" {
		t.Fatalf("fix = %q", fixed)
	}

	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestKnowledgeSourcesEmptyState(t *testing.T) {
	th := tokens.Resolve(tokens.Studio, tokens.Dark)
	tt := ui.NewTester(func() {
		New(th, Props{
			OnAddWebsite: func(string) {},
			OnUpload:     func() {},
		})
	}, 480, 360)
	for _, want := range []string{"No sources yet", "Add files, a website or a folder, and the agent reads them.", "Add source"} {
		if !tt.HasText(want) {
			t.Errorf("empty state missing %q: %q", want, tt.Texts())
		}
	}
	if u := tt.Untracked(); len(u) > 0 {
		t.Errorf("untracked reads: %v", u)
	}
}

func TestKnowledgeSourcesSixThemes(t *testing.T) {
	for _, style := range []tokens.Style{tokens.Blueprint, tokens.Soft, tokens.Studio} {
		for _, mode := range []tokens.Mode{tokens.Light, tokens.Dark} {
			th := tokens.Resolve(style, mode)
			tt := ui.NewTester(func() { New(th, StageProps(th)) }, 480, 520)
			for _, want := range []string{"Knowledge sources", "960 chunks indexed", "Product docs", "1 of 24 pages", "Add source"} {
				if !tt.HasText(want) {
					t.Errorf("%s/%s missing %q: %q", style, mode, want, tt.Texts())
				}
			}
			if u := tt.Untracked(); len(u) > 0 {
				t.Errorf("%s/%s untracked: %v", style, mode, u)
			}
		}
	}
}
