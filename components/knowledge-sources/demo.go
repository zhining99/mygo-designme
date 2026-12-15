package knowledgesources

import "github.com/czn574775237/mygo-designme/tokens"

// StageProps is the settled upstream demo state: two indexed sources, a
// scanned PDF waiting its turn, and two folders that can be connected.
func StageProps(t tokens.Theme) Props {
	return Props{
		Sources: []Source{
			{Key: "docs", Kind: Folder, Name: "Product docs", Count: 86, State: Ready, Synced: "2m ago", Chunks: 642},
			{Key: "play", Kind: Files, Name: "Sales playbooks", Count: 18, Unit: "files", State: Ready, Synced: "1h ago", Chunks: 318},
			{Key: "pdf", Kind: Files, Name: "Brand book 2024.pdf", Count: 24, State: Indexing, Done: 1},
		},
		Folders: []SourceFolder{
			{Key: "specs", Name: "Design specs", Detail: "Google Drive"},
			{Key: "research", Name: "Research notes", Detail: "Notion"},
		},
		OnUpload:        func() {},
		OnAddWebsite:    func(string) {},
		OnConnectFolder: func(string) {},
		OnResync:        func(string) {},
		OnRemove:        func(string) {},
		OnFix:           func(string) {},
	}
}

// Demo is the settled upstream demo state used by the gallery and shots.
func Demo(t tokens.Theme) {
	New(t, StageProps(t))
}
